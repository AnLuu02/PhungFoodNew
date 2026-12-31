import { z } from 'zod';

import {
  activityLogger,
  createTRPCRouter,
  protectedProcedure,
  publicProcedure,
  requirePermission
} from '~/server/api/trpc';
import { withCloudinaryRollback } from '~/server/utils/cloudinary-wrapper';
import { subCategoryInputSchema } from '~/shared/schema/subCategory.schema';
import { listSubCategoryInputSchema } from './sub-category.schema';
import {
  deleteSubCategoryService,
  getByIdOrTagService,
  listSubCategoryService,
  upsertSubCategoryService
} from './sub-category.service';

export const subCategoryRouter = createTRPCRouter({
  list: publicProcedure
    .input(listSubCategoryInputSchema)
    .query(async ({ ctx, input }) => await listSubCategoryService(ctx.db, input)),

  delete: protectedProcedure
    .use(requirePermission('delete:subCategory'))
    .use(activityLogger)
    .input(z.string())
    .mutation(async ({ ctx, input }) => await deleteSubCategoryService(ctx.db, input)),

  getByIdOrTag: publicProcedure
    .input(z.string())
    .query(async ({ ctx, input }) => await getByIdOrTagService(ctx.db, input)),

  upsert: protectedProcedure
    .use(requirePermission('update:subCategory'))
    .use(requirePermission('create:subCategory'))
    .use(activityLogger)
    .input(subCategoryInputSchema)
    .mutation(async ({ ctx, input }) =>
      withCloudinaryRollback(input?.thumbnail?.image?.publicId ?? [], () => upsertSubCategoryService(ctx.db, input))
    )
});
