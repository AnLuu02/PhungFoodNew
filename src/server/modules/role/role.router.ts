import { z } from 'zod';
import {
  activityLogger,
  createTRPCRouter,
  protectedProcedure,
  publicProcedure,
  requirePermission
} from '~/server/api/trpc';
import { baseRoleSchema } from '~/shared/schema/role.schema';

import { viewPreset1Schema } from '~/shared';
import { listRoleInputSchema } from './role.schema';
import {
  createManyRoleService,
  deleteRoleService,
  getRoleById,
  listRoleService,
  upsertRoleService
} from './role.service';

const adminRoleRouter = createTRPCRouter({
  getRoleSummary: protectedProcedure.query(async ({ ctx }) => {
    const [total, byRole] = await ctx.db.$transaction([
      ctx.db.role.count(),
      ctx.db.role.groupBy({
        by: ['name'],
        orderBy: { name: 'asc' },
        _count: { _all: true }
      })
    ]);
    return {
      total,
      byRole: byRole.map(b => ({
        role: b.name,
        count: b._count && typeof b._count === 'object' ? (b._count?._all ?? 0) : 0
      }))
    };
  })
});

export const roleRouter = createTRPCRouter({
  admin: adminRoleRouter,

  list: protectedProcedure
    .input(listRoleInputSchema)
    .query(async ({ ctx, input }) => await listRoleService(ctx.db, input)),

  getById: protectedProcedure
    .input(z.object({ id: z.string(), view: viewPreset1Schema }))
    .query(async ({ ctx, input }) => await getRoleById(ctx.db, input)),

  upsertRole: publicProcedure
    .use(requirePermission(undefined, { requiredAdmin: true }))
    .use(activityLogger)
    .input(baseRoleSchema)
    .mutation(async ({ ctx, input }) => await upsertRoleService(ctx.db, input)),
  createManyRole: publicProcedure
    .use(requirePermission(undefined, { requiredAdmin: true }))
    .use(activityLogger)
    .input(
      z.object({
        data: z.array(baseRoleSchema)
      })
    )
    .mutation(async ({ ctx, input }) => await createManyRoleService(ctx.db, input)),
  deleteRole: publicProcedure
    .use(requirePermission(undefined, { requiredAdmin: true }))
    .use(activityLogger)
    .input(z.string())
    .mutation(async ({ ctx, input }) => await deleteRoleService(ctx.db, input))
});
