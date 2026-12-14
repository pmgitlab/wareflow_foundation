import { NextResponse } from 'next/server';

export function masterDataContext() {
  if (process.env.WAREFLOW_MASTER_DATA_API_ENABLED !== 'true') {
    return { error: NextResponse.json({ error: 'Master data API is disabled. Enable it only after configuring a dedicated demo database.' }, { status: 503 }) } as const;
  }
  if (!process.env.DATABASE_URL) {
    return { error: NextResponse.json({ error: 'DATABASE_URL is not configured.' }, { status: 503 }) } as const;
  }
  const tenantId = process.env.WAREFLOW_DEMO_TENANT_ID;
  if (!tenantId) {
    return { error: NextResponse.json({ error: 'WAREFLOW_DEMO_TENANT_ID is not configured.' }, { status: 503 }) } as const;
  }
  return { tenantId } as const;
}
