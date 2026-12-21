import { Gender, UserLevel } from '@prisma/client';
import z from 'zod';
import { userAddressSchema } from './address.schema';
import { phoneSchema, strongPasswordSchema } from './common.schema';
import { uploadImageFormValueSchema, uploadImageInputSchema } from './image.schema';

export const baseUserSchema = z.object({
  id: z.string().optional(),
  name: z.string().trim().min(1, 'Tên người dùng là bắt buộc.').max(120),
  email: z.string().trim().toLowerCase().email('Email không hợp lệ.'),
  phone: phoneSchema,
  isActive: z.boolean().default(true),
  gender: z.nativeEnum(Gender).default(Gender.OTHER),
  roleId: z.string().optional(),
  dateOfBirth: z.coerce.date().optional(),
  password: strongPasswordSchema,
  address: userAddressSchema.optional(),
  pointUser: z.number().default(0),
  level: z.nativeEnum(UserLevel).default(UserLevel.BRONZE)
});

export const registerAccountSchema = baseUserSchema.pick({
  name: true,
  email: true,
  password: true,
  phone: true,
  gender: true,
  dateOfBirth: true,
  address: true
});

export const userInputSchema = baseUserSchema.extend({
  avatarImage: uploadImageInputSchema.optional()
});

export const userUpdateFormValueSchema = baseUserSchema.extend({
  avatarImage: uploadImageFormValueSchema.optional()
});

export const userUpdateInputSchema = userInputSchema.omit({ password: true }).extend({
  id: z.string()
});

export const profileBasicSchema = userUpdateInputSchema.pick({
  name: true,
  phone: true,
  dateOfBirth: true,
  gender: true,
  avatarImage: true
});

export const profileBasicFormValueSchema = profileBasicSchema.omit({ avatarImage: true }).extend({
  avatarImage: uploadImageFormValueSchema.optional()
});

export const profileAddressSchema = userUpdateInputSchema.pick({
  address: true
});

export const profilePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, 'Vui lòng nhập mật khẩu hiện tại'),

    newPassword: z
      .string()
      .min(8, 'Mật khẩu phải có ít nhất 8 ký tự')
      .max(100, 'Mật khẩu không được vượt quá 100 ký tự'),

    confirmPassword: z.string().min(1, 'Vui lòng xác nhận mật khẩu mới')
  })
  .refine(data => data.newPassword === data.confirmPassword, {
    message: 'Mật khẩu xác nhận không khớp',
    path: ['confirmPassword']
  })
  .refine(data => data.currentPassword !== data.newPassword, {
    message: 'Mật khẩu mới phải khác mật khẩu hiện tại',
    path: ['newPassword']
  });

export const adminUserCreateInputSchema = userInputSchema;
export const adminUserCreateFormValueSchema = userUpdateFormValueSchema;

export type ProfilePasswordInput = z.infer<typeof profilePasswordSchema>;
export type UserInput = z.infer<typeof userInputSchema>;
export type UserUpdateFormValues = z.infer<typeof userUpdateFormValueSchema>;
export type UserUpdateInput = z.infer<typeof userUpdateInputSchema>;
export type RegisterAccountInput = z.infer<typeof registerAccountSchema>;
export type ProfileBasicInput = z.infer<typeof profileBasicSchema>;
export type ProfileBasicFormValues = z.infer<typeof profileBasicFormValueSchema>;
export type ProfileAddressInput = z.infer<typeof profileAddressSchema>;

//admin
export type AdminUserCreateInput = z.infer<typeof adminUserCreateInputSchema>;
export type AdminUserCreateFormValues = z.infer<typeof adminUserCreateFormValueSchema>;
