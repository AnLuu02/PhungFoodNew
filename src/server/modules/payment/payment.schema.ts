import { z } from 'zod';
import { listInputSchema, viewPreset1Schema } from '~/shared';

export const listPaymentInputSchema = listInputSchema.extend({
  view: viewPreset1Schema
});

export type ListPaymentInput = z.infer<typeof listPaymentInputSchema>;
