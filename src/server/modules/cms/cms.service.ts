import { revalidatePath } from 'next/cache';
import { redis } from '~/lib/config/cache/redis';
import { withRedisCache } from '~/lib/config/cache/with-redis-cache';
import { db } from '~/server/db';

export function getPagePathBySlug(slug: string) {
  return slug === 'home' ? '/' : `/${slug}`;
}

export async function getPublishedCmsPage(slug: string) {
  const cacheKey = `cms:page:${slug}`;
  return withRedisCache(cacheKey, async () => {
    return await db.cmsPage.findFirst({
      where: { slug, isPublished: true },
      include: {
        sections: {
          where: { isActive: true },
          orderBy: { sortOrder: 'asc' }
        }
      }
    });
  });
}

export async function invalidateCmsPageCache(slug: string) {
  await redis.del(`cms:page:${slug}`);
  revalidatePath(getPagePathBySlug(slug));
}
