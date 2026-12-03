import z from 'zod';
import { listInputSchema } from '~/shared';

export const listContactInputSchema = listInputSchema.extend({
  sort: z
    .array(
      z.object({
        by: z.enum(['createdAt', 'updatedAt', 'fullName', 'email', 'phone']),
        order: z.enum(['asc', 'desc'])
      })
    )
    .default([])
});

export type ListContactInput = z.infer<typeof listContactInputSchema>;
