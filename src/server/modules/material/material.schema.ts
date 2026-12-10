import z from 'zod';
import { listInputSchema, viewPresetSchema } from '~/shared';

export const listMaterialInputSchema = listInputSchema.extend({
  view: viewPresetSchema.default('safe'),
  sort: z
    .array(
      z.object({
        by: z.enum(['createdAt', 'updatedAt', 'category', 'name']),
        order: z.enum(['asc', 'desc'])
      })
    )
    .default([])
});

export type ListMaterialInput = z.infer<typeof listMaterialInputSchema>;
