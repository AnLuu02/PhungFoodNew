import { Prisma } from '@prisma/client';
import { THEME_DETAIL_SELECT, THEME_OPTION_SELECT, THEME_SAFE_SELECT } from './theme.select';

export type ThemeOption = Prisma.ThemeGetPayload<{ select: typeof THEME_OPTION_SELECT }>;
export type ThemeSafe = Prisma.ThemeGetPayload<{ select: typeof THEME_SAFE_SELECT }>;
export type ThemeDetail = Prisma.ThemeGetPayload<{ select: typeof THEME_DETAIL_SELECT }>;
