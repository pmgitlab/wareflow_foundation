import { z } from 'zod';
export const salesOrderSchema = z.object({
  warehouseId: z.string().uuid(), clientId: z.string().uuid().optional().nullable(),
  orderNumber: z.string().trim().min(1).max(60), externalReference: z.string().trim().max(100).optional().nullable(),
  requestedShipDate: z.string().date().optional().nullable(), notes: z.string().trim().max(1000).optional().nullable(),
  lines: z.array(z.object({ productId: z.string().uuid(), quantity: z.number().positive().max(1_000_000_000) })).min(1).max(300),
}).superRefine((value, ctx) => {
  const ids = value.lines.map((line) => line.productId);
  if (new Set(ids).size !== ids.length) ctx.addIssue({ code: 'custom', path: ['lines'], message: 'Use one line per product in this first release.' });
});
