import { createHash } from 'node:crypto';
import { getPool } from '@/lib/db/pool';
import type { z } from 'zod';
import { salesOrderSchema } from './schemas';
type Input = z.infer<typeof salesOrderSchema>;
export async function listSalesOrders(tenantId: string) {
  const result = await getPool().query(
    `SELECT so.id,so.order_number,so.status,so.created_at,w.code AS warehouse_code,c.name AS client_name,
      COUNT(sol.id)::int AS line_count,COALESCE(SUM(sol.ordered_quantity),0)::text AS ordered_units,
      COALESCE(SUM(sol.reserved_quantity),0)::text AS reserved_units
     FROM sales_orders so JOIN warehouses w ON w.tenant_id=so.tenant_id AND w.id=so.warehouse_id
     LEFT JOIN clients c ON c.tenant_id=so.tenant_id AND c.id=so.client_id
     LEFT JOIN sales_order_lines sol ON sol.tenant_id=so.tenant_id AND sol.sales_order_id=so.id
     WHERE so.tenant_id=$1 GROUP BY so.id,w.code,c.name ORDER BY so.created_at DESC LIMIT 200`, [tenantId]);
  return result.rows;
}
export async function createSalesOrder(tenantId: string, input: Input) {
  const db = await getPool().connect();
  const requestHash = createHash('sha256').update(JSON.stringify(input)).digest('hex');
  try {
    await db.query('BEGIN');
    const warehouse = await db.query(`SELECT id FROM warehouses WHERE tenant_id=$1 AND id=$2 AND status='ACTIVE' FOR SHARE`, [tenantId,input.warehouseId]);
    if (!warehouse.rowCount) throw new Error('WAREHOUSE_NOT_FOUND');
    if (input.clientId) {
      const client = await db.query(`SELECT id FROM clients WHERE tenant_id=$1 AND id=$2 AND status='ACTIVE' FOR SHARE`, [tenantId,input.clientId]);
      if (!client.rowCount) throw new Error('CLIENT_NOT_FOUND');
    }
    const order = (await db.query(`INSERT INTO sales_orders(tenant_id,warehouse_id,client_id,order_number,external_reference,requested_ship_date,notes)
      VALUES($1,$2,$3,$4,$5,$6,$7) RETURNING id,order_number,status,created_at`,
      [tenantId,input.warehouseId,input.clientId ?? null,input.orderNumber,input.externalReference ?? null,input.requestedShipDate ?? null,input.notes ?? null])).rows[0];
    for (const [index,line] of input.lines.entries()) {
      const product = await db.query(`SELECT id,owner_client_id FROM products WHERE tenant_id=$1 AND id=$2 AND status='ACTIVE' FOR SHARE`, [tenantId,line.productId]);
      if (!product.rowCount) throw new Error('PRODUCT_NOT_FOUND');
      if (input.clientId && product.rows[0].owner_client_id && product.rows[0].owner_client_id !== input.clientId) throw new Error('CLIENT_PRODUCT_MISMATCH');
      const orderLine = (await db.query(`INSERT INTO sales_order_lines(tenant_id,sales_order_id,line_number,product_id,ordered_quantity)
        VALUES($1,$2,$3,$4,$5) RETURNING id`, [tenantId,order.id,index+1,line.productId,line.quantity])).rows[0];
      let remaining = line.quantity;
      const balances = await db.query(`SELECT id,location_id,lot_id,handling_unit_id,on_hand,reserved,allocated,quarantined
        FROM stock_balances WHERE tenant_id=$1 AND warehouse_id=$2 AND product_id=$3 AND owner_client_id IS NOT DISTINCT FROM $4
          AND on_hand-reserved-allocated-quarantined>0 ORDER BY location_id,lot_id NULLS FIRST FOR UPDATE`,
        [tenantId,input.warehouseId,line.productId,product.rows[0].owner_client_id]);
      for (const balance of balances.rows) {
        if (remaining <= 0) break;
        const available = Number(balance.on_hand)-Number(balance.reserved)-Number(balance.allocated)-Number(balance.quarantined);
        const take = Math.min(remaining,available);
        if (take <= 0) continue;
        await db.query(`UPDATE stock_balances SET reserved=reserved+$2,updated_at=now() WHERE tenant_id=$1 AND id=$3`, [tenantId,take,balance.id]);
        await db.query(`INSERT INTO reservations(tenant_id,warehouse_id,product_id,owner_client_id,reference_type,reference_id,quantity,status,idempotency_key)
          VALUES($1,$2,$3,$4,'SALES_ORDER',$5,$6,'ACTIVE',$7)`, [tenantId,input.warehouseId,line.productId,product.rows[0].owner_client_id,order.id,take,`SO:${order.id}:${orderLine.id}:${balance.id}`]);
        remaining -= take;
      }
      if (remaining > 0) throw new Error('INSUFFICIENT_STOCK');
      await db.query(`UPDATE sales_order_lines SET reserved_quantity=ordered_quantity WHERE tenant_id=$1 AND id=$2`, [tenantId,orderLine.id]);
    }
    await db.query(`UPDATE sales_orders SET status='ALLOCATED',updated_at=now() WHERE tenant_id=$1 AND id=$2`, [tenantId,order.id]);
    await db.query(`INSERT INTO audit_events(tenant_id,action,entity_type,entity_id,source,after_data) VALUES($1,'CREATE','sales_order',$2,'API',$3::jsonb)`, [tenantId,order.id,JSON.stringify({ orderNumber:input.orderNumber,lineCount:input.lines.length,requestHash })]);
    await db.query('COMMIT');
    return { ...order,status:'ALLOCATED' };
  } catch (error) { await db.query('ROLLBACK'); throw error; }
  finally { db.release(); }
}
