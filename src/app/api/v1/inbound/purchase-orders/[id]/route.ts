import { NextResponse } from 'next/server';
import { masterDataContext } from '@/lib/master-data/context';
import { getPool } from '@/lib/db/pool';
export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
type Context = { params: Promise<{ id: string }> };
export async function GET(_request: Request, { params }: Context) {
  const context = masterDataContext();
  if ('error' in context) return context.error;
  const { id } = await params;
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(id)) {
    return NextResponse.json({ error: 'Invalid purchase order ID.' }, { status: 400 });
  }
  try {
    const order = await getPool().query(
      `SELECT po.id,po.po_number AS "poNumber",po.status,po.expected_at AS "expectedAt",w.id AS "warehouseId",w.code AS "warehouseCode",s.name AS "supplierName"
       FROM purchase_orders po JOIN warehouses w ON w.tenant_id=po.tenant_id AND w.id=po.warehouse_id
       JOIN suppliers s ON s.tenant_id=po.tenant_id AND s.id=po.supplier_id WHERE po.tenant_id=$1 AND po.id=$2`,
      [context.tenantId, id],
    );
    if (!order.rowCount) return NextResponse.json({ error: 'Purchase order not found.' }, { status: 404 });
    const lines = await getPool().query(
      `SELECT pol.id AS "purchaseOrderLineId",p.id AS "productId",p.sku,p.name AS "productName",p.base_uom AS "baseUom",
       pol.ordered_quantity AS "orderedQuantity",pol.received_quantity AS "receivedQuantity",
       (pol.ordered_quantity-pol.received_quantity) AS "outstandingQuantity"
       FROM purchase_order_lines pol JOIN products p ON p.tenant_id=pol.tenant_id AND p.id=pol.product_id
       WHERE pol.tenant_id=$1 AND pol.purchase_order_id=$2 ORDER BY pol.line_number`,
      [context.tenantId, id],
    );
    return NextResponse.json({ data: { ...order.rows[0], lines: lines.rows } });
  } catch {
    return NextResponse.json({ error: 'Unable to load purchase order details.' }, { status: 503 });
  }
}
