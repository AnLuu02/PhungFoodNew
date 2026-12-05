export const ImageType = {
  THUMBNAIL: '',
  GALLERY: '',
  OTHER: ''
} as const;

export const EntityType = {
  PRODUCT: '',
  USER: '',
  RESTAURANT: '',
  CATEGORY: '',
  BANNER: '',
  UNASSIGNED: ''
};

export const VoucherType = {
  PERCENTAGE: 'PERCENTAGE',
  FIXED: 'FIXED'
};

export const PaymentType = {
  CREDIT_CARD: '',
  E_WALLET: ''
};

export const OrderStatus = {
  COMPLETED: '',
  PENDING: '',
  UNPAID: '',
  CONFIRMED: '',
  SHIPPING: '',
  CANCELLED: ''
};

export const Gender = {
  MALE: '',
  FEMALE: '',
  OTHER: ''
};

export const UserLevel = {
  BRONZE: '',
  SILVER: '',
  GOLD: '',
  PLATINUM: '',
  DIAMOND: ''
};

export const AddressType = {
  USER: '',
  DELIVERY: ''
};

export const NotificationType = {
  SYSTEM: '',
  ORDER: '',
  PROMOTION: '',
  USER_ACTIVITY: '',
  SECURITY: '',
  SUPPORT: '',
  REMINDER: ''
};

export const RecipientType = {
  individual: '',
  all: ''
};

export const NotificationStatus = {
  draft: '',
  scheduled: '',
  sent: '',
  delivered: '',
  read: '',
  failed: ''
};

export const NotificationPriority = {
  low: '',
  medium: '',
  high: '',
  urgent: ''
};

export const NotificationChannel = {
  push: '',
  email: '',
  sms: '',
  in_app: ''
};

export const NotificationRecipientStatus = {
  PENDING: '',
  SENT: '',
  DELIVERED: '',
  READ: '',
  CLICKED: ''
};

export const TokenType = {
  PASSWORD_RESET: '',
  EMAIL_VERIFICATION: '',
  MAGIC_LINK: '',
  TWO_FACTOR: '',
  EMAIL_CHANGE: '',
  ACCOUNT_CLOSURE: ''
};
