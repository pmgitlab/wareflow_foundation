import { NextRequest, NextResponse } from 'next/server';
import { listMovements, movementInputSchema, postMovement } from '@/lib/inventory/movement';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

function unavailable(message: string, status = 503) {
  return NextResponse.json({ error: message, mode: 'disabled' }, { status });
}
type InventoryConfig = { tenantId: string } | { error: string };

function config(): InventoryConfig {
  if (process.env.WAREFLOW_INVENTORY_API_ENABLED !== 'true') return { error: 'Inventory API is disabled. Enable it only after configuring a dedicated demo database.' };
  if (!process.env.DATABASE_URL) return { error: 'DATABASE_URL is not configured.' };
  if (!process.env.WAREFLOW_DEMO_TENANT_ID) return { error: 'WAREFLOW_DEMO_TENANT_ID is not configured.' };
  return { tenantId: process.env.WAREFLOW_DEMO_TENANT_ID };
}

export async function GET() {
  const settings = config();
  if ('error' in settings) return unavailable(settings.error);
  try { return NextResponse.json({ data: await listMovements(settings.tenantId) }); }
  catch { return unavailable('Inventory database is unavailable.'); }
}

export async function POST(request: NextRequest) {
  const settings = config();
  if ('error' in settings) return unavailable(settings.error);
  let body: unknown;
  try { body = await request.json(); } catch { return unavailable('Request body must be valid JSON.', 400); }
  const parsed = movementInputSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: 'Validation failed.', details: parsed.error.flatten() }, { status: 422 });
  try {
    const result = await postMovement(settings.tenantId, parsed.data);
    return NextResponse.json(result, { status: result.duplicate ? 200 : 201 });
  } catch (error) {
    const code = error instanceof Error ? error.message : 'UNKNOWN';
    const messages: Record<string,string> = {
      PRODUCT_NOT_FOUND:'Product is missing or inactive.', UOM_MISMATCH:'Quantity unit does not match the product base unit.',
      OWNER_MISMATCH:'Inventory owner does not match the product owner.', WAREHOUSE_NOT_FOUND:'Warehouse is missing or inactive.',
      LOCATION_INVALID:'Location is invalid, inactive or belongs to another warehouse.', INSUFFICIENT_STOCK:'Available stock is insufficient for this movement.',
    };
    if (messages[code]) return NextResponse.json({ error: messages[code], code }, { status: 409 });
    return unavailable('Inventory transaction failed. Check server logs and database constraints.', 500);
  }
}
