import z from 'zod';
import { listInputSchema, viewPresetSchema } from '~/shared';

export const FavouriteFoodSearchParamSchema = listInputSchema.extend({
  view: viewPresetSchema.default('safe')
});

export type FavouriteFoodSearchParam = z.infer<typeof FavouriteFoodSearchParamSchema>;
