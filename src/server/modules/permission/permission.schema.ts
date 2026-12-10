import z from 'zod';
import { listInputSchema, viewPresetSchema } from '~/shared';

export const listPermissionInputSchema = listInputSchema.extend({ view: viewPresetSchema });

export type ListPermissionInput = z.infer<typeof listPermissionInputSchema>;
