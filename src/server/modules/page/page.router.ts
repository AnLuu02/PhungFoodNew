import { createTRPCRouter, publicProcedure } from '~/server/api/trpc';
import { getInitAboutUs, getInitPageService } from './page.service';

export const pageRouter = createTRPCRouter({
  getInit: publicProcedure.query(async ({ ctx }) => await getInitPageService(ctx.db, null)),
  getInitAboutUs: publicProcedure.query(async ({ ctx }) => await getInitAboutUs(ctx.db))
});
