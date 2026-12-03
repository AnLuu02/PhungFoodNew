import z from 'zod';
import { listInputSchema, viewPreset1Schema } from '~/shared';

export const listMaterialInputSchema = listInputSchema.extend({
  view: viewPreset1Schema.default('safe'),
  sortBy: z.enum(['createdAt', 'updatedAt', 'category', 'name']).default('createdAt')
});

export type ListMaterialInput = z.infer<typeof listMaterialInputSchema>;
