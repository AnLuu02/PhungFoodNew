import z from 'zod';
import { listInputSchema, viewPresetSchema } from '~/shared';

export const listSocialInputSchema = listInputSchema.extend({
  view: viewPresetSchema
});

export type ListSocialInput = z.infer<typeof listSocialInputSchema>;
