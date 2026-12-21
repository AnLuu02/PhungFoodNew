import { ImageType, TokenType } from '@prisma/client';
import z from 'zod';
import { listInputSchema, strongPasswordSchema, UserLevel, UserRole, viewPresetSchema } from '~/shared';

export const directUserSortFieldtSchema = z.enum([
  'createdAt',
  'updatedAt',
  'name',
  'email',
  'pointUser',
  'dateOfBirth'
]);

export const listUserInputSchema = listInputSchema.extend({
  view: z.enum([...viewPresetSchema.options, 'auth']),
  status: z.enum(['active', 'inactive']).optional(),
  role: z.array(z.nativeEnum(UserRole)).optional(),
  sort: z
    .array(
      z.object({
        by: directUserSortFieldtSchema,
        order: z.enum(['asc', 'desc'])
      })
    )
    .default([]),
  roleId: z.string().optional(),
  roleName: z.string().optional(),
  level: z.nativeEnum(UserLevel).optional(),
  isActive: z.boolean().optional(),
  isVerified: z.boolean().optional(),
  isLocked: z.boolean().optional(),
  includeDeleted: z.boolean().default(false),
  excludeGuests: z.boolean().default(false)
});

export const requestOtpSchema = z.object({
  email: z.string().trim().toLowerCase().email('Email không hợp lệ.'),
  type: z.nativeEnum(TokenType),
  expiresInMinutes: z.number().int().min(1).max(30).default(5)
});

export const verifyEmailOtpSchema = z.object({
  email: z.string().trim().toLowerCase().email('Email không hợp lệ.'),
  type: z.nativeEnum(TokenType),
  otp: z.string().trim().length(6, 'Mã OTP phải gồm 6 chữ số.')
});

export const resetPasswordSchema = z.object({
  email: z.string().trim().toLowerCase().email('Email không hợp lệ.'),
  token: z.string().trim(),
  newPassword: strongPasswordSchema
});

//

export const userAddressDto = z.object({
  provinceId: z.string().optional(),
  districtId: z.string().optional(),
  wardId: z.string().optional(),
  province: z.string().optional(),
  district: z.string().optional(),
  ward: z.string().optional(),
  detail: z.string().optional(),
  postalCode: z.string().optional(),
  fullAddress: z.string().optional()
});

export const checkEmailDto = z.object({
  email: z.string().trim().email('Email không hợp lệ.')
});

export const requestOtpDto = z.object({
  email: z.string().trim().toLowerCase().email('Email không hợp lệ.'),
  type: z.nativeEnum(TokenType),
  expiresInMinutes: z.number().int().min(1).max(30).default(5)
});

export const updateMyAddressDto = userAddressDto;

export const updateMyAvatarDto = z.object({
  url: z.string().url('URL ảnh không hợp lệ.'),
  publicId: z.string().optional(),
  fileHash: z.string().optional(),
  width: z.number().int().positive().optional(),
  height: z.number().int().positive().optional(),
  format: z.string().optional(),
  altText: z.string().max(255).optional(),
  type: z.nativeEnum(ImageType).default(ImageType.THUMBNAIL)
});

export const changeMyPasswordDto = z.object({
  currentPassword: z.string().min(1, 'Vui lòng nhập mật khẩu hiện tại.'),
  newPassword: strongPasswordSchema,
  token: z.string()
});

export const deactivateMyAccountDto = z.object({
  password: z.string().min(1, 'Vui lòng nhập mật khẩu để xác nhận.'),
  reason: z.string().max(500).optional()
});

export const adminListUsersDto = z.object({
  page: z.number().int().min(1).default(1),
  limit: z.number().int().min(1).max(100).default(10),
  search: z.string().trim().optional(),
  roleId: z.string().optional(),
  roleName: z.string().optional(),
  level: z.nativeEnum(UserLevel).optional(),
  isActive: z.boolean().optional(),
  isVerified: z.boolean().optional(),
  isLocked: z.boolean().optional(),
  includeDeleted: z.boolean().default(false),
  excludeGuests: z.boolean().default(false),
  sortBy: z.enum(['createdAt', 'updatedAt', 'name', 'email', 'pointUser']).default('createdAt'),
  sortOrder: z.enum(['asc', 'desc']).default('desc')
});

export const adminUserIdDto = z.object({
  id: z.string().min(1, 'User ID là bắt buộc.')
});

export const adminAssignRoleSchema = z.object({
  id: z.string().min(1),
  roleId: z.string().min(1, 'Role ID là bắt buộc.')
});

export const adminToggleActiveSchema = z.object({
  id: z.string().min(1),
  isActive: z.boolean()
});

export const adminLockUserSchema = z.object({
  id: z.string().min(1),
  durationMinutes: z
    .number()
    .int()
    .min(1)
    .max(60 * 24 * 365)
    .default(60)
});

export const adminAdjustPointsSchema = z.object({
  id: z.string().min(1),
  mode: z.enum(['add', 'subtract', 'set']),
  points: z.number().int().min(0)
});

export const userExpandSchema = z.enum(['avatar', 'role', 'permissions', 'address', 'counts', 'recentOrders']);

export const userFilterFieldsSchema = z.object({
  search: z.string().trim().optional(),
  roleId: z.string().optional(),
  roleName: z.string().optional(),
  level: z.nativeEnum(UserLevel).optional(),
  isActive: z.boolean().optional(),
  isVerified: z.boolean().optional(),
  isLocked: z.boolean().optional(),
  includeDeleted: z.boolean().default(false),
  excludeGuests: z.boolean().default(false)
});

export const userOptionsDto = z.object({
  search: z.string().trim().optional(),
  roleId: z.string().optional(),
  roleName: z.string().optional(),
  onlyActive: z.boolean().default(true),
  excludeGuests: z.boolean().default(true),
  limit: z.number().int().min(1).max(50).default(20),
  cursor: z.string().optional()
});

export const userPublicIdsDto = z.object({
  ids: z.array(z.string().min(1)).min(1).max(100)
});

export type ListUserInput = z.infer<typeof listUserInputSchema>;
export type DirectUserSortField = z.infer<typeof directUserSortFieldtSchema>;
export type RequestOtpInput = z.infer<typeof requestOtpSchema>;
export type VerifyEmailOtpInput = z.infer<typeof verifyEmailOtpSchema>;
export type resetPasswordInput = z.infer<typeof resetPasswordSchema>;

//

export type UpdateMyAddressInput = z.infer<typeof updateMyAddressDto>;
export type UpdateMyAvatarInput = z.infer<typeof updateMyAvatarDto>;
export type ChangeMyPasswordInput = z.infer<typeof changeMyPasswordDto>;
export type DeactivateMyAccountInput = z.infer<typeof deactivateMyAccountDto>;
export type AdminListUsersInput = z.infer<typeof adminListUsersDto>;
export type AdminAssignRoleInput = z.infer<typeof adminAssignRoleSchema>;
export type AdminToggleActiveInput = z.infer<typeof adminToggleActiveSchema>;
export type AdminLockUserInput = z.infer<typeof adminLockUserSchema>;
export type AdminAdjustPointsInput = z.infer<typeof adminAdjustPointsSchema>;
export type UserOptionsInput = z.infer<typeof userOptionsDto>;
