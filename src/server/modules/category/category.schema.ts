import z from 'zod';
import { listInputSchema } from '~/shared';

export const listCategoryInputSchema = listInputSchema.extend({
  sortBy: z.enum(['createdAt', 'updatedAt', 'name']).default('createdAt')
});

export type ListCategoryInput = z.infer<typeof listCategoryInputSchema>;
