import { Prisma } from '@prisma/client';
import { z } from 'zod';
import {
  activityLogger,
  createTRPCRouter,
  protectedProcedure,
  publicProcedure,
  requirePermission
} from '~/server/api/trpc';
import { UserRole, viewPresetSchema } from '~/shared';
import {
  profileAddressSchema,
  profileBasicSchema,
  registerAccountSchema,
  userInputSchema,
  userProfileUpdateInputSchema,
  userUpdateInputSchema
} from '~/shared/schema/user.schema';
import {
  adminAdjustPointsDto,
  adminAssignRoleDto,
  adminLockUserDto,
  adminToggleActiveDto,
  adminUserIdDto,
  changeMyPasswordDto,
  checkEmailDto,
  deactivateMyAccountDto,
  listUserInputSchema,
  requestOtpSchema,
  resetPasswordSchema,
  updateMyAvatarDto,
  userOptionsDto,
  userPublicIdsDto,
  verifyEmailOtpSchema
} from './user.schema';
import {
  adminAdjustPointsService,
  adminAssignRoleService,
  adminGetUserSummaryService,
  adminHardDeleteUserService,
  adminListUserService,
  adminLockUserService,
  adminRestoreUserService,
  adminSoftDeleteUserService,
  adminToggleActiveService,
  adminUnlockUserService,
  changeMyPasswordService,
  checkEmailAvailabilityService,
  createUserService,
  deactivateMyAccountService,
  getMyProfileService,
  getMyStatsService,
  getOverviewUserService,
  getPublicUserByIdService,
  getPublicUsersByIdsService,
  getUserByIdOrEmail,
  getUserOptionsService,
  registerAccountService,
  requestOtpStandardService,
  resetPasswordService,
  updateBasicInfoService,
  updateMyAddressService,
  updateMyAvatarService,
  updateMyProfileService,
  updateUserCustomService,
  updateUserInfoService,
  verifyEmailByOtpService,
  verifyOtpFromEmailService,
  verifyOtpService
} from './user.service';

const userAccountRouter = createTRPCRouter({
  checkEmailAvailability: publicProcedure
    .input(checkEmailDto)
    .query(({ ctx, input }) => checkEmailAvailabilityService(ctx.db, input.email)),

  register: publicProcedure
    .use(activityLogger)
    .input(registerAccountSchema)
    .mutation(({ ctx, input }) => registerAccountService(ctx.db, input)),

  requestOtp: publicProcedure
    .input(requestOtpSchema)
    .mutation(({ ctx, input }) => requestOtpStandardService(ctx.db, input)),

  verifyOtpFromEmail: publicProcedure
    .input(verifyEmailOtpSchema)
    .mutation(({ ctx, input }) => verifyOtpFromEmailService(ctx.db, input)),

  verifyEmailByOtp: publicProcedure
    .input(verifyEmailOtpSchema)
    .mutation(({ ctx, input }) => verifyEmailByOtpService(ctx.db, input)),

  resetPassword: publicProcedure
    .input(resetPasswordSchema)
    .mutation(({ ctx, input }) => resetPasswordService(ctx.db, input))
});

const userMeRouter = createTRPCRouter({
  getProfile: protectedProcedure.query(({ ctx }) => getMyProfileService(ctx.db, ctx.session.user.id)),

  updateBasicInfo: protectedProcedure
    .use(activityLogger)
    .input(profileBasicSchema)
    .mutation(({ ctx, input }) => updateBasicInfoService(ctx.db, ctx.session.user.id, input)),

  updateProfile: protectedProcedure
    .use(activityLogger)
    .input(userProfileUpdateInputSchema)
    .mutation(({ ctx, input }) => updateMyProfileService(ctx.db, ctx.session.user.id, input)),

  updateAddress: protectedProcedure
    .use(activityLogger)
    .input(profileAddressSchema)
    .mutation(({ ctx, input }) => updateMyAddressService(ctx.db, ctx.session.user.id, input)),

  updateAvatar: protectedProcedure
    .use(activityLogger)
    .input(updateMyAvatarDto)
    .mutation(({ ctx, input }) => updateMyAvatarService(ctx.db, ctx.session.user.id, input)),

  changePassword: protectedProcedure
    .input(changeMyPasswordDto)
    .mutation(({ ctx, input }) => changeMyPasswordService(ctx.db, ctx.session.user.id, input)),

  getStats: protectedProcedure.query(({ ctx }) => getMyStatsService(ctx.db, ctx.session.user.id)),

  getOverviewUser: protectedProcedure.query(
    async ({ ctx }) => await getOverviewUserService(ctx.db, ctx.session.user.id)
  ),

  deactivateAccount: protectedProcedure
    .use(activityLogger)
    .input(deactivateMyAccountDto)
    .mutation(({ ctx, input }) => deactivateMyAccountService(ctx.db, ctx.session.user.id, input))
});

const userPublicRouter = createTRPCRouter({
  create: publicProcedure
    .use(activityLogger)
    .input(userInputSchema)
    .mutation(async ({ ctx, input }) => await createUserService(ctx.db, input, true)),

  getById: publicProcedure.input(adminUserIdDto).query(({ ctx, input }) => getPublicUserByIdService(ctx.db, input.id)),

  getByIds: publicProcedure
    .input(userPublicIdsDto)
    .query(({ ctx, input }) => getPublicUsersByIdsService(ctx.db, input.ids))
});

const userAdminRouter = createTRPCRouter({
  options: protectedProcedure
    .use(requirePermission('read:user'))
    .input(userOptionsDto)
    .query(({ ctx, input }) => getUserOptionsService(ctx.db, input)),

  list: protectedProcedure
    .use(requirePermission('read:user'))
    .input(listUserInputSchema)
    .query(async ({ ctx, input }) => await adminListUserService(ctx.db, input)),

  getByIdOrEmail: protectedProcedure
    .input(
      z.object({
        key: z.string(),
        role: z.nativeEnum(UserRole).optional(),
        excludeGuest: z.boolean().optional(),
        view: z.enum([...viewPresetSchema.options, 'auth'])
      })
    )
    .query(async ({ ctx, input }) => await getUserByIdOrEmail(ctx.db, input)),

  getSummary: protectedProcedure
    .use(requirePermission('read:user'))
    .query(({ ctx }) => adminGetUserSummaryService(ctx.db)),

  // create: protectedProcedure
  //   .use(requirePermission('create:user'))
  //   .use(activityLogger)
  //   .input(adminCreateUserDto)
  //   .mutation(({ ctx, input }) => adminCreateUserService(ctx.db, input)),

  // update: protectedProcedure
  //   .use(requirePermission('update:user'))
  //   .use(activityLogger)
  //   .input(adminUpdateUserDto)
  //   .mutation(({ ctx, input }) => adminUpdateUserService(ctx.db, input)),

  update: protectedProcedure
    .use(requirePermission('update:user'))
    .use(activityLogger)
    .input(userUpdateInputSchema)
    .mutation(async ({ ctx, input }) => await updateUserInfoService(ctx.db, input)),

  assignRole: protectedProcedure
    .use(requirePermission('update:user'))
    .use(activityLogger)
    .input(adminAssignRoleDto)
    .mutation(({ ctx, input }) => adminAssignRoleService(ctx.db, input)),

  toggleActive: protectedProcedure
    .use(requirePermission('update:user'))
    .use(activityLogger)
    .input(adminToggleActiveDto)
    .mutation(({ ctx, input }) => adminToggleActiveService(ctx.db, input)),

  lock: protectedProcedure
    .use(requirePermission('update:user'))
    .use(activityLogger)
    .input(adminLockUserDto)
    .mutation(({ ctx, input }) => adminLockUserService(ctx.db, input)),

  unlock: protectedProcedure
    .use(requirePermission('update:user'))
    .use(activityLogger)
    .input(adminUserIdDto)
    .mutation(({ ctx, input }) => adminUnlockUserService(ctx.db, input.id)),

  adjustPoints: protectedProcedure
    .use(requirePermission('update:user'))
    .use(activityLogger)
    .input(adminAdjustPointsDto)
    .mutation(({ ctx, input }) => adminAdjustPointsService(ctx.db, input)),

  softDelete: protectedProcedure
    .use(requirePermission('delete:user'))
    .use(activityLogger)
    .input(adminUserIdDto)
    .mutation(({ ctx, input }) => adminSoftDeleteUserService(ctx.db, input.id)),

  restore: protectedProcedure
    .use(requirePermission('update:user'))
    .use(activityLogger)
    .input(adminUserIdDto)
    .mutation(({ ctx, input }) => adminRestoreUserService(ctx.db, input.id)),

  hardDelete: protectedProcedure
    .use(requirePermission('delete:user', { requiredAdmin: true }))
    .use(activityLogger)
    .input(adminUserIdDto)
    .mutation(({ ctx, input }) => adminHardDeleteUserService(ctx.db, input.id))
});

export const userRouter = createTRPCRouter({
  public: userPublicRouter,
  account: userAccountRouter,
  me: userMeRouter,
  admin: userAdminRouter,

  updateCustom: publicProcedure
    .use(activityLogger)
    .input(
      z.object({
        where: z.custom<Prisma.UserWhereUniqueInput>(),
        data: z.custom<Prisma.UserUpdateInput>()
      })
    )
    .mutation(async ({ ctx, input }) => {
      const user = await updateUserCustomService(ctx.db, input);
      return user;
    }),

  verifyOtp: publicProcedure
    .input(
      z.object({
        email: z.string().email(),
        otp: z.string().length(6).optional(),
        token: z.string().optional()
      })
    )
    .mutation(async ({ ctx, input }) => await verifyOtpService(ctx.db, input))
});
