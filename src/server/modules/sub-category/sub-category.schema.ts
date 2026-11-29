import z from 'zod';
import { listInputSchema } from '~/shared';

export const listSubCategoryInputSchema = listInputSchema.extend({
  filters: z
    .object({
      status: z.enum(['active', 'inactive']).optional(),
      categoryKey: z.string().optional()
    })
    .optional()
});

export type ListSubCategoryInput = z.infer<typeof listSubCategoryInputSchema>;
