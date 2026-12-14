import z from 'zod';
import { listInputSchema, viewPresetSchema } from '~/shared';

export const listThemeInputSchema = listInputSchema.extend({
  view: viewPresetSchema
});

export type ListThemeInput = z.infer<typeof listThemeInputSchema>;
