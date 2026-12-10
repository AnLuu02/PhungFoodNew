import z from 'zod';
import { listInputSchema, viewPresetSchema } from '~/shared';

export const listSubCategoryInputSchema = listInputSchema.extend({
  view: viewPresetSchema,
  filters: z
    .object({
      status: z.enum(['active', 'inactive']).optional(),
      categoryKey: z.string().optional()
    })
    .optional()
});

export type ListSubCategoryInput = z.infer<typeof listSubCategoryInputSchema>;
