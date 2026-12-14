import { NextRequest, NextResponse } from 'next/server';
import { masterDataContext } from '@/lib/master-data/context';
import { receivePurchaseOrder } from '@/lib/inbound/service';
import { receiveSchema } from '@/lib/inbound/schemas';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function POST(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const context = masterDataContext();
  if ('error' in context) return context.error;
  const { id } = await params;
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(id)) return NextResponse.json({ error: 'Invalid purchase order ID.' }, { status: 400 });
  let body: unknown;
  try { body = await request.json(); } catch { return NextResponse.json({ error: 'Request body must be valid JSON.' }, { status: 400 }); }
  const parsed = receiveSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: 'Validation failed.', details: parsed.error.flatten() }, { status: 422 });
  try {
    const result = await receivePurchaseOrder(context.tenantId,id,parsed.data);
    return NextResponse.json(result, { status: result.duplicate ? 200 : 201 });
  } catch (error) {
    const code = error instanceof Error ? error.message : 'UNKNOWN';
    const messages: Record<string,string> = {
      PURCHASE_ORDER_NOT_FOUND:'Purchase order not found.', PURCHASE_ORDER_CLOSED:'Purchase order is closed.',
      PURCHASE_ORDER_LINE_NOT_FOUND:'Purchase order line not found.', OVER_RECEIPT:'Receipt quantity exceeds the outstanding quantity.',
      LOCATION_INVALID:'Destination location is invalid or belongs to another warehouse.', IDEMPOTENCY_CONFLICT:'Idempotency key was already used with a different request.'
    };
    if (messages[code]) return NextResponse.json({ error: messages[code], code }, { status: code === 'PURCHASE_ORDER_NOT_FOUND' ? 404 : 409 });
    return NextResponse.json({ error: 'Receiving transaction failed; no receipt was committed.' }, { status: 500 });
  }
}
