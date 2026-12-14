import { Prisma } from '@prisma/client';
export const THEME_OPTION_SELECT = {} satisfies Prisma.ThemeSelect;

export const THEME_SAFE_SELECT = {
  ...THEME_OPTION_SELECT
} satisfies Prisma.ThemeSelect;

export const THEME_DETAIL_SELECT = {
  ...THEME_SAFE_SELECT
} satisfies Prisma.ThemeSelect;
