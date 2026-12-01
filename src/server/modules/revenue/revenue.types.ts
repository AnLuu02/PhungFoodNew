import type { RouterOutputs } from '~/server/types/trpc.types';

export type GetStatisticsSpentUser = RouterOutputs['Revenue']['getStatisticsSpentUser'];
export type GetOverview = NonNullable<RouterOutputs['Revenue']['getOverview']>;
