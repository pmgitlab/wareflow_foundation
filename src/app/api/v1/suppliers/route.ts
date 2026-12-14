import { NextResponse } from 'next/server';
import { masterDataContext } from '@/lib/master-data/context';
import { getPool } from '@/lib/db/pool';
export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
export async function GET() {
  const context = masterDataContext();
  if ('error' in context) return context.error;
  try {
    const result = await getPool().query(
      `SELECT id, supplier_code AS "supplierCode", name FROM suppliers WHERE tenant_id=$1 AND status='ACTIVE' ORDER BY name LIMIT 500`,
      [context.tenantId],
    );
    return NextResponse.json({ data: result.rows });
  } catch {
    return NextResponse.json({ error: 'Unable to load suppliers.' }, { status: 503 });
  }
}
