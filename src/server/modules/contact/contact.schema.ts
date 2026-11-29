import z from 'zod';
import { listInputSchema } from '~/shared';

export const listContactInputSchema = listInputSchema.extend({
  sortBy: z.enum(['createdAt', 'updatedAt', 'fullName', 'email', 'phone']).default('createdAt')
});

export type ListContact = z.infer<typeof listContactInputSchema>;
