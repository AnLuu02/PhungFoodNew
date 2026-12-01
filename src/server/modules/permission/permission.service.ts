import { Prisma, PrismaClient } from '@prisma/client';
import { TRPCError } from '@trpc/server';
import { ListPaginationResult, ViewPreset1 } from '~/shared';
import { PermissionInput } from '~/shared/schema/permission.schema';
import { ListPermissionInput } from './permission.schema';
import { PERMISSION_DETAIL_SELECT, PERMISSION_OPTION_SELECT, PERMISSION_SAFE_SELECT } from './permission.select';
import { PermissionDetail, PermissionOption, PermissionSafe } from './permission.types';
export const getPermissionById = async (db: PrismaClient, input: { id: string; view: ViewPreset1 }) => {
  const { id, view } = input;
  return await db.permission.findUnique({
    where: { id },
    select:
      view === 'option'
        ? PERMISSION_OPTION_SELECT
        : view === 'detail'
          ? PERMISSION_DETAIL_SELECT
          : PERMISSION_SAFE_SELECT
  });
};

export const listPermissionService = async (
  db: PrismaClient,
  input: ListPermissionInput
): Promise<ListPaginationResult<PermissionOption | PermissionSafe | PermissionDetail>> => {
  const { page, limit, sortBy, sortOrder, view, isAll, search } = input;
  const where: Prisma.PermissionWhereInput | undefined = search
    ? {
        OR: [
          { id: { contains: search, mode: 'insensitive' } },
          { name: { contains: search, mode: 'insensitive' } },
          { viName: { contains: search, mode: 'insensitive' } },
          { description: { contains: search, mode: 'insensitive' } }
        ]
      }
    : undefined;
  const [totalPermissions, totalPermissionsQuery, permissions] = await db.$transaction([
    db.permission.count(),
    db.permission.count({
      where
    }),
    db.permission.findMany({
      ...(isAll ? {} : { skip: (page - 1) * limit, take: limit }),
      where,
      orderBy: {
        [sortBy]: sortOrder
      },
      select:
        view === 'option'
          ? PERMISSION_OPTION_SELECT
          : view === 'detail'
            ? PERMISSION_DETAIL_SELECT
            : PERMISSION_SAFE_SELECT
    })
  ]);

  const totalPages = Math.ceil(
    search ? (totalPermissionsQuery === 0 ? 1 : totalPermissionsQuery / limit) : totalPermissions / limit
  );

  return {
    items: permissions,
    pagination: {
      hasNext: Boolean(totalPages > page),
      total: totalPermissions,
      totalPages
    }
  };
};

export const createManyPermissionService = async (db: PrismaClient, input: { data: PermissionInput[] }) => {
  const existing = await db.permission.findMany({
    where: {
      name: { in: input.data.map(item => item.name) }
    }
  });

  const existingSet = new Set(existing.map(item => item.name));
  const newData = input.data.filter(item => !existingSet.has(item.name));

  if (newData.length === 0) {
    throw new TRPCError({ code: 'CONFLICT', message: 'Tất cả quyền đều đã tồn tại.' });
  }

  const permissions = await db.permission.createMany({
    data: newData
  });

  return newData;
};

export const upsertPermissionService = async (db: PrismaClient, input: PermissionInput) => {
  try {
    const { id, ...data } = input;
    const result = await db.$transaction(async tx => {
      const oldData = id ? await tx.permission.findUnique({ where: { id } }) : null;
      const newData = await tx.permission.upsert({
        where: { id: id || '' },
        create: data,
        update: data
      });
      return { oldData, newData };
    });

    return {
      metaData: {
        before: result.oldData ?? {},
        after: result.newData
      }
    };
  } catch {
    throw new TRPCError({
      code: 'CONFLICT',
      message: 'Quyền đã tồn tại. Không cần thêm nữa.'
    });
  }
};
export const deletePermissionService = async (db: PrismaClient, id: string) => {
  const deleted = await db.permission.delete({
    where: { id }
  });
  return {
    metaData: {
      before: deleted ?? {},
      after: {}
    }
  };
};

export const updateUserPermissionsService = async (
  db: PrismaClient,
  input: {
    userId: string;
    permissionId: string;
    granted: boolean;
  }[]
) => {
  const results = await db.$transaction(async tx => {
    const changes = [];

    for (const item of input) {
      const where = {
        userId_permissionId: { userId: item.userId, permissionId: item.permissionId }
      };
      const oldData = await tx.userPermission.findUnique({ where });
      const newData = await tx.userPermission.upsert({
        where,
        update: { granted: item.granted },
        create: { userId: item.userId, permissionId: item.permissionId, granted: item.granted }
      });

      changes.push({ oldData, newData });
    }

    return changes;
  });
  return results?.map(u => ({
    metaData: {
      before: u?.oldData ?? {},
      after: u?.newData ?? {}
    }
  }));
};
