import { z } from 'zod';
import { listInputSchema, viewPresetSchema } from '~/shared';

export const listBannerInputSchema = listInputSchema.extend({
  view: viewPresetSchema,
  isActive: z.boolean().optional()
});

export type ListBannerInput = z.infer<typeof listBannerInputSchema>;
