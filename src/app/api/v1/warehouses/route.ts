import { NextRequest, NextResponse } from 'next/server';
import { masterDataContext } from '@/lib/master-data/context';
import { warehouseCreateSchema } from '@/lib/master-data/schemas';
import { createWarehouse, listWarehouses } from '@/lib/master-data/repository';
export const runtime = 'nodejs'; export const dynamic = 'force-dynamic';
export async function GET() { const ctx=masterDataContext(); if('error' in ctx)return ctx.error; try{return NextResponse.json({data:await listWarehouses(ctx.tenantId)});}catch{return NextResponse.json({error:'Unable to read warehouses.'},{status:500});} }
export async function POST(request:NextRequest) { const ctx=masterDataContext();if('error' in ctx)return ctx.error;let body:unknown;try{body=await request.json();}catch{return NextResponse.json({error:'Body must be valid JSON.'},{status:400});}const parsed=warehouseCreateSchema.safeParse(body);if(!parsed.success)return NextResponse.json({error:'Validation failed.',details:parsed.error.flatten()},{status:422});try{return NextResponse.json({data:await createWarehouse(ctx.tenantId,parsed.data)},{status:201});}catch(error){const message=error instanceof Error&&error.message.includes('duplicate key')?'Warehouse code already exists.':'Unable to create warehouse. Verify the company belongs to this tenant.';return NextResponse.json({error:message},{status:409});} }
