import { NextRequest, NextResponse } from 'next/server';
import { masterDataContext } from '@/lib/master-data/context';
import { productCreateSchema } from '@/lib/master-data/schemas';
import { createProduct, listProducts } from '@/lib/master-data/repository';
export const runtime = 'nodejs'; export const dynamic = 'force-dynamic';
export async function GET() {
  const ctx = masterDataContext(); if ('error' in ctx) return ctx.error;
  try { return NextResponse.json({ data: await listProducts(ctx.tenantId) }); }
  catch { return NextResponse.json({ error: 'Unable to read product catalogue.' }, { status: 500 }); }
}
export async function POST(request: NextRequest) {
  const ctx = masterDataContext(); if ('error' in ctx) return ctx.error;
  let body: unknown; try { body = await request.json(); } catch { return NextResponse.json({ error: 'Body must be valid JSON.' }, { status: 400 }); }
  const parsed = productCreateSchema.safeParse(body); if (!parsed.success) return NextResponse.json({ error: 'Validation failed.', details: parsed.error.flatten() }, { status: 422 });
  try { return NextResponse.json({ data: await createProduct(ctx.tenantId, parsed.data) }, { status: 201 }); }
  catch (error) { const message = error instanceof Error && error.message.includes('duplicate key') ? 'SKU already exists for this inventory owner.' : 'Unable to create product. Check owner and database constraints.'; return NextResponse.json({ error: message }, { status: 409 }); }
}
