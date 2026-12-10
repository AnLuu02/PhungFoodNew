import { Prisma } from '@prisma/client';

/**
 * 1. OPTION: Dùng cho dropdown / select chọn template
 * Chỉ lấy đủ thông tin nhận diện và phân loại mẫu.
 */
export const NOTIFICATION_TEMPLATE_OPTION_SELECT = {
  id: true,
  name: true,
  title: true,
  type: true,
  category: true,
  message: true
} satisfies Prisma.NotificationTemplateSelect;

export const NOTIFICATION_TEMPLATE_SAFE_SELECT = {
  ...NOTIFICATION_TEMPLATE_OPTION_SELECT,
  variables: true,
  createdAt: true,
  _count: {
    select: {
      notifications: true
    }
  }
} satisfies Prisma.NotificationTemplateSelect;

export const NOTIFICATION_TEMPLATE_DETAIL_SELECT = {
  ...NOTIFICATION_TEMPLATE_SAFE_SELECT,
  message: true,
  notifications: {
    take: 20,
    orderBy: {
      createdAt: 'desc'
    },
    select: {
      id: true,
      title: true,
      status: true,
      createdAt: true
    }
  }
} satisfies Prisma.NotificationTemplateSelect;
