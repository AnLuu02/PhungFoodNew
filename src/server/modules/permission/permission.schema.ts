import z from 'zod';
import { listInputSchema, viewPreset1Schema } from '~/shared';

export const listPermissionInputSchema = listInputSchema.extend({ view: viewPreset1Schema });

export type ListPermissionInput = z.infer<typeof listPermissionInputSchema>;
