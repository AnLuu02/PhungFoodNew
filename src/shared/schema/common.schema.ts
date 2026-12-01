import z from 'zod';

export const viewPresetSchema = z.enum(['option', 'table', 'detail']).default('table');
export const viewPreset1Schema = z.enum(['option', 'safe', 'detail']).default('safe');

export const listInputSchema = z.object({
  page: z.number().int().min(1).default(1),
  limit: z.number().int().min(1).max(100).default(10),
  search: z.string().trim().optional(),
  isAll: z.boolean().default(false).optional(),
  sortBy: z.enum(['createdAt', 'updatedAt', 'name']).default('createdAt'),
  sortOrder: z.enum(['asc', 'desc']).default('desc')
});

export type ListInput = z.infer<typeof listInputSchema>;
