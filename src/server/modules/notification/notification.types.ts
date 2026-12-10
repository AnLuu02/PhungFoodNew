import { Prisma } from '@prisma/client';
import {
  NOTIFICATION_DETAIL_SELECT,
  NOTIFICATION_FOR_USER_SELECT,
  NOTIFICATION_OPTION_SELECT,
  NOTIFICATION_SAFE_SELECT
} from './notification.select';

export type NotificationOption = Prisma.NotificationGetPayload<{ select: typeof NOTIFICATION_OPTION_SELECT }>;
export type NotificationSafe = Prisma.NotificationGetPayload<{ select: typeof NOTIFICATION_SAFE_SELECT }>;
export type NotificationForUser = Prisma.NotificationGetPayload<{ select: typeof NOTIFICATION_FOR_USER_SELECT }>;
export type NotificationDetail = Prisma.NotificationGetPayload<{ select: typeof NOTIFICATION_DETAIL_SELECT }>;
