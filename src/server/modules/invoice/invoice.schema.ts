import z from 'zod';
import { listInputSchema, viewPreset1Schema } from '~/shared';

export const listInvoiceInputSchema = listInputSchema.extend({
  view: viewPreset1Schema
});

export type ListInvoiceInput = z.infer<typeof listInvoiceInputSchema>;
