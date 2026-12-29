import z from 'zod';
import { TypeContact } from '../enums';
import { emailSchema, phoneSchema } from './common.schema';

export const baseContactSchema = z.object({
  id: z.string().optional(),
  fullName: z.string({ required_error: 'Tên người dùng là bắt buộc' }).min(1, 'Tên không được để trống'),
  email: emailSchema,
  phone: phoneSchema,
  message: z.string({ required_error: 'Nội dung là bắt buộc' }).min(1, 'Nội dung không được để trống'),
  responded: z.boolean().default(false),
  subject: z.string().optional().nullable(),
  type: z.nativeEnum(TypeContact)
});

export type ContactInput = z.infer<typeof baseContactSchema>;
