import { PrismaClient } from '@prisma/client';
import { delCache } from '~/lib/config/cache/with-redis-cache';
import { RESTAURANT_KEY } from '~/shared/constants/redis-keys';
import { OpeningHour } from '~/shared/schema/restaurant.openingHours.schema';

export const updateOpeningHoursService = async (db: PrismaClient, input: { data: OpeningHour[] }) => {
  const { data: openingHours } = input;
  const result = await db.$transaction(async tx => {
    let changes = [];
    let oldData = null;
    let newData = null;
    for (const o of openingHours) {
      oldData = await tx.openingHour.findUnique({ where: { id: o?.id, restaurantId: o?.restaurantId } });
      newData = await tx.openingHour.update({
        where: { id: o.id, restaurantId: o?.restaurantId },
        data: o
      });
      changes.push({ oldData: oldData ?? {}, newData: newData ?? {} });
    }
    return changes;
  });
  if (result?.length > 0) {
    await Promise.all([delCache(RESTAURANT_KEY.full), delCache(RESTAURANT_KEY.active)]);
  }
  return result?.map(item => ({
    metaData: {
      before: item.oldData ?? {},
      after: item.newData ?? {}
    }
  }));
};
