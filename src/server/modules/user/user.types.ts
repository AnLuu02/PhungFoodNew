import type { Prisma } from '@prisma/client';
import z from 'zod';
import type { RouterInputs, RouterOutputs } from '~/server/types/trpc.types';
import { directUserSortFieldtSchema } from './user.schema';
import type { USER_AUTH_SELECT, USER_DETAIL_SELECT, USER_OPTION_SELECT, USER_SAFE_SELECT } from './user.select';

export type GetOverviewUser = RouterOutputs['User']['me']['getOverviewUser'];

export type UserMyProfile = RouterOutputs['User']['me']['getProfile'];
export type UserMyStats = RouterOutputs['User']['me']['getStats'];
export type UserAdminOptions = RouterOutputs['User']['admin']['options'];
export type UserAdminOptionItem = UserAdminOptions['items'][number];
export type UserAdminList = RouterOutputs['User']['admin']['list'];
export type UserAdminListItem = UserAdminList['items'][number];
export type UserAdminSummary = RouterOutputs['User']['admin']['getSummary'];

export type UserRegisterInput = RouterInputs['User']['account']['register'];
export type UserAdminOptionsInput = RouterInputs['User']['admin']['options'];
export type UserAdminListInput = RouterInputs['User']['admin']['list'];
export type UserAdminUpdateInput = RouterInputs['User']['admin']['update'];

export type UserOption = Prisma.UserGetPayload<{ select: typeof USER_OPTION_SELECT }>;
export type UserSafe = Prisma.UserGetPayload<{ select: typeof USER_SAFE_SELECT }>;
export type UserDetail = Prisma.UserGetPayload<{ select: typeof USER_DETAIL_SELECT }>;
export type UserAuth = Prisma.UserGetPayload<{ select: typeof USER_AUTH_SELECT }>;

export type DirectUserSortField = z.infer<typeof directUserSortFieldtSchema>;
