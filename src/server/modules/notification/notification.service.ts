import { Prisma, PrismaClient } from '@prisma/client';
import { getOnlineUserIds } from '~/lib/config/pusher/handler';
import { pusherServer } from '~/lib/config/pusher/server';
import {
  ListPaginationResult,
  NotificationDetail,
  NotificationForUser,
  NotificationOption,
  NotificationSafe
} from '~/shared';
import { Notification } from '~/shared/schema/notification.schema';
import { ListNotificationInput } from './notification.schema';
import {
  NOTIFICATION_DETAIL_SELECT,
  NOTIFICATION_FOR_USER_SELECT,
  NOTIFICATION_OPTION_SELECT,
  NOTIFICATION_SAFE_SELECT
} from './notification.select';

export const listNotificationService = async (
  db: PrismaClient,
  input: ListNotificationInput,
  userId?: string
): Promise<ListPaginationResult<NotificationOption | NotificationSafe | NotificationDetail | NotificationForUser>> => {
  const { limit, page, sort, view, isAll, search, onlyMine } = input;

  const where: Prisma.NotificationWhereInput | undefined = {
    ...(onlyMine && userId
      ? {
          recipients: {
            some: { userId }
          }
        }
      : {}),
    ...(search
      ? {
          OR: [
            { title: { contains: search, mode: 'insensitive' } },
            { message: { contains: search, mode: 'insensitive' } }
          ]
        }
      : undefined)
  };
  const [totalNotifications, totalNotificationsQuery, notifications] = await db.$transaction([
    db.notification.count(),
    db.notification.count({
      where
    }),
    db.notification.findMany({
      ...(isAll ? {} : { skip: (page - 1) * limit, take: limit }),
      where,
      select:
        view === 'safe'
          ? NOTIFICATION_SAFE_SELECT
          : view === 'detail'
            ? NOTIFICATION_DETAIL_SELECT
            : view === 'user'
              ? NOTIFICATION_FOR_USER_SELECT
              : NOTIFICATION_OPTION_SELECT,
      orderBy: sort.map(s => ({ [s.by]: s.order }))
    })
  ]);
  const totalPages = Math.ceil(
    Object.entries(input)?.length > 2
      ? totalNotificationsQuery == 0
        ? 1
        : totalNotificationsQuery / limit
      : totalNotifications / limit
  );

  return {
    items: notifications,
    pagination: {
      hasNext: Boolean(totalPages > page),
      total: totalNotifications,
      totalFilter: totalNotificationsQuery,
      totalPages
    }
  };
};

export const createNotificationService = async (db: PrismaClient, input: Notification) => {
  const notification = await db.$transaction(async tx => {
    const countUsers =
      input.recipient === 'all'
        ? await db.user.count({
            where: {
              email: {
                not: {
                  contains: '@quickbuy.local'
                }
              }
            }
          })
        : undefined;

    return await tx.notification.create({
      data: {
        title: input.title,
        message: input.message,
        type: input.type,
        recipient: input.recipient,
        status: input.status,
        priority: input.priority,
        channels: input.channels,
        createdAt: new Date(),
        template: input.templateId
          ? {
              connect: { id: input.templateId }
            }
          : undefined,
        scheduledAt: input.scheduledAt,
        tags: input.tags,
        analytics: {
          create: {
            sent: countUsers ?? input.userIds.length ?? 0
          }
        },
        recipients:
          input.recipient !== 'all' ? { create: input.userIds?.map(id => ({ user: { connect: { id } } })) } : undefined
      }
    });
  });
  return {
    metaData: {
      before: {},
      after: notification
    }
  };
};

export const pushOnlineNotificationService = async (
  db: PrismaClient,
  input: {
    notificationId: string;
    userIds: string[];
  }
) => {
  const notification = await db.notification.findUnique({
    where: { id: input.notificationId },
    include: {
      analytics: true,
      recipients: {
        select: {
          id: true,
          clickedAt: true,
          readAt: true,
          deliveredAt: true,
          sentAt: true
        }
      }
    }
  });
  if (!notification) throw new Error('Notification not found');
  const onlineUsers = await getOnlineUserIds(input.userIds);
  await Promise.all(
    onlineUsers.map(async userId => {
      await db.notificationRecipient.upsert({
        where: {
          notificationId_userId: {
            notificationId: notification.id,
            userId
          }
        },
        update: {},
        create: {
          notificationId: notification.id,
          userId,
          sentAt: new Date()
        }
      });
      await pusherServer.trigger(`user-${userId}`, 'in-app-notify', notification);
    })
  );

  return { count: onlineUsers.length };
};

export const syncOfflineNotificationService = async (db: PrismaClient, input: { userId: string }) => {
  const { userId } = input;

  return await db.$transaction(async tx => {
    const [missed, _] = await Promise.all([
      tx.notification.findMany({
        where: {
          recipient: 'all',
          recipients: { none: { userId } },
          dismissed: { none: { userId } }
        },
        select: {
          id: true,
          createdAt: true,
          analytics: true
        }
      }),
      tx.notificationRecipient.updateMany({
        where: {
          userId,
          deliveredAt: null
        },
        data: {
          deliveredAt: new Date()
        }
      })
    ]);

    if (!missed || missed.length === 0) {
      return [];
    }

    await tx.notificationRecipient.createMany({
      data: missed.map(n => ({
        notificationId: n.id,
        userId,
        deliveredAt: new Date(),
        sentAt: n.createdAt
      })),
      skipDuplicates: true
    });

    await Promise.all(
      missed.map(m => {
        return tx.notificationAnalytics.update({
          where: { notificationId: m.id },
          data: {
            delivered: { increment: 1 }
          }
        });
      })
    );

    return missed;
  });
};

export const updateNotificationService = async (
  db: PrismaClient,
  input: { id: string; data: Partial<Notification> }
) => {
  const { id, ...rest } = input;
  const result = await db.$transaction(async tx => {
    const oldData = id
      ? await tx.notification.findUnique({
          where: { id }
        })
      : null;
    const newData = await tx.notification.update({
      where: { id },
      data: {
        ...(rest ? rest : {}),
        template: rest.data.templateId
          ? {
              connect: { id: rest.data.templateId }
            }
          : undefined
      }
    });

    return { oldData, newData };
  });
  return {
    metaData: {
      before: result.oldData ?? {},
      after: result.newData
    }
  };
};

export const updateActionUserService = async (
  db: PrismaClient,
  input: {
    notificationId: string;
    userId: string;
    action: 'sent' | 'delivered' | 'read' | 'clicked';
  }
) => {
  const { notificationId, userId, action } = input;

  const [oldData, newData] = await Promise.all([
    db.notification.findUnique({
      where: {
        id: notificationId
      }
    }),
    db.notification.update({
      where: {
        id: notificationId
      },
      data: {
        analytics: {
          update: {
            data: {
              [action]: {
                increment: 1
              }
            }
          }
        },
        recipients: {
          upsert: {
            where: {
              notificationId_userId: {
                notificationId,
                userId
              }
            },
            create: {
              userId,
              [action + 'At']: new Date()
            },
            update: {
              [action + 'At']: new Date()
            }
          }
        }
      }
    })
  ]);

  return {
    metaData: {
      before: oldData ?? {},
      after: newData
    }
  };
};

export const deleteNotificationByIdService = async (db: PrismaClient, input: { ids: string[] }) => {
  const result = await db.notification.deleteMany({ where: { id: { in: input.ids } } });
  return {
    metaData: {
      before: result,
      after: []
    }
  };
};

export const deleteNotificationRecipientService = async (
  db: PrismaClient,
  input: {
    notifications: {
      ids: string[];
      recipientIds: string[];
      userId: string;
    };
  }
) => {
  const {
    notifications: { ids, recipientIds, userId }
  } = input;

  const deleted = await db.$transaction(async tx => {
    const deleted = await tx.notificationRecipient.deleteMany({
      where: { id: { in: recipientIds } }
    });
    if (deleted.count) {
      await tx.notificationDismissed.createMany({
        data: ids.map(notificationId => ({
          dismissedAt: new Date(),
          userId,
          notificationId
        }))
      });
    }

    return deleted;
  });

  return {
    metaData: {
      before: deleted,
      after: []
    }
  };
};
