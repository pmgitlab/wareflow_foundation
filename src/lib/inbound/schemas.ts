import { z } from 'zod';

export const purchaseOrderSchema = z.object({
  warehouseId: z.string().uuid(),
  supplierId: z.string().uuid(),
  poNumber: z.string().trim().min(1).max(60),
  supplierReference: z.string().trim().max(100).optional().nullable(),
  expectedAt: z.string().date().optional().nullable(),
  notes: z.string().trim().max(1000).optional().nullable(),
  lines: z.array(z.object({
    productId: z.string().uuid(),
    quantity: z.number().positive().max(1_000_000_000),
    unitCost: z.number().nonnegative().max(1_000_000_000).optional().nullable(),
    notes: z.string().trim().max(500).optional().nullable(),
  })).min(1).max(500),
});

export const receiveSchema = z.object({
  idempotencyKey: z.string().trim().min(8).max(128),
  reference: z.string().trim().max(100).optional().nullable(),
  lines: z.array(z.object({
    purchaseOrderLineId: z.string().uuid(),
    quantity: z.number().positive().max(1_000_000_000),
    locationId: z.string().uuid(),
    lotCode: z.string().trim().min(1).max(100).optional().nullable(),
    expiryDate: z.string().date().optional().nullable(),
  })).min(1).max(500),
}).superRefine((v, ctx) => {
  const ids = v.lines.map((line) => line.purchaseOrderLineId);
  if (new Set(ids).size !== ids.length) ctx.addIssue({ code: 'custom', path: ['lines'], message: 'Each purchase order line may appear only once per receipt.' });
});
