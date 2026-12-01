import { z } from 'zod';
import { activityLogger, createTRPCRouter, publicProcedure, requirePermission } from '~/server/api/trpc';
import { viewPreset1Schema } from '~/shared';
import { basePermissionSchema } from '~/shared/schema/permission.schema';
import { listPermissionInputSchema } from './permission.schema';
import {
  createManyPermissionService,
  deletePermissionService,
  getPermissionById,
  listPermissionService,
  updateUserPermissionsService,
  upsertPermissionService
} from './permission.service';

const adminPermissionRouter = createTRPCRouter({});

export const permissionRouter = createTRPCRouter({
  admin: adminPermissionRouter,

  getById: publicProcedure
    .input(z.object({ id: z.string(), view: viewPreset1Schema }))
    .query(async ({ ctx, input }) => await getPermissionById(ctx.db, input)),

  list: publicProcedure
    .input(listPermissionInputSchema)
    .query(async ({ ctx, input }) => await listPermissionService(ctx.db, input)),
  createManyPermission: publicProcedure
    .use(requirePermission(undefined, { requiredAdmin: true }))
    .use(activityLogger)
    .input(
      z.object({
        data: z.array(basePermissionSchema)
      })
    )
    .mutation(async ({ ctx, input }) => await createManyPermissionService(ctx.db, input)),

  upsertPermission: publicProcedure
    .use(requirePermission(undefined, { requiredAdmin: true }))
    .use(activityLogger)
    .input(basePermissionSchema)
    .mutation(async ({ ctx, input }) => await upsertPermissionService(ctx.db, input)),
  deletePermission: publicProcedure
    .use(requirePermission(undefined, { requiredAdmin: true }))
    .use(activityLogger)
    .input(z.string())
    .mutation(async ({ ctx, input }) => await deletePermissionService(ctx.db, input)),

  updateUserPermissions: publicProcedure
    .use(requirePermission(undefined, { requiredAdmin: true }))
    .use(activityLogger)
    .input(z.array(z.object({ userId: z.string(), permissionId: z.string(), granted: z.boolean() })))
    .mutation(async ({ ctx, input }) => await updateUserPermissionsService(ctx.db, input))
});
