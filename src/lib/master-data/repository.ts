import { getPool } from '@/lib/db/pool';

export async function listProducts(tenantId: string) {
  const { rows } = await getPool().query(`SELECT p.id,p.sku,p.name,p.description,p.base_uom AS "baseUom",p.industry_profile AS "industryProfile",p.tracking_policy AS "trackingPolicy",p.attributes,p.status,p.created_at AS "createdAt",c.legal_name AS "ownerName",(SELECT pi.identifier_value FROM product_identifiers pi WHERE pi.tenant_id=p.tenant_id AND pi.product_id=p.id AND pi.is_primary=true ORDER BY pi.id LIMIT 1) AS barcode FROM products p LEFT JOIN clients c ON c.tenant_id=p.tenant_id AND c.id=p.owner_client_id WHERE p.tenant_id=$1 ORDER BY p.created_at DESC LIMIT 500`, [tenantId]);
  return rows;
}
export async function createProduct(tenantId: string, input: Record<string, unknown>) {
  const client = await getPool().connect();
  try {
    await client.query('BEGIN');
    const { rows } = await client.query(`INSERT INTO products (tenant_id,owner_client_id,sku,name,description,base_uom,tracking_policy,industry_profile,dimensions,attributes) VALUES ($1,$2,$3,$4,$5,$6,$7::jsonb,$8,$9::jsonb,$10::jsonb) RETURNING id,sku,name,description,base_uom AS "baseUom",industry_profile AS "industryProfile",tracking_policy AS "trackingPolicy",dimensions,attributes,status,created_at AS "createdAt"`, [tenantId,input.ownerClientId ?? null,input.sku,input.name,input.description ?? null,input.baseUom,JSON.stringify(input.trackingPolicy ?? {}),input.industryProfile ?? 'GENERAL',JSON.stringify(input.dimensions ?? {}),JSON.stringify(input.attributes ?? {})]);
    await client.query(`INSERT INTO audit_events (tenant_id,action,entity_type,entity_id,source,after_data) VALUES ($1,'CREATE','PRODUCT',$2,'API',$3::jsonb)`, [tenantId,rows[0].id,JSON.stringify({ sku: rows[0].sku, name: rows[0].name })]);
    await client.query('COMMIT'); return rows[0];
  } catch (error) { await client.query('ROLLBACK'); throw error; } finally { client.release(); }
}
export async function updateProduct(tenantId: string, id: string, input: Record<string, unknown>) {
  const map: Record<string,string> = { sku:'sku', name:'name', description:'description', ownerClientId:'owner_client_id', baseUom:'base_uom', industryProfile:'industry_profile', trackingPolicy:'tracking_policy', dimensions:'dimensions', attributes:'attributes', status:'status' };
  const entries = Object.entries(input).filter(([key]) => map[key]);
  if (!entries.length) return null;
  const values: unknown[] = [tenantId,id];
  const sets = entries.map(([key,value]) => { values.push(['trackingPolicy','dimensions','attributes'].includes(key) ? JSON.stringify(value) : value); return `${map[key]}=$${values.length}${['trackingPolicy','dimensions','attributes'].includes(key) ? '::jsonb' : ''}`; });
  const { rows } = await getPool().query(`UPDATE products SET ${sets.join(',')} WHERE tenant_id=$1 AND id=$2 RETURNING id,sku,name,description,base_uom AS "baseUom",industry_profile AS "industryProfile",tracking_policy AS "trackingPolicy",dimensions,attributes,status`, values);
  if (rows[0]) await getPool().query(`INSERT INTO audit_events (tenant_id,action,entity_type,entity_id,source,after_data) VALUES ($1,'UPDATE','PRODUCT',$2,'API',$3::jsonb)`, [tenantId,id,JSON.stringify(input)]);
  return rows[0] ?? null;
}
export async function listWarehouses(tenantId: string) {
  const { rows } = await getPool().query(`SELECT w.id,w.code,w.name,w.timezone,w.address,w.operating_config AS "operatingConfig",w.status,w.created_at AS "createdAt",(SELECT count(*)::int FROM zones z WHERE z.tenant_id=w.tenant_id AND z.warehouse_id=w.id) AS "zoneCount",(SELECT count(*)::int FROM locations l WHERE l.tenant_id=w.tenant_id AND l.warehouse_id=w.id) AS "locationCount" FROM warehouses w WHERE w.tenant_id=$1 ORDER BY w.code LIMIT 200`, [tenantId]);
  return rows;
}
export async function createWarehouse(tenantId: string, input: Record<string, unknown>) {
  const { rows } = await getPool().query(`INSERT INTO warehouses (tenant_id,company_id,code,name,timezone,address,operating_config) VALUES ($1,$2,$3,$4,$5,$6::jsonb,$7::jsonb) RETURNING id,code,name,timezone,address,operating_config AS "operatingConfig",status`, [tenantId,input.companyId,input.code,input.name,input.timezone,JSON.stringify(input.address ?? {}),JSON.stringify(input.operatingConfig ?? {})]);
  await getPool().query(`INSERT INTO audit_events (tenant_id,action,entity_type,entity_id,source,after_data) VALUES ($1,'CREATE','WAREHOUSE',$2,'API',$3::jsonb)`, [tenantId,rows[0].id,JSON.stringify({ code: rows[0].code, name: rows[0].name })]);
  return rows[0];
}
export async function listZones(tenantId: string, warehouseId: string) {
  const { rows } = await getPool().query(`SELECT id,code,name,zone_type AS "zoneType",temperature_profile AS "temperatureProfile",status FROM zones WHERE tenant_id=$1 AND warehouse_id=$2 ORDER BY code`, [tenantId,warehouseId]); return rows;
}
export async function createZone(tenantId: string, warehouseId: string, input: Record<string, unknown>) {
  const { rows } = await getPool().query(`INSERT INTO zones (tenant_id,warehouse_id,code,name,zone_type,temperature_profile) SELECT $1,w.id,$3,$4,$5,$6 FROM warehouses w WHERE w.tenant_id=$1 AND w.id=$2 AND w.status='ACTIVE' RETURNING id,code,name,zone_type AS "zoneType",temperature_profile AS "temperatureProfile",status`, [tenantId,warehouseId,input.code,input.name,input.zoneType,input.temperatureProfile ?? null]); return rows[0] ?? null;
}
export async function listLocations(tenantId: string, warehouseId: string) {
  const { rows } = await getPool().query(`SELECT l.id,l.code,l.location_type AS "locationType",l.status,l.zone_id AS "zoneId",z.code AS "zoneCode",l.parent_location_id AS "parentLocationId",l.capacity,l.restrictions FROM locations l JOIN zones z ON z.tenant_id=l.tenant_id AND z.id=l.zone_id WHERE l.tenant_id=$1 AND l.warehouse_id=$2 ORDER BY l.code LIMIT 2000`, [tenantId,warehouseId]); return rows;
}
export async function createLocation(tenantId: string, warehouseId: string, input: Record<string, unknown>) {
  const { rows } = await getPool().query(`INSERT INTO locations (tenant_id,warehouse_id,zone_id,parent_location_id,code,location_type,capacity,restrictions) SELECT $1,w.id,z.id,$4,$5,$6,$7::jsonb,$8::jsonb FROM warehouses w JOIN zones z ON z.tenant_id=w.tenant_id AND z.warehouse_id=w.id AND z.id=$3 WHERE w.tenant_id=$1 AND w.id=$2 AND w.status='ACTIVE' AND z.status='ACTIVE' RETURNING id,code,location_type AS "locationType",status,zone_id AS "zoneId"`, [tenantId,warehouseId,input.zoneId,input.parentLocationId ?? null,input.code,input.locationType,JSON.stringify(input.capacity ?? {}),JSON.stringify(input.restrictions ?? {})]);
  return rows[0] ?? null;
}
