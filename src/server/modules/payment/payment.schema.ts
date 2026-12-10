import { z } from 'zod';
import { listInputSchema, viewPresetSchema } from '~/shared';

export const listPaymentInputSchema = listInputSchema.extend({
  view: viewPresetSchema
});

export type ListPaymentInput = z.infer<typeof listPaymentInputSchema>;
