import { NextRequest, NextResponse } from 'next/server';
import { masterDataContext } from '@/lib/master-data/context';
import { productUpdateSchema } from '@/lib/master-data/schemas';
import { updateProduct } from '@/lib/master-data/repository';
export const runtime = 'nodejs'; export const dynamic = 'force-dynamic';
type Context = { params: Promise<{ id: string }> };
export async function PATCH(request: NextRequest, context: Context) {
  const ctx = masterDataContext(); if ('error' in ctx) return ctx.error;
  const { id } = await context.params; if (!/^[0-9a-f-]{36}$/i.test(id)) return NextResponse.json({ error: 'Invalid product id.' }, { status: 400 });
  let body: unknown; try { body = await request.json(); } catch { return NextResponse.json({ error: 'Body must be valid JSON.' }, { status: 400 }); }
  const parsed = productUpdateSchema.safeParse(body); if (!parsed.success) return NextResponse.json({ error: 'Validation failed.', details: parsed.error.flatten() }, { status: 422 });
  try { const data = await updateProduct(ctx.tenantId,id,parsed.data); return data ? NextResponse.json({ data }) : NextResponse.json({ error: 'Product not found or no supported fields supplied.' }, { status: 404 }); }
  catch { return NextResponse.json({ error: 'Unable to update product. Check SKU uniqueness and owner constraints.' }, { status: 409 }); }
}
