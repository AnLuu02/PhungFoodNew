import z from 'zod';
import { listInputSchema, viewPresetSchema } from '~/shared';

export const listRestaurantInputSchema = listInputSchema.extend({
  view: viewPresetSchema
});

export type ListRestaurantInput = z.infer<typeof listRestaurantInputSchema>;
