import z from 'zod';
import { listInputSchema, viewPresetSchema } from '~/shared';

export const listBannerInputSchema = listInputSchema.extend({
  view: viewPresetSchema
});

export type ListBannerInput = z.infer<typeof listBannerInputSchema>;
