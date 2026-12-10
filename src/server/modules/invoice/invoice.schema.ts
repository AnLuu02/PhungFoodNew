import z from 'zod';
import { listInputSchema, viewPresetSchema } from '~/shared';

export const listInvoiceInputSchema = listInputSchema.extend({
  view: viewPresetSchema
});

export type ListInvoiceInput = z.infer<typeof listInvoiceInputSchema>;
