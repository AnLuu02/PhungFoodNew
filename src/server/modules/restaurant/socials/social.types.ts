import { Prisma } from '@prisma/client';
import { SOCIAL_DETAIL_SELECT, SOCIAL_OPTION_SELECT, SOCIAL_SAFE_SELECT } from './social.select';

export type SocialOption = Prisma.SocialGetPayload<{ select: typeof SOCIAL_OPTION_SELECT }>;
export type SocialSafe = Prisma.SocialGetPayload<{ select: typeof SOCIAL_SAFE_SELECT }>;
export type SocialDetail = Prisma.SocialGetPayload<{ select: typeof SOCIAL_DETAIL_SELECT }>;
