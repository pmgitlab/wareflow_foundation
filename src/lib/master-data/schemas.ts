import { z } from 'zod';

const code = z.string().trim().min(1).max(64);
const label = z.string().trim().min(1).max(180);
export const productCreateSchema = z.object({
  sku: code, name: label, description: z.string().trim().max(2000).optional(),
  ownerClientId: z.string().uuid().nullable().optional(), baseUom: code,
  industryProfile: z.string().trim().min(1).max(80).default('GENERAL'),
  trackingPolicy: z.object({ lot: z.boolean().default(false), serial: z.boolean().default(false), expiry: z.boolean().default(false) }).default({ lot: false, serial: false, expiry: false }),
  dimensions: z.record(z.string(), z.unknown()).default({}), attributes: z.record(z.string(), z.unknown()).default({}),
});
export const productUpdateSchema = productCreateSchema.partial().extend({ status: z.enum(['ACTIVE','INACTIVE','ARCHIVED']).optional() });
export const warehouseCreateSchema = z.object({ companyId: z.string().uuid(), code, name: label, timezone: z.string().trim().min(1).max(80).default('Australia/Sydney'), address: z.record(z.string(), z.unknown()).default({}), operatingConfig: z.record(z.string(), z.unknown()).default({}) });
export const zoneCreateSchema = z.object({ code, name: label, zoneType: z.string().trim().min(1).max(60), temperatureProfile: z.string().trim().max(80).optional() });
export const locationCreateSchema = z.object({ zoneId: z.string().uuid(), code, locationType: z.string().trim().min(1).max(60), parentLocationId: z.string().uuid().nullable().optional(), capacity: z.record(z.string(), z.unknown()).default({}), restrictions: z.record(z.string(), z.unknown()).default({}) });
