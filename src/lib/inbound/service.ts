import { createHash } from 'node:crypto';
import { getPool } from '@/lib/db/pool';
import { z } from 'zod';
import { purchaseOrderSchema, receiveSchema } from './schemas';

type PurchaseOrderInput = z.infer<typeof purchaseOrderSchema>;
type ReceiveInput = z.infer<typeof receiveSchema>;

export async function listPurchaseOrders(tenantId: string) {
  const result = await getPool().query(
    `SELECT po.id,po.po_number,po.status,po.expected_at,po.created_at,w.code AS warehouse_code,s.supplier_code,s.name AS supplier_name,
      COUNT(pol.id)::int AS line_count,COALESCE(SUM(pol.ordered_quantity),0)::text AS ordered_units,
      COALESCE(SUM(pol.received_quantity),0)::text AS received_units
     FROM purchase_orders po JOIN warehouses w ON w.tenant_id=po.tenant_id AND w.id=po.warehouse_id
     JOIN suppliers s ON s.tenant_id=po.tenant_id AND s.id=po.supplier_id
     LEFT JOIN purchase_order_lines pol ON pol.tenant_id=po.tenant_id AND pol.purchase_order_id=po.id
     WHERE po.tenant_id=$1 GROUP BY po.id,w.code,s.supplier_code,s.name ORDER BY po.created_at DESC LIMIT 200`, [tenantId]);
  return result.rows;
}

export async function createPurchaseOrder(tenantId: string, input: PurchaseOrderInput) {
  const db = await getPool().connect();
  try {
    await db.query('BEGIN');
    const wh = await db.query(`SELECT id FROM warehouses WHERE tenant_id=$1 AND id=$2 AND status='ACTIVE' FOR SHARE`, [tenantId,input.warehouseId]);
    if (!wh.rowCount) throw new Error('WAREHOUSE_NOT_FOUND');
    const supplier = await db.query(`SELECT id FROM suppliers WHERE tenant_id=$1 AND id=$2 AND status='ACTIVE' FOR SHARE`, [tenantId,input.supplierId]);
    if (!supplier.rowCount) throw new Error('SUPPLIER_NOT_FOUND');
    const products = [...new Set(input.lines.map((line) => line.productId))];
    const valid = await db.query(`SELECT id FROM products WHERE tenant_id=$1 AND status='ACTIVE' AND id=ANY($2::uuid[])`, [tenantId,products]);
    if (valid.rowCount !== products.length) throw new Error('PRODUCT_NOT_FOUND');
    const order = await db.query(
      `INSERT INTO purchase_orders(tenant_id,warehouse_id,supplier_id,po_number,supplier_reference,expected_at,notes)
       VALUES($1,$2,$3,$4,$5,$6,$7) RETURNING id,po_number,status,created_at`,
      [tenantId,input.warehouseId,input.supplierId,input.poNumber,input.supplierReference ?? null,input.expectedAt ?? null,input.notes ?? null]);
    for (const [index,line] of input.lines.entries()) {
      await db.query(`INSERT INTO purchase_order_lines(tenant_id,purchase_order_id,line_number,product_id,ordered_quantity,unit_cost,notes)
        VALUES($1,$2,$3,$4,$5,$6,$7)`, [tenantId,order.rows[0].id,index+1,line.productId,line.quantity,line.unitCost ?? null,line.notes ?? null]);
    }
    await db.query(`INSERT INTO audit_events(tenant_id,action,entity_type,entity_id,source,after_data)
      VALUES($1,'CREATE','purchase_order',$2,'API',$3::jsonb)`, [tenantId,order.rows[0].id,JSON.stringify({ poNumber: input.poNumber, lineCount: input.lines.length })]);
    await db.query('COMMIT');
    return order.rows[0];
  } catch (error) { await db.query('ROLLBACK'); throw error; }
  finally { db.release(); }
}

export async function receivePurchaseOrder(tenantId: string, purchaseOrderId: string, input: ReceiveInput) {
  const db = await getPool().connect();
  const requestHash = createHash('sha256').update(JSON.stringify({ purchaseOrderId,input })).digest('hex');
  try {
    await db.query('BEGIN');
    await db.query(`SELECT pg_advisory_xact_lock(hashtextextended($1,0))`, [`${tenantId}:inbound:${input.idempotencyKey}`]);
    const previous = await db.query(`SELECT id,receipt_number,request_hash FROM inbound_receipts WHERE tenant_id=$1 AND idempotency_key=$2 FOR UPDATE`, [tenantId,input.idempotencyKey]);
    if (previous.rowCount) {
      if (previous.rows[0].request_hash !== requestHash) throw new Error('IDEMPOTENCY_CONFLICT');
      const priorLines = await db.query(`SELECT id,product_id,quantity,uom,location_id,movement_id FROM inbound_receipt_lines WHERE tenant_id=$1 AND receipt_id=$2 ORDER BY created_at`, [tenantId,previous.rows[0].id]);
      await db.query('COMMIT');
      return { duplicate: true, receipt: previous.rows[0], lines: priorLines.rows };
    }
    const order = await db.query(`SELECT id,warehouse_id,status FROM purchase_orders WHERE tenant_id=$1 AND id=$2 FOR UPDATE`, [tenantId,purchaseOrderId]);
    if (!order.rowCount) throw new Error('PURCHASE_ORDER_NOT_FOUND');
    if (['CANCELLED','RECEIVED'].includes(order.rows[0].status)) throw new Error('PURCHASE_ORDER_CLOSED');
    const receiptId = (await db.query(`INSERT INTO inbound_receipts(tenant_id,purchase_order_id,receipt_number,reference,idempotency_key,request_hash)
      VALUES($1,$2,'RCV-'||upper(substr(replace(gen_random_uuid()::text,'-',''),1,12)),$3,$4,$5) RETURNING id,receipt_number,received_at`,
      [tenantId,purchaseOrderId,input.reference ?? null,input.idempotencyKey,requestHash])).rows[0];
    const createdLines = [];
    for (const line of input.lines) {
      const poLine = await db.query(`SELECT pol.id,pol.product_id,pol.ordered_quantity,pol.received_quantity,p.base_uom,p.owner_client_id
        FROM purchase_order_lines pol JOIN products p ON p.tenant_id=pol.tenant_id AND p.id=pol.product_id
        WHERE pol.tenant_id=$1 AND pol.purchase_order_id=$2 AND pol.id=$3 AND p.status='ACTIVE' FOR UPDATE OF pol`,
        [tenantId,purchaseOrderId,line.purchaseOrderLineId]);
      if (!poLine.rowCount) throw new Error('PURCHASE_ORDER_LINE_NOT_FOUND');
      const row = poLine.rows[0];
      if (Number(row.received_quantity) + line.quantity > Number(row.ordered_quantity)) throw new Error('OVER_RECEIPT');
      const location = await db.query(`SELECT id FROM locations WHERE tenant_id=$1 AND warehouse_id=$2 AND id=$3 AND status='ACTIVE' FOR SHARE`,
        [tenantId,order.rows[0].warehouse_id,line.locationId]);
      if (!location.rowCount) throw new Error('LOCATION_INVALID');
      let lotId: string | null = null;
      if (line.lotCode) {
        const lot = await db.query(`INSERT INTO inventory_lots(tenant_id,product_id,lot_code,expiry_date)
          VALUES($1,$2,$3,$4) ON CONFLICT(tenant_id,product_id,lot_code) DO UPDATE SET expiry_date=COALESCE(EXCLUDED.expiry_date,inventory_lots.expiry_date) RETURNING id`,
          [tenantId,row.product_id,line.lotCode,line.expiryDate ?? null]);
        lotId = lot.rows[0].id;
      }
      const movementId = (await db.query(`INSERT INTO stock_movements(tenant_id,warehouse_id,product_id,owner_client_id,to_location_id,lot_id,movement_type,quantity,uom,source_type,source_id,idempotency_key,reason)
        VALUES($1,$2,$3,$4,$5,$6,'RECEIPT',$7,$8,'PURCHASE_ORDER',$9,$10,$11) RETURNING id`,
        [tenantId,order.rows[0].warehouse_id,row.product_id,row.owner_client_id,line.locationId,lotId,line.quantity,row.base_uom,purchaseOrderId,`${input.idempotencyKey}:${line.purchaseOrderLineId}`,`PO receipt ${input.reference ?? purchaseOrderId}`])).rows[0].id;
      await db.query(`INSERT INTO stock_balances(tenant_id,warehouse_id,location_id,product_id,owner_client_id,lot_id,on_hand)
        VALUES($1,$2,$3,$4,$5,$6,$7)
        ON CONFLICT(tenant_id,warehouse_id,location_id,product_id,owner_client_id,lot_id,handling_unit_id)
        DO UPDATE SET on_hand=stock_balances.on_hand+EXCLUDED.on_hand,updated_at=now()`,
        [tenantId,order.rows[0].warehouse_id,line.locationId,row.product_id,row.owner_client_id,lotId,line.quantity]);
      await db.query(`UPDATE purchase_order_lines SET received_quantity=received_quantity+$2 WHERE tenant_id=$1 AND id=$3`, [tenantId,line.quantity,line.purchaseOrderLineId]);
      const receiptLine = await db.query(`INSERT INTO inbound_receipt_lines(tenant_id,receipt_id,purchase_order_line_id,product_id,warehouse_id,location_id,quantity,uom,lot_id,movement_id)
        VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9,$10) RETURNING id,product_id,quantity,uom,location_id,movement_id`,
        [tenantId,receiptId.id,line.purchaseOrderLineId,row.product_id,order.rows[0].warehouse_id,line.locationId,line.quantity,row.base_uom,lotId,movementId]);
      createdLines.push(receiptLine.rows[0]);
    }
    const outstanding = await db.query(`SELECT EXISTS(SELECT 1 FROM purchase_order_lines WHERE tenant_id=$1 AND purchase_order_id=$2 AND received_quantity<ordered_quantity) AS has_outstanding`, [tenantId,purchaseOrderId]);
    await db.query(`UPDATE purchase_orders SET status=$3,updated_at=now() WHERE tenant_id=$1 AND id=$2`, [tenantId,purchaseOrderId,outstanding.rows[0].has_outstanding?'PARTIALLY_RECEIVED':'RECEIVED']);
    await db.query(`INSERT INTO audit_events(tenant_id,action,entity_type,entity_id,source,after_data)
      VALUES($1,'CREATE','inbound_receipt',$2,'API',$3::jsonb)`, [tenantId,receiptId.id,JSON.stringify({ purchaseOrderId, lineCount: createdLines.length, requestHash })]);
    await db.query('COMMIT');
    return { duplicate: false, receipt: receiptId, lines: createdLines };
  } catch (error) { await db.query('ROLLBACK'); throw error; }
  finally { db.release(); }
}
