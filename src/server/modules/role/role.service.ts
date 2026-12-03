import { Prisma, PrismaClient } from '@prisma/client';
import { TRPCError } from '@trpc/server';
import { ListPaginationResult, ViewPreset1 } from '~/shared';
import { UserRole } from '~/shared/constants/user.constants';
import { RoleInput } from '~/shared/schema/role.schema';
import { ListRoleInput } from './role.schema';
import { ROLE_DETAIL_SELECT, ROLE_OPTION_SELECT, ROLE_SAFE_SELECT } from './role.select';
import { RoleDetail, RoleOption, RoleSafe } from './role.types';

export const listRoleService = async (
  db: PrismaClient,
  input: ListRoleInput
): Promise<ListPaginationResult<RoleOption | RoleSafe | RoleDetail>> => {
  const { page, limit, sort, isAll, search, view } = input;

  const where: Prisma.RoleWhereInput | undefined = search
    ? {
        OR: [
          { name: { contains: search, mode: 'insensitive' } },
          { id: { contains: search, mode: 'insensitive' } },
          { viName: { contains: search, mode: 'insensitive' } },
          {
            permissions: {
              some: {
                OR: [
                  { id: { contains: search, mode: 'insensitive' } },
                  { name: { contains: search, mode: 'insensitive' } },
                  { viName: { contains: search, mode: 'insensitive' } },
                  { description: { contains: search, mode: 'insensitive' } }
                ]
              }
            }
          }
        ]
      }
    : undefined;
  const [totalRoles, totalRolesQuery, roles] = await db.$transaction([
    db.role.count(),
    db.role.count({
      where
    }),
    db.role.findMany({
      ...(isAll ? {} : { skip: (page - 1) * limit, take: limit }),
      where,
      select: view === 'option' ? ROLE_OPTION_SELECT : view === 'safe' ? ROLE_SAFE_SELECT : ROLE_DETAIL_SELECT,
      orderBy: sort.map(s => ({
        [s.by]: s.order
      }))
    })
  ]);

  const totalPages = Math.ceil(search ? (totalRolesQuery === 0 ? 1 : totalRolesQuery / limit) : totalRoles / limit);

  return {
    items: roles,
    pagination: {
      hasNext: Boolean(totalPages > page),
      total: totalRoles,
      totalPages
    }
  };
};

export const getRoleById = async (db: PrismaClient, input: { id: string; view: ViewPreset1 }) => {
  const { id, view } = input;
  try {
    return await db.role.findUnique({
      where: { id },
      select: view === 'option' ? ROLE_OPTION_SELECT : view === 'detail' ? ROLE_DETAIL_SELECT : ROLE_SAFE_SELECT
    });
  } catch {
    throw new TRPCError({
      code: 'NOT_FOUND',
      message: 'Không tìm thấy vai trò.'
    });
  }
};

export const createManyRoleService = async (db: PrismaClient, input: { data: RoleInput[] }) => {
  const existing = await db.role.findMany({
    where: {
      name: { in: input.data.map(item => item.name) }
    }
  });

  const existedMap = new Map(existing.map(item => [item.name, item]));
  const newData = input.data.filter(item => !existedMap.has(item.name));

  if (newData.length === 0) {
    throw new TRPCError({ code: 'CONFLICT', message: 'Tất cả vai trò đều đã tồn tại.' });
  }
  return await Promise.all(
    newData.map(async item => {
      const role = await db.role.create({
        data: {
          name: item.name,
          viName: item.viName,
          permissions: {
            connect: item.permissionPayload.map(({ id }) => ({ id }))
          }
        }
      });
      return role;
    })
  );
};

export const upsertRoleService = async (db: PrismaClient, input: RoleInput) => {
  const { id, permissionPayload, ...data } = input;
  try {
    const isDeletedAll = permissionPayload.length === 0;
    const isSetDefault = input.default;
    if (isSetDefault && input.name === UserRole.ADMIN) {
      throw new TRPCError({
        code: 'FORBIDDEN',
        message: 'Không thể thiết lập mặc định cho trường Admin.'
      });
    }
    const result = await db.$transaction(async tx => {
      const oldData = id ? await tx.role.findUnique({ where: { id } }) : null;

      const connectIds = [];
      const disconnectIds = [];

      if (!isDeletedAll) {
        for (const { type, id } of permissionPayload) {
          if (type === 'added') connectIds.push({ id });
          else if (type === 'deleted') disconnectIds.push({ id });
        }
      }

      if (isSetDefault && !oldData?.default) {
        await tx.role.updateMany({
          data: {
            default: false
          }
        });
      }

      const newData = await tx.role.upsert({
        where: { id: input.id || '' },
        create: {
          ...data,
          permissions: { connect: connectIds }
        },
        update: {
          ...data,
          permissions: isDeletedAll
            ? { set: [] }
            : {
                connect: connectIds,
                disconnect: disconnectIds
              }
        }
      });

      return { oldData, newData };
    });
    return {
      metaData: {
        before: result.oldData ?? {},
        after: result.newData ?? {}
      }
    };
  } catch {
    throw new TRPCError({
      code: 'CONFLICT',
      message: 'Vai trò đã tồn tại rồi. Không cần thêm nữa đâu.'
    });
  }
};

export const deleteRoleService = async (db: PrismaClient, id: string) => {
  const deleted = await db.role.delete({
    where: { id }
  });
  return {
    metaData: {
      before: deleted ?? {},
      after: {}
    }
  };
};
