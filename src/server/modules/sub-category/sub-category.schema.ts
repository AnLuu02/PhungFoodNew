import z from 'zod';
import { listInputSchema, viewPreset1Schema } from '~/shared';

export const listSubCategoryInputSchema = listInputSchema.extend({
  view: viewPreset1Schema,
  filters: z
    .object({
      status: z.enum(['active', 'inactive']).optional(),
      categoryKey: z.string().optional()
    })
    .optional()
});

export type ListSubCategoryInput = z.infer<typeof listSubCategoryInputSchema>;
