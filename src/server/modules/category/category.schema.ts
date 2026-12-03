import z from 'zod';
import { listInputSchema, viewPreset1Schema } from '~/shared';

export const listCategoryInputSchema = listInputSchema.extend({
  view: viewPreset1Schema
});

export type ListCategoryInput = z.infer<typeof listCategoryInputSchema>;
