import { NextResponse } from 'next/server';
export async function GET() { return NextResponse.json({ status: 'ok', service: 'wareflow-web-api', version: 'v1', timestamp: new Date().toISOString(), note: 'Liveness only; database and queue readiness checks will be added with infrastructure wiring.' }); }
