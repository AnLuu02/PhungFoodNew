import { Prisma, PrismaClient } from '@prisma/client';
import { ListPaginationResult } from '~/shared';
import { ListNotificationTemplateInput } from './notification-template.schema';
import {
  NOTIFICATION_TEMPLATE_DETAIL_SELECT,
  NOTIFICATION_TEMPLATE_OPTION_SELECT,
  NOTIFICATION_TEMPLATE_SAFE_SELECT
} from './notification-template.select';
import {
  NotificationTemplateDetail,
  NotificationTemplateOption,
  NotificationTemplateSafe
} from './notification-template.types';
import { seedTemplates } from './utils/seed-data';

export const listNotificationTemplateService = async (
  db: PrismaClient,
  input: ListNotificationTemplateInput
): Promise<
  ListPaginationResult<NotificationTemplateOption | NotificationTemplateSafe | NotificationTemplateDetail>
> => {
  const { limit, page, sort, view, isAll, search } = input;

  const where: Prisma.NotificationTemplateWhereInput | undefined = search
    ? {
        OR: [
          { title: { contains: search, mode: 'insensitive' } },
          { message: { contains: search, mode: 'insensitive' } },
          { category: { contains: search, mode: 'insensitive' } },
          { name: { contains: search, mode: 'insensitive' } },
          { title: { contains: search, mode: 'insensitive' } }
        ]
      }
    : undefined;
  const [totalNotificationTemplate, totalNotificationTemplateQuery, notificationTemplates] = await db.$transaction([
    db.notificationTemplate.count(),
    db.notificationTemplate.count({
      where
    }),
    db.notificationTemplate.findMany({
      ...(isAll ? {} : { skip: (page - 1) * limit, take: limit }),
      where,
      select:
        view === 'safe'
          ? NOTIFICATION_TEMPLATE_SAFE_SELECT
          : view === 'detail'
            ? NOTIFICATION_TEMPLATE_DETAIL_SELECT
            : NOTIFICATION_TEMPLATE_OPTION_SELECT,
      orderBy: sort.map(s => ({ [s.by]: s.order }))
    })
  ]);
  const totalPages = Math.ceil(
    Object.entries(input)?.length > 2
      ? totalNotificationTemplateQuery == 0
        ? 1
        : totalNotificationTemplateQuery / limit
      : totalNotificationTemplate / limit
  );

  return {
    items: notificationTemplates,
    pagination: {
      hasNext: Boolean(totalPages > page),
      total: totalNotificationTemplate,
      totalFilter: totalNotificationTemplateQuery,
      totalPages
    }
  };
};

export const createSeedDataNotificationTemplateService = async (db: PrismaClient) => {
  return await db.notificationTemplate.createMany({ data: seedTemplates });
};
