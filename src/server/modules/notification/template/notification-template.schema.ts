import z from 'zod';
import { listInputSchema, viewPresetSchema } from '~/shared';

export const listNotificationTemplateInputSchema = listInputSchema.extend({
  view: viewPresetSchema
});

export type ListNotificationTemplateInput = z.infer<typeof listNotificationTemplateInputSchema>;
