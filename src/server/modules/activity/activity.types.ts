import { Prisma } from '@prisma/client';
import z from 'zod';
import { filterActivityLogInputSchema } from './activity.schema';
import { ACTIVITY_LOG_DETAIL_SELECT, ACTIVITY_LOG_OPTION_SELECT, ACTIVITY_LOG_SAFE_SELECT } from './activity.select';

export type AuditLogPayload = {
  before: any;
  after: any;
  changes: any;
};

export type ActivityLogSafe = Prisma.ActivityLogGetPayload<{ select: typeof ACTIVITY_LOG_SAFE_SELECT }>;
export type ActivityLogOption = Prisma.ActivityLogGetPayload<{ select: typeof ACTIVITY_LOG_OPTION_SELECT }>;
export type ActivityLogDetail = Prisma.ActivityLogGetPayload<{ select: typeof ACTIVITY_LOG_DETAIL_SELECT }>;
export type FilterActivityLogInput = z.infer<typeof filterActivityLogInputSchema>;
