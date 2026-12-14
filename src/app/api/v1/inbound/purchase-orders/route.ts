import { NextRequest, NextResponse } from 'next/server';
import { masterDataContext } from '@/lib/master-data/context';
import { createPurchaseOrder, listPurchaseOrders } from '@/lib/inbound/service';
import { purchaseOrderSchema } from '@/lib/inbound/schemas';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET() {
  const context = masterDataContext();
  if ('error' in context) return context.error;
  try { return NextResponse.json({ data: await listPurchaseOrders(context.tenantId) }); }
  catch { return NextResponse.json({ error: 'Unable to load purchase orders.' }, { status: 503 }); }
}

export async function POST(request: NextRequest) {
  const context = masterDataContext();
  if ('error' in context) return context.error;
  let body: unknown;
  try { body = await request.json(); } catch { return NextResponse.json({ error: 'Request body must be valid JSON.' }, { status: 400 }); }
  const parsed = purchaseOrderSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: 'Validation failed.', details: parsed.error.flatten() }, { status: 422 });
  try { return NextResponse.json({ data: await createPurchaseOrder(context.tenantId, parsed.data) }, { status: 201 }); }
  catch (error) {
    const code = error instanceof Error ? error.message : 'UNKNOWN';
    const messages: Record<string,string> = { WAREHOUSE_NOT_FOUND:'Warehouse is missing or inactive.', SUPPLIER_NOT_FOUND:'Supplier is missing or inactive.', PRODUCT_NOT_FOUND:'One or more products are missing or inactive.' };
    if (messages[code]) return NextResponse.json({ error: messages[code], code }, { status: 409 });
    if (code.includes('duplicate key')) return NextResponse.json({ error: 'Purchase order number already exists.' }, { status: 409 });
    return NextResponse.json({ error: 'Unable to create purchase order.' }, { status: 500 });
  }
}
