import z from 'zod';
import { listInputSchema, viewPreset1Schema } from '~/shared';

export const listRoleInputSchema = listInputSchema.extend({ view: viewPreset1Schema });

export type ListRoleInput = z.infer<typeof listRoleInputSchema>;
