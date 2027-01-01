import { Prisma } from '@prisma/client';
import { TRPCError } from '@trpc/server';
import { z } from 'zod';
import { delCache } from '~/lib/config/cache/with-redis-cache';
import { createTRPCRouter, protectedProcedure, publicProcedure } from '~/server/api/trpc';
import {
  CMS_CONTENT_SCHEMAS,
  DEFAULT_CMS_CONTENT,
  DEFAULT_CMS_STYLE,
  PAGE_KEY,
  createCmsSectionInputSchema,
  updateCmsSectionInputSchema
} from '~/shared';
import { invalidateCmsPageCache } from './cms.service';

export const cmsRouter = createTRPCRouter({
  getPublishedBySlug: publicProcedure.input(z.object({ slug: z.string() })).query(async ({ ctx, input }) => {
    return ctx.db.cmsPage.findFirst({
      where: { slug: input.slug, isPublished: true },
      include: {
        sections: {
          where: { isActive: true },
          orderBy: { sortOrder: 'asc' }
        }
      }
    });
  }),

  listPages: protectedProcedure.query(async ({ ctx }) => {
    return ctx.db.cmsPage.findMany({
      orderBy: { slug: 'asc' },
      include: { _count: { select: { sections: true } } }
    });
  }),

  getPageById: protectedProcedure.input(z.object({ id: z.string() })).query(async ({ ctx, input }) => {
    const page = await ctx.db.cmsPage.findUnique({
      where: { id: input.id },
      include: { sections: { orderBy: { sortOrder: 'asc' } } }
    });
    if (!page) {
      throw new TRPCError({ code: 'NOT_FOUND', message: 'Không tìm thấy trang' });
    }
    return page;
  }),

  togglePagePublish: protectedProcedure
    .input(z.object({ id: z.string(), isPublished: z.boolean() }))
    .mutation(async ({ ctx, input }) => {
      const page = await ctx.db.cmsPage.update({
        where: { id: input.id },
        data: { isPublished: input.isPublished }
      });
      await Promise.allSettled([
        invalidateCmsPageCache(page.slug),
        ...(Object.hasOwn(PAGE_KEY, page.slug) ? [delCache(PAGE_KEY.home)] : [])
      ]);
      return page;
    }),

  createSection: protectedProcedure.input(createCmsSectionInputSchema).mutation(async ({ ctx, input }) => {
    const page = await ctx.db.cmsPage.findUnique({
      where: { id: input.pageId },
      include: { _count: { select: { sections: true } } }
    });
    if (!page) {
      throw new TRPCError({ code: 'NOT_FOUND', message: 'Không tìm thấy trang' });
    }

    const section = await ctx.db.cmsSection.create({
      data: {
        pageId: input.pageId,
        code: input.code,
        name: input.name,
        type: input.type,
        sortOrder: page._count.sections + 1,
        isActive: true,
        content: DEFAULT_CMS_CONTENT[input.type] as Prisma.InputJsonValue,
        style: DEFAULT_CMS_STYLE as Prisma.InputJsonValue
      }
    });

    await invalidateCmsPageCache(page.slug);
    return section;
  }),

  updateSection: protectedProcedure.input(updateCmsSectionInputSchema).mutation(async ({ ctx, input }) => {
    const existing = await ctx.db.cmsSection.findUnique({
      where: { id: input.id },
      include: { page: true }
    });
    if (!existing) {
      throw new TRPCError({ code: 'NOT_FOUND', message: 'Không tìm thấy section' });
    }

    let validatedContent: Prisma.InputJsonValue | undefined;
    if (input.content !== undefined) {
      const schema = CMS_CONTENT_SCHEMAS[existing.type];
      validatedContent = schema.parse(input.content) as Prisma.InputJsonValue;
    }

    const updated = await ctx.db.cmsSection.update({
      where: { id: input.id },
      data: {
        name: input.name,
        sortOrder: input.sortOrder,
        isActive: input.isActive,
        content: validatedContent,
        style: input.style ? (input.style as Prisma.InputJsonValue) : undefined
      }
    });

    await invalidateCmsPageCache(existing.page.slug);
    return updated;
  }),

  deleteSection: protectedProcedure.input(z.object({ id: z.string() })).mutation(async ({ ctx, input }) => {
    const existing = await ctx.db.cmsSection.findUnique({
      where: { id: input.id },
      include: { page: true }
    });
    if (!existing) {
      throw new TRPCError({ code: 'NOT_FOUND', message: 'Không tìm thấy section' });
    }

    await ctx.db.cmsSection.delete({ where: { id: input.id } });
    await invalidateCmsPageCache(existing.page.slug);
    return { ok: true };
  })
});
