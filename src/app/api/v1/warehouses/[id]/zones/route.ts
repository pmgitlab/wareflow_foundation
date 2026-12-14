import { NextRequest,NextResponse } from 'next/server';
import { masterDataContext } from '@/lib/master-data/context';
import { zoneCreateSchema } from '@/lib/master-data/schemas';
import { createZone,listZones } from '@/lib/master-data/repository';
export const runtime='nodejs';export const dynamic='force-dynamic';type C={params:Promise<{id:string}>};
export async function GET(_r:NextRequest,c:C){const x=masterDataContext();if('error'in x)return x.error;const{id}=await c.params;try{return NextResponse.json({data:await listZones(x.tenantId,id)});}catch{return NextResponse.json({error:'Unable to read zones.'},{status:500});}}
export async function POST(r:NextRequest,c:C){const x=masterDataContext();if('error'in x)return x.error;const{id}=await c.params;let b:unknown;try{b=await r.json();}catch{return NextResponse.json({error:'Body must be valid JSON.'},{status:400});}const p=zoneCreateSchema.safeParse(b);if(!p.success)return NextResponse.json({error:'Validation failed.',details:p.error.flatten()},{status:422});try{const data=await createZone(x.tenantId,id,p.data);return data?NextResponse.json({data},{status:201}):NextResponse.json({error:'Warehouse not found or inactive.'},{status:404});}catch{return NextResponse.json({error:'Unable to create zone. Check warehouse and zone-code uniqueness.'},{status:409});}}
