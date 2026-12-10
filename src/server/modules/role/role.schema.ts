import z from 'zod';
import { listInputSchema, viewPresetSchema } from '~/shared';

export const listRoleInputSchema = listInputSchema.extend({ view: viewPresetSchema });

export type ListRoleInput = z.infer<typeof listRoleInputSchema>;
