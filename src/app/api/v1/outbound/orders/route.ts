import { NextRequest, NextResponse } from 'next/server';
import { masterDataContext } from '@/lib/master-data/context';
import { createSalesOrder, listSalesOrders } from '@/lib/outbound/service';
import { salesOrderSchema } from '@/lib/outbound/schemas';
export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
export async function GET() {
  const context = masterDataContext(); if ('error' in context) return context.error;
  try { return NextResponse.json({ data: await listSalesOrders(context.tenantId) }); }
  catch { return NextResponse.json({ error: 'Unable to load sales orders.' }, { status: 503 }); }
}
export async function POST(request: NextRequest) {
  const context = masterDataContext(); if ('error' in context) return context.error;
  let body: unknown; try { body = await request.json(); } catch { return NextResponse.json({ error: 'Request body must be valid JSON.' }, { status: 400 }); }
  const parsed = salesOrderSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: 'Validation failed.', details: parsed.error.flatten() }, { status: 422 });
  try { return NextResponse.json({ data: await createSalesOrder(context.tenantId, parsed.data) }, { status: 201 }); }
  catch (error) {
    const code = error instanceof Error ? error.message : 'UNKNOWN';
    const messages: Record<string,string> = { WAREHOUSE_NOT_FOUND:'Warehouse is missing or inactive.', CLIENT_NOT_FOUND:'Client is missing or inactive.', PRODUCT_NOT_FOUND:'A product is missing or inactive.', CLIENT_PRODUCT_MISMATCH:'Product ownership does not match the selected client.', INSUFFICIENT_STOCK:'Insufficient available stock. No order or reservation was committed.' };
    if (messages[code]) return NextResponse.json({ error: messages[code], code }, { status: 409 });
    if (code.includes('duplicate key')) return NextResponse.json({ error: 'Sales order number already exists.' }, { status: 409 });
    return NextResponse.json({ error: 'Unable to create sales order.' }, { status: 500 });
  }
}
