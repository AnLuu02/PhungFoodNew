import { Gender, UserLevel } from '@prisma/client';
import z from 'zod';
import { baseAddressSchema } from './address.schema';
import { phoneSchema, strongPasswordSchema } from './common.schema';
import { imageFormValueSchema, StatusImageAction } from './image.schema';

export const baseUserSchema = z.object({
  id: z.string().optional(),
  name: z.string({ required_error: 'Tên người dùng là bắt buộc' }).min(1, 'Tên người dùng là bắt buộc'),
  email: z
    .string({ required_error: 'Email là bắt buộc' })
    .email({ message: 'Email không hợp lệ (vd: example@gmail.com)' }),
  phone: z.string({ required_error: 'Số điện thoại là bắt buộc' }).regex(/^\d{10}$/, 'Số điện thoại phải có 10 chữ số'),
  isActive: z.boolean().default(true),
  gender: z.nativeEnum(Gender).default(Gender.OTHER),
  roleId: z.string().optional(),
  dateOfBirth: z.date().optional(),
  password: z
    .string({ required_error: 'Mật khẩu không được để trống.' })
    .min(6, { message: 'Tối thiểu 6 ký tự' })
    .regex(/(?=.*[A-Z])(?=.*[a-z])(?=.*\d)(?=.*[^A-Za-z0-9])/, {
      message: 'Mật khẩu phải đủ mạnh (hoa, thường, số, đặc biệt)'
    }),
  address: baseAddressSchema.optional(),
  pointUser: z.number().default(0),
  level: z.nativeEnum(UserLevel).default(UserLevel.BRONZE)
});

export const registerAccountSchema = z.object({
  name: z.string().trim().min(1, 'Tên người dùng là bắt buộc.').max(120),
  email: z.string().trim().toLowerCase().email('Email không hợp lệ.'),
  password: strongPasswordSchema,
  phone: phoneSchema.optional(),
  gender: z.nativeEnum(Gender).default(Gender.OTHER),
  dateOfBirth: z.coerce.date().optional(),
  address: baseAddressSchema.optional()
});

export const userInputSchema = baseUserSchema.extend({
  avatarImage: imageFormValueSchema
    .extend({
      status: z.nativeEnum(StatusImageAction).optional()
    })
    .optional()
});

export const userUpdateInputSchema = userInputSchema.omit({ password: true }).extend({
  id: z.string()
});

export const userProfileUpdateInputSchema = userUpdateInputSchema.pick({
  name: true,
  phone: true,
  dateOfBirth: true,
  gender: true,
  address: true,
  avatarImage: true
});

export const profileBasicSchema = userUpdateInputSchema.pick({
  name: true,
  phone: true,
  dateOfBirth: true,
  gender: true,
  avatarImage: true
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

export type ProfilePasswordInput = z.infer<typeof profilePasswordSchema>;
export type UserInput = z.infer<typeof userInputSchema>;
export type UserUpdateInput = z.infer<typeof userUpdateInputSchema>;
export type RegisterAccountInput = z.infer<typeof registerAccountSchema>;
export type UpdateMyProfileInput = z.infer<typeof userProfileUpdateInputSchema>;
export type UserProfileUpdateInput = z.infer<typeof userProfileUpdateInputSchema>;
export type ProfileBasicInput = z.infer<typeof profileBasicSchema>;
export type ProfileAddressInput = z.infer<typeof profileAddressSchema>;

//admin
export type AdminUserCreateInput = z.infer<typeof adminUserCreateInputSchema>;
