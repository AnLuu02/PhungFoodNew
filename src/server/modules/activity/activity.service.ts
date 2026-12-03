import { Prisma, PrismaClient } from '@prisma/client';
import { db } from '~/server/db';
import { ActivityLogDetail, ActivityLogOption, ActivityLogSafe, ListPaginationResult } from '~/shared';
import { ListActivityLogInput } from './activity.schema';
import { ACTIVITY_LOG_DETAIL_SELECT, ACTIVITY_LOG_OPTION_SELECT, ACTIVITY_LOG_SAFE_SELECT } from './activity.select';

export interface ActivityLogInput {
  action: string;
  entityType: string;
  entityId: string;
  userId: string;
  metadata?: {
    before?: Record<string, any>;
    after?: Record<string, any>;
    changes?: string[];
  };
  ipAddress?: string;
  userAgent?: string;
  sessionId?: string;
}

let queue: ActivityLogInput[] = [];
let isProcessing = false;
const BATCH_SIZE = 10;
const FLUSH_INTERVAL = 5000;

export const calculateDiff = (
  before: Record<string, any>,
  after: Record<string, any>
): { changes: string[]; diff: Record<string, { before: any; after: any }> } => {
  const changes: string[] = [];
  const diff: Record<string, { before: any; after: any }> = {};

  const allKeys = new Set([...Object.keys(before), ...Object.keys(after)]);

  for (const key of allKeys) {
    if (JSON.stringify(before[key]) !== JSON.stringify(after[key])) {
      changes.push(key);
      diff[key] = {
        before: before[key],
        after: after[key]
      };
    }
  }

  return { changes, diff };
};

export const flush = async (): Promise<void> => {
  if (isProcessing || queue.length === 0) return;

  isProcessing = true;
  const batch = queue.splice(0, BATCH_SIZE);

  try {
    await db.activityLog.createMany({
      data: batch.map(log => ({
        action: log.action,
        entityType: log.entityType,
        entityId: log.entityId,
        userId: log.userId,
        metadata: log.metadata || {},
        ipAddress: log.ipAddress,
        userAgent: log.userAgent,
        sessionId: log.sessionId
      })),
      skipDuplicates: true
    });
  } catch (error) {
    console.error('[ActivityLogger] Batch insert failed:', error);
    queue.unshift(...batch);
  } finally {
    isProcessing = false;
  }
};

export const logActivity = async (input: ActivityLogInput): Promise<void> => {
  const { metadata, ...data } = input;
  const { changes } = calculateDiff(metadata?.before ?? {}, metadata?.after ?? {});

  queue.push({
    ...data,
    metadata: {
      before: { ...metadata?.before },
      after: { ...metadata?.after },
      changes
    }
  });
  flush().catch(err => {
    console.error('[ActivityLogger] Flush error:', err.message);
  });
  // if (queue.length >= BATCH_SIZE) {
  //   flush().catch(err => {
  //     console.error('[ActivityLogger] Flush error:', err.message);
  //   });
  // }
};

export const flushAll = async (): Promise<void> => {
  while (queue.length > 0) {
    await flush();
  }
};

// if (typeof window === 'undefined') {
//   setInterval(() => {
//     flush();
//   }, FLUSH_INTERVAL);
// }

export const listActivityLogService = async (
  db: PrismaClient,
  input: ListActivityLogInput
): Promise<ListPaginationResult<ActivityLogSafe | ActivityLogDetail | ActivityLogOption>> => {
  const { page, sort, isAll, search, limit, filters, view } = input;

  const where: Prisma.ActivityLogWhereInput = {
    ...(filters?.entityType && { entityType: filters.entityType }),
    ...(filters?.entityId && { entityId: filters.entityId }),
    ...(filters?.status && { status: filters.status }),
    ...(filters?.action && { action: { contains: filters.action, mode: 'insensitive' } }),
    ...(filters?.userId && { userId: filters.userId }),
    ...(filters?.dateFrom &&
      filters?.dateTo && {
        createdAt: {
          gte: filters.dateFrom,
          lte: filters.dateTo
        }
      }),
    ...(search
      ? {
          OR: [
            {
              action: {
                contains: search,
                mode: 'insensitive'
              }
            },
            {
              user: {
                name: {
                  contains: search,
                  mode: 'insensitive'
                }
              }
            }
          ]
        }
      : {})
  };

  const [totalLogs, totalLogsQuery, logs] = await db.$transaction([
    db.activityLog.count(),
    db.activityLog.count({
      where
    }),
    db.activityLog.findMany({
      ...(isAll ? {} : { skip: (page - 1) * limit, take: limit }),
      where,
      select:
        view === 'option'
          ? ACTIVITY_LOG_OPTION_SELECT
          : view === 'detail'
            ? ACTIVITY_LOG_DETAIL_SELECT
            : ACTIVITY_LOG_SAFE_SELECT,
      orderBy: sort.map(s => ({ [s.by]: s.order }))
    })
  ]);
  const totalPages = Math.ceil(
    Object.entries(input)?.length > 2 ? (totalLogsQuery == 0 ? 1 : totalLogsQuery / limit) : totalLogs / limit
  );

  return {
    items: logs,
    pagination: {
      hasNext: Boolean(totalPages > page),
      total: totalLogs,
      totalFilter: totalLogsQuery,
      totalPages
    }
  };
};
