import { Gender, ImageType, TokenType } from '@prisma/client';
import z from 'zod';
import { listInputSchema, phoneSchema, strongPasswordSchema, UserLevel, UserRole, viewPreset1Schema } from '~/shared';

export const directUserSortFieldtSchema = z.enum([
  'createdAt',
  'updatedAt',
  'name',
  'email',
  'pointUser',
  'dateOfBirth'
]);

export const listUserInputSchema = listInputSchema.extend({
  view: z.enum([...viewPreset1Schema.options, 'auth']),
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

export const resetPasswordByTokenSchema = z.object({
  email: z.string().trim().toLowerCase().email('Email không hợp lệ.'),
  otp: z.string().trim().length(6, 'Mã OTP phải gồm 6 chữ số.'),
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

// ============================================================================
// 1. Account (Public) DTOs
// ============================================================================

export const checkEmailDto = z.object({
  email: z.string().trim().email('Email không hợp lệ.')
});

export const requestOtpDto = z.object({
  email: z.string().trim().toLowerCase().email('Email không hợp lệ.'),
  type: z.nativeEnum(TokenType),
  expiresInMinutes: z.number().int().min(1).max(30).default(5)
});

// ============================================================================
// 2. Self-Service (Authenticated `me`) DTOs
// ============================================================================

export const updateMyProfileDto = z.object({
  name: z.string().trim().min(1, 'Tên người dùng là bắt buộc.').max(120).optional(),
  phone: phoneSchema.nullable().optional(),
  gender: z.nativeEnum(Gender).optional(),
  dateOfBirth: z.coerce.date().nullable().optional()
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
  newPassword: strongPasswordSchema
});

export const deactivateMyAccountDto = z.object({
  password: z.string().min(1, 'Vui lòng nhập mật khẩu để xác nhận.'),
  reason: z.string().max(500).optional()
});

// ============================================================================
// 3. Admin Management DTOs
// ============================================================================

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

export const adminCreateUserDto = z.object({
  name: z.string().trim().min(1, 'Tên người dùng là bắt buộc.').max(120),
  email: z.string().trim().toLowerCase().email('Email không hợp lệ.'),
  password: strongPasswordSchema,
  phone: phoneSchema.optional(),
  gender: z.nativeEnum(Gender).default(Gender.OTHER),
  dateOfBirth: z.coerce.date().optional(),
  roleId: z.string().optional(),
  isActive: z.boolean().default(true),
  isVerified: z.boolean().default(true),
  pointUser: z.number().int().min(0).default(0),
  level: z.nativeEnum(UserLevel).optional(),
  address: userAddressDto.optional()
});

export const adminUpdateUserDto = z.object({
  id: z.string().min(1),
  name: z.string().trim().min(1).max(120).optional(),
  phone: phoneSchema.nullable().optional(),
  gender: z.nativeEnum(Gender).optional(),
  dateOfBirth: z.coerce.date().nullable().optional(),
  isActive: z.boolean().optional(),
  isVerified: z.boolean().optional(),
  roleId: z.string().nullable().optional(),
  address: userAddressDto.optional()
});

export const adminAssignRoleDto = z.object({
  id: z.string().min(1),
  roleId: z.string().min(1, 'Role ID là bắt buộc.')
});

export const adminToggleActiveDto = z.object({
  id: z.string().min(1),
  isActive: z.boolean()
});

export const adminLockUserDto = z.object({
  id: z.string().min(1),
  durationMinutes: z
    .number()
    .int()
    .min(1)
    .max(60 * 24 * 365)
    .default(60)
});

export const adminAdjustPointsDto = z.object({
  id: z.string().min(1),
  mode: z.enum(['add', 'subtract', 'set']),
  points: z.number().int().min(0)
});

// ============================================================================
// 4. Dynamic Query & Projection DTOs (Minimal / Dropdown / Dynamic Expand)
// ============================================================================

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
export type ResetPasswordByTokenInput = z.infer<typeof resetPasswordByTokenSchema>;

//

export type UpdateMyProfileInput = z.infer<typeof updateMyProfileDto>;
export type UpdateMyAddressInput = z.infer<typeof updateMyAddressDto>;
export type UpdateMyAvatarInput = z.infer<typeof updateMyAvatarDto>;
export type ChangeMyPasswordInput = z.infer<typeof changeMyPasswordDto>;
export type DeactivateMyAccountInput = z.infer<typeof deactivateMyAccountDto>;
export type AdminListUsersInput = z.infer<typeof adminListUsersDto>;
export type AdminCreateUserInput = z.infer<typeof adminCreateUserDto>;
export type AdminUpdateUserInput = z.infer<typeof adminUpdateUserDto>;
export type AdminAssignRoleInput = z.infer<typeof adminAssignRoleDto>;
export type AdminToggleActiveInput = z.infer<typeof adminToggleActiveDto>;
export type AdminLockUserInput = z.infer<typeof adminLockUserDto>;
export type AdminAdjustPointsInput = z.infer<typeof adminAdjustPointsDto>;
export type UserOptionsInput = z.infer<typeof userOptionsDto>;
