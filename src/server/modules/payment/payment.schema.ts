import { z } from 'zod';
import { listInputSchema } from '~/shared';

export const listPaymentInputSchema = listInputSchema;

export type ListPaymentInput = z.infer<typeof listPaymentInputSchema>;
