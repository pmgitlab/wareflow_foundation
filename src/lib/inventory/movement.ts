import { createHash } from 'node:crypto';
import { z } from 'zod';
import { getPool } from '@/lib/db/pool';

export const movementInputSchema = z.object({
  movementType: z.enum(['RECEIPT', 'TRANSFER', 'ADJUSTMENT_INCREASE', 'ADJUSTMENT_DECREASE']),
  warehouseId: z.string().uuid(),
  productId: z.string().uuid(),
  ownerClientId: z.string().uuid().nullable().optional(),
  fromLocationId: z.string().uuid().nullable().optional(),
  toLocationId: z.string().uuid().nullable().optional(),
  lotId: z.string().uuid().nullable().optional(),
  handlingUnitId: z.string().uuid().nullable().optional(),
  quantity: z.number().positive().max(1_000_000_000),
  uom: z.string().trim().min(1).max(16),
  reference: z.string().trim().min(1).max(100),
  reason: z.string().trim().min(1).max(500),
  idempotencyKey: z.string().trim().min(8).max(128),
}).superRefine((v, ctx) => {
  if (v.movementType === 'RECEIPT' && !v.toLocationId) ctx.addIssue({ code: 'custom', path: ['toLocationId'], message: 'Receipt requires a destination location.' });
  if (v.movementType === 'TRANSFER' && (!v.fromLocationId || !v.toLocationId)) ctx.addIssue({ code: 'custom', path: ['fromLocationId'], message: 'Transfer requires source and destination locations.' });
  if (v.movementType === 'TRANSFER' && v.fromLocationId === v.toLocationId) ctx.addIssue({ code: 'custom', path: ['toLocationId'], message: 'Transfer locations must be different.' });
  if (v.movementType === 'ADJUSTMENT_INCREASE' && !v.toLocationId) ctx.addIssue({ code: 'custom', path: ['toLocationId'], message: 'Increase adjustment requires a location.' });
  if (v.movementType === 'ADJUSTMENT_DECREASE' && !v.fromLocationId) ctx.addIssue({ code: 'custom', path: ['fromLocationId'], message: 'Decrease adjustment requires a location.' });
});
export type MovementInput = z.infer<typeof movementInputSchema>;

function hashRequest(input: MovementInput) {
  return createHash('sha256').update(JSON.stringify(input)).digest('hex');
}

export async function postMovement(tenantId: string, input: MovementInput) {
  const pool = getPool();
  const client = await pool.connect();
  const requestHash = hashRequest(input);
  try {
    await client.query('BEGIN');
    await client.query(`SELECT pg_advisory_xact_lock(hashtextextended($1, 0))`, [`${tenantId}:${input.idempotencyKey}`]);
    const prior = await client.query(
      `SELECT id, movement_type, quantity, uom, occurred_at, request_hash FROM stock_movements WHERE tenant_id=$1 AND idempotency_key=$2 FOR UPDATE`,
      [tenantId, input.idempotencyKey],
    );
    if (prior.rowCount) {
      if (prior.rows[0].request_hash !== requestHash) throw new Error('IDEMPOTENCY_CONFLICT');
      const { request_hash: _requestHash, ...movement } = prior.rows[0];
      await client.query('COMMIT');
      return { duplicate: true, movement };
    }

    const product = await client.query(
      `SELECT id, base_uom, owner_client_id FROM products WHERE tenant_id=$1 AND id=$2 AND status='ACTIVE' FOR SHARE`,
      [tenantId, input.productId],
    );
    if (!product.rowCount) throw new Error('PRODUCT_NOT_FOUND');
    if (product.rows[0].base_uom.toLowerCase() !== input.uom.toLowerCase()) throw new Error('UOM_MISMATCH');
    if ((product.rows[0].owner_client_id ?? null) !== (input.ownerClientId ?? null)) throw new Error('OWNER_MISMATCH');

    const warehouse = await client.query(`SELECT id FROM warehouses WHERE tenant_id=$1 AND id=$2 AND status='ACTIVE' FOR SHARE`, [tenantId, input.warehouseId]);
    if (!warehouse.rowCount) throw new Error('WAREHOUSE_NOT_FOUND');

    for (const locationId of [input.fromLocationId, input.toLocationId].filter(Boolean)) {
      const location = await client.query(
        `SELECT id FROM locations WHERE tenant_id=$1 AND warehouse_id=$2 AND id=$3 AND status='ACTIVE' FOR SHARE`,
        [tenantId, input.warehouseId, locationId],
      );
      if (!location.rowCount) throw new Error('LOCATION_INVALID');
    }

    const dims = [tenantId, input.warehouseId, input.fromLocationId ?? input.toLocationId, input.productId, input.ownerClientId ?? null, input.lotId ?? null, input.handlingUnitId ?? null];
    const decreases = input.movementType === 'TRANSFER' || input.movementType === 'ADJUSTMENT_DECREASE';
    if (decreases) {
      const source = await client.query(
        `SELECT id, on_hand, reserved, allocated, quarantined FROM stock_balances
         WHERE tenant_id=$1 AND warehouse_id=$2 AND location_id=$3 AND product_id=$4
           AND owner_client_id IS NOT DISTINCT FROM $5::uuid AND lot_id IS NOT DISTINCT FROM $6::uuid
           AND handling_unit_id IS NOT DISTINCT FROM $7::uuid FOR UPDATE`, dims,
      );
      if (!source.rowCount) throw new Error('INSUFFICIENT_STOCK');
      const row = source.rows[0];
      const available = Number(row.on_hand) - Number(row.reserved) - Number(row.allocated) - Number(row.quarantined);
      if (available < input.quantity) throw new Error('INSUFFICIENT_STOCK');
      await client.query(`UPDATE stock_balances SET on_hand=on_hand-$2, updated_at=now() WHERE id=$1`, [row.id, input.quantity]);
    }

    if (input.movementType === 'RECEIPT' || input.movementType === 'ADJUSTMENT_INCREASE' || input.movementType === 'TRANSFER') {
      const destination = input.toLocationId;
      await client.query(
        `INSERT INTO stock_balances (tenant_id,warehouse_id,location_id,product_id,owner_client_id,lot_id,handling_unit_id,on_hand)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8)
         ON CONFLICT (tenant_id,warehouse_id,location_id,product_id,owner_client_id,lot_id,handling_unit_id)
         DO UPDATE SET on_hand=stock_balances.on_hand+EXCLUDED.on_hand, updated_at=now()`,
        [tenantId, input.warehouseId, destination, input.productId, input.ownerClientId ?? null, input.lotId ?? null, input.handlingUnitId ?? null, input.quantity],
      );
    }

    const inserted = await client.query(
      `INSERT INTO stock_movements
       (tenant_id,warehouse_id,product_id,owner_client_id,from_location_id,to_location_id,lot_id,handling_unit_id,movement_type,quantity,uom,source_type,idempotency_key,reason,request_hash)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,'MANUAL',$12,$13,$14)
       RETURNING id,movement_type,quantity,uom,occurred_at`,
      [tenantId,input.warehouseId,input.productId,input.ownerClientId ?? null,input.fromLocationId ?? null,input.toLocationId ?? null,input.lotId ?? null,input.handlingUnitId ?? null,input.movementType,input.quantity,input.uom,input.idempotencyKey,`${input.reference}: ${input.reason}`,requestHash],
    );
    await client.query(
      `INSERT INTO audit_events (tenant_id,action,entity_type,entity_id,reason,source,after_data)
       VALUES ($1,'CREATE','stock_movement',$2,$3,'API',$4::jsonb)`,
      [tenantId, inserted.rows[0].id, input.reason, JSON.stringify({ ...input, requestHash })],
    );
    await client.query('COMMIT');
    return { duplicate: false, movement: inserted.rows[0] };
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
}

export async function listMovements(tenantId: string) {
  const result = await getPool().query(
    `SELECT m.id,m.movement_type,m.quantity,m.uom,m.occurred_at,m.reason,p.sku,p.name AS product_name,w.code AS warehouse_code,
            fl.code AS from_location,tl.code AS to_location
     FROM stock_movements m JOIN products p ON p.id=m.product_id AND p.tenant_id=m.tenant_id
     JOIN warehouses w ON w.id=m.warehouse_id AND w.tenant_id=m.tenant_id
     LEFT JOIN locations fl ON fl.id=m.from_location_id AND fl.tenant_id=m.tenant_id
     LEFT JOIN locations tl ON tl.id=m.to_location_id AND tl.tenant_id=m.tenant_id
     WHERE m.tenant_id=$1 ORDER BY m.occurred_at DESC LIMIT 200`, [tenantId],
  );
  return result.rows;
}
