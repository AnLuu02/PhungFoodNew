import z from 'zod';
import { listInputSchema } from '~/shared';

export const listCategoryInputSchema = listInputSchema;

export type ListCategoryInput = z.infer<typeof listCategoryInputSchema>;
