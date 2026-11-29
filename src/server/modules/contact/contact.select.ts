import type { Prisma } from '@prisma/client';

export const CONTACT_OPTION_SELECT = {
  id: true,
  fullName: true,
  email: true
} satisfies Prisma.ContactSelect;

export const CONTACT_SAFE_SELECT = {
  id: true,
  email: true,
  fullName: true,
  message: true,
  phone: true,
  responded: true,
  subject: true,
  type: true,
  createdAt: true,
  updatedAt: true
} satisfies Prisma.ContactSelect;

export const CONTACT_DETAIL_SELECT = {
  ...CONTACT_SAFE_SELECT
} satisfies Prisma.ContactSelect;
