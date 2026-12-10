import { Prisma } from '@prisma/client';

export const NOTIFICATION_OPTION_SELECT = {
  id: true,
  title: true,
  type: true,
  status: true
} satisfies Prisma.NotificationSelect;

export const NOTIFICATION_SAFE_SELECT = {
  ...NOTIFICATION_OPTION_SELECT,
  priority: true,
  channels: true,
  tags: true,
  scheduledAt: true,
  createdAt: true,
  templateId: true,
  _count: {
    select: {
      dismissed: true,
      recipients: true
    }
  }
} satisfies Prisma.NotificationSelect;

export const NOTIFICATION_FOR_USER_SELECT = {
  ...NOTIFICATION_OPTION_SELECT,
  priority: true,
  channels: true,
  tags: true,
  scheduledAt: true,
  createdAt: true,
  message: true,
  recipient: true,
  analytics: true,
  recipients: {
    select: {
      id: true,
      clickedAt: true,
      sentAt: true,
      deliveredAt: true,
      readAt: true,
      status: true,
      user: {
        select: {
          id: true,
          name: true,
          email: true
        }
      }
    }
  }
} satisfies Prisma.NotificationSelect;

export const NOTIFICATION_DETAIL_SELECT = {
  ...NOTIFICATION_SAFE_SELECT,
  message: true,
  variables: true,
  analytics: true,
  recipient: true,
  template: {
    select: {
      id: true,
      name: true,
      category: true,
      createdAt: true,
      message: true,
      title: true,
      variables: true,
      type: true,
      _count: {
        select: {
          notifications: true
        }
      }
    }
  },
  recipients: {
    take: 50,
    select: {
      id: true,
      clickedAt: true,
      sentAt: true,
      deliveredAt: true,
      readAt: true,
      status: true,
      user: {
        select: {
          id: true,
          name: true,
          email: true
        }
      }
    }
  },
  dismissed: {
    take: 50,
    select: {
      id: true,
      userId: true
    }
  }
} satisfies Prisma.NotificationSelect;
