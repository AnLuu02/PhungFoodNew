import z from 'zod';
import { listInputSchema, viewPresetSchema } from '~/shared';

export const listCategoryInputSchema = listInputSchema.extend({
  view: viewPresetSchema
});

export type ListCategoryInput = z.infer<typeof listCategoryInputSchema>;
