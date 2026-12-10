import z from 'zod';
import { listInputSchema, viewPresetSchema } from '~/shared';

export const listNotificationInputSchema = listInputSchema.extend({
  view: z.enum([...viewPresetSchema.options, 'user']),
  onlyMine: z.boolean().optional()
});

export type ListNotificationInput = z.infer<typeof listNotificationInputSchema>;
