export const ActivityStatus = {
  SUCCESS: 'SUCCESS',
  FAILED: 'FAILED',
  PENDING: 'PENDING'
} as const;
export type ActivityStatus = (typeof ActivityStatus)[keyof typeof ActivityStatus];

export const BannerSectionType = {
  HERO_SPLIT: 'HERO_SPLIT',
  GRID: 'GRID',
  SINGLE_BANNER: 'SINGLE_BANNER',
  CAROUSEL: 'CAROUSEL',
  MIX: 'MIX'
} as const;
export type BannerSectionType = (typeof BannerSectionType)[keyof typeof BannerSectionType];

export const BannerRole = {
  SLIDE: 'SLIDE',
  SIDE_FIXED_RIGHT_TOP: 'SIDE_FIXED_RIGHT_TOP',
  SIDE_FIXED_RIGHT_BOTTOM: 'SIDE_FIXED_RIGHT_BOTTOM',
  SIDE_FIXED_LEFT_TOP: 'SIDE_FIXED_LEFT_TOP',
  SIDE_FIXED_LEFT_BOTTOM: 'SIDE_FIXED_LEFT_BOTTOM',
  DEFAULT: 'DEFAULT'
} as const;
export type BannerRole = (typeof BannerRole)[keyof typeof BannerRole];

export const TypeContact = {
  COLLABORATION: 'COLLABORATION',
  SUPPORT: 'SUPPORT',
  FEEDBACK: 'FEEDBACK',
  OTHER: 'OTHER'
} as const;
export type TypeContact = (typeof TypeContact)[keyof typeof TypeContact];

export const ImageType = {
  THUMBNAIL: 'THUMBNAIL',
  GALLERY: 'GALLERY',
  OTHER: 'OTHER'
} as const;
export type ImageType = (typeof ImageType)[keyof typeof ImageType];

export const EntityType = {
  PRODUCT: 'PRODUCT',
  USER: 'USER',
  RESTAURANT: 'RESTAURANT',
  CATEGORY: 'CATEGORY',
  BANNER: 'BANNER',
  UNASSIGNED: 'UNASSIGNED'
} as const;
export type EntityType = (typeof EntityType)[keyof typeof EntityType];

export const VoucherType = {
  PERCENTAGE: 'PERCENTAGE',
  FIXED: 'FIXED'
} as const;
export type VoucherType = (typeof VoucherType)[keyof typeof VoucherType];

export const PaymentType = {
  CREDIT_CARD: 'CREDIT_CARD',
  E_WALLET: 'E_WALLET'
} as const;
export type PaymentType = (typeof PaymentType)[keyof typeof PaymentType];

export const OrderStatus = {
  COMPLETED: 'COMPLETED',
  PENDING: 'PENDING',
  UNPAID: 'UNPAID',
  CONFIRMED: 'CONFIRMED',
  SHIPPING: 'SHIPPING',
  CANCELLED: 'CANCELLED'
} as const;
export type OrderStatus = (typeof OrderStatus)[keyof typeof OrderStatus];

export const Gender = {
  MALE: 'MALE',
  FEMALE: 'FEMALE',
  OTHER: 'OTHER'
} as const;
export type Gender = (typeof Gender)[keyof typeof Gender];

export const UserLevel = {
  BRONZE: 'BRONZE',
  SILVER: 'SILVER',
  GOLD: 'GOLD',
  PLATINUM: 'PLATINUM',
  DIAMOND: 'DIAMOND'
} as const;
export type UserLevel = (typeof UserLevel)[keyof typeof UserLevel];

export const AddressType = {
  USER: 'USER',
  DELIVERY: 'DELIVERY'
} as const;
export type AddressType = (typeof AddressType)[keyof typeof AddressType];

export const NotificationType = {
  SYSTEM: 'SYSTEM',
  ORDER: 'ORDER',
  PROMOTION: 'PROMOTION',
  USER_ACTIVITY: 'USER_ACTIVITY',
  SECURITY: 'SECURITY',
  SUPPORT: 'SUPPORT',
  REMINDER: 'REMINDER'
} as const;
export type NotificationType = (typeof NotificationType)[keyof typeof NotificationType];

export const RecipientType = {
  individual: 'individual',
  all: 'all'
} as const;
export type RecipientType = (typeof RecipientType)[keyof typeof RecipientType];

export const NotificationStatus = {
  draft: 'draft',
  scheduled: 'scheduled',
  sent: 'sent',
  delivered: 'delivered',
  read: 'read',
  failed: 'failed'
} as const;
export type NotificationStatus = (typeof NotificationStatus)[keyof typeof NotificationStatus];

export const NotificationPriority = {
  low: 'low',
  medium: 'medium',
  high: 'high',
  urgent: 'urgent'
} as const;
export type NotificationPriority = (typeof NotificationPriority)[keyof typeof NotificationPriority];

export const NotificationChannel = {
  push: 'push',
  email: 'email',
  sms: 'sms',
  in_app: 'in_app'
} as const;
export type NotificationChannel = (typeof NotificationChannel)[keyof typeof NotificationChannel];

export const NotificationRecipientStatus = {
  PENDING: 'PENDING',
  SENT: 'SENT',
  DELIVERED: 'DELIVERED',
  READ: 'READ',
  CLICKED: 'CLICKED'
} as const;
export type NotificationRecipientStatus =
  (typeof NotificationRecipientStatus)[keyof typeof NotificationRecipientStatus];

export const TokenType = {
  PASSWORD_RESET: 'PASSWORD_RESET',
  EMAIL_VERIFICATION: 'EMAIL_VERIFICATION',
  MAGIC_LINK: 'MAGIC_LINK',
  TWO_FACTOR: 'TWO_FACTOR',
  EMAIL_CHANGE: 'EMAIL_CHANGE',
  ACCOUNT_CLOSURE: 'ACCOUNT_CLOSURE'
} as const;
export type TokenType = (typeof TokenType)[keyof typeof TokenType];

export const InvoiceStatus = {
  DRAFT: 'DRAFT',
  ISSUED: 'ISSUED',
  PAID: 'PAID',
  CANCELLED: 'CANCELLED',
  OVERDUE: 'OVERDUE'
} as const;
export type InvoiceStatus = (typeof InvoiceStatus)[keyof typeof InvoiceStatus];

export const VoucherUsageStatus = {
  PENDING: 'PENDING',
  USED: 'USED',
  RELEASED: 'RELEASED',
  EXPIRED: 'EXPIRED'
} as const;
export type VoucherUsageStatus = (typeof VoucherUsageStatus)[keyof typeof VoucherUsageStatus];

export const CMS_SECTION_TYPES = [
  'HERO_SPLIT',
  'SINGLE_BANNER',
  'CAROUSEL',
  'GRID',
  'FEATURES_GRID',
  'RICH_TEXT',
  'CUSTOM_SLOT'
] as const;

export type CmsSectionTypeValue = (typeof CMS_SECTION_TYPES)[number];

export const CMS_SECTION_LABELS: Record<CmsSectionTypeValue, string> = {
  HERO_SPLIT: 'Hero chia cột (Ảnh + Chữ)',
  SINGLE_BANNER: 'Banner đơn',
  CAROUSEL: 'Banner trượt (Carousel)',
  GRID: 'Lưới ảnh (Grid)',
  FEATURES_GRID: 'Lưới tính năng / Điểm nổi bật',
  RICH_TEXT: 'Nội dung văn bản (Rich Text)',
  CUSTOM_SLOT: 'Khối đặc thù (Menu / Map / Liên hệ)'
};
