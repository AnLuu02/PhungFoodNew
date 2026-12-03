import z from 'zod';
import { listInputSchema, viewPreset1Schema } from '~/shared';

export const FavouriteFoodSearchParamSchema = listInputSchema.extend({
  view: viewPreset1Schema.default('safe')
});

export type FavouriteFoodSearchParam = z.infer<typeof FavouriteFoodSearchParamSchema>;
