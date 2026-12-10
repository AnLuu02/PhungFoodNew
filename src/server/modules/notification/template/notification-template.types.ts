import { Prisma } from '@prisma/client';
import {
  NOTIFICATION_TEMPLATE_DETAIL_SELECT,
  NOTIFICATION_TEMPLATE_OPTION_SELECT,
  NOTIFICATION_TEMPLATE_SAFE_SELECT
} from './notification-template.select';

export type NotificationTemplateOption = Prisma.NotificationTemplateGetPayload<{
  select: typeof NOTIFICATION_TEMPLATE_OPTION_SELECT;
}>;
export type NotificationTemplateSafe = Prisma.NotificationTemplateGetPayload<{
  select: typeof NOTIFICATION_TEMPLATE_SAFE_SELECT;
}>;
export type NotificationTemplateDetail = Prisma.NotificationTemplateGetPayload<{
  select: typeof NOTIFICATION_TEMPLATE_DETAIL_SELECT;
}>;
