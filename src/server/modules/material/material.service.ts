import { Prisma, PrismaClient } from '@prisma/client';
import { TRPCError } from '@trpc/server';
import { ManageTagVi } from '~/lib/utils/create-tag-vi';
import { ListPaginationResult, MaterialDetail, MaterialOption, MaterialSafe, ViewPreset1 } from '~/shared';
import { MaterialInput } from '~/shared/schema/material.schema';
import { ListMaterialInput } from './material.schema';
import { MATERIAL_DETAIL_SELECT, MATERIAL_OPTION_SELECT, MATERIAL_SAFE_SELECT } from './material.select';

export const listMaterialService = async (
  db: PrismaClient,
  input: ListMaterialInput
): Promise<ListPaginationResult<MaterialSafe | MaterialDetail | MaterialOption>> => {
  const { page, limit, sortBy, sortOrder, view, isAll, search } = input;
  const where: Prisma.MaterialWhereInput = {
    ...(search
      ? {
          OR: [
            {
              name: { contains: search, mode: 'insensitive' }
            },
            {
              tag: { contains: search, mode: 'insensitive' }
            },
            {
              description: { contains: search, mode: 'insensitive' }
            },
            {
              category: {
                contains: search,
                mode: 'insensitive'
              }
            }
          ]
        }
      : {})
  };
  const [totalMaterials, totalMaterialsQuery, materials] = await db.$transaction([
    db.material.count(),
    db.material.count({
      where
    }),
    db.material.findMany({
      ...(isAll ? {} : { skip: (page - 1) * limit, take: limit }),
      where,
      orderBy: {
        [sortOrder]: sortBy
      },
      select:
        view === 'detail' ? MATERIAL_DETAIL_SELECT : view === 'option' ? MATERIAL_OPTION_SELECT : MATERIAL_SAFE_SELECT
    })
  ]);
  const totalPages = Math.ceil((search ? totalMaterialsQuery : totalMaterials) / limit);

  return {
    items: materials,
    pagination: {
      hasNext: Boolean(totalPages > page),
      total: totalMaterials,
      totalFilter: totalMaterialsQuery,
      totalPages
    }
  };
};
export const createManyMaterialService = async (db: PrismaClient, input: { data: MaterialInput[] }) => {
  const existingTags = await db.material.findMany({
    where: {
      tag: { in: input.data.map(item => item.tag || '') }
    },
    select: { tag: true }
  });

  const existingTagSet = new Set(existingTags.map(item => item.tag));
  const newData = input.data.filter(item => !existingTagSet.has(item.tag || ''));

  if (newData.length === 0) {
    throw new TRPCError({ code: 'CONFLICT', message: 'Tất cả nguyên liệu đều đã tồn tại.' });
  }

  const materials = await db.material.createMany({
    data: newData.map(item => ({ ...item, tag: item.tag || '' }))
  });

  if (newData?.length > 0) {
    for (const material of newData) {
      await ManageTagVi('upsert', { oldTag: undefined, newTag: material.tag, newName: material.name });
    }
  }

  return newData;
};

export const deleteMaterialService = async (db: PrismaClient, input: { id: string }) => {
  const deleted = await db.material.delete({
    where: { id: input.id }
  });
  if (deleted) {
    ManageTagVi('delete', { oldTag: deleted.tag });
  }
  return {
    metaData: {
      before: deleted ?? {},
      after: {}
    }
  };
};

export const getMaterialByIdOrTag = async (db: PrismaClient, input: { key: string; view: ViewPreset1 }) => {
  const { key, view } = input;
  const material = await db.material.findFirst({
    where: {
      OR: [{ id: key }, { tag: key }]
    },
    select:
      view === 'detail' ? MATERIAL_DETAIL_SELECT : view === 'option' ? MATERIAL_OPTION_SELECT : MATERIAL_SAFE_SELECT
  });
  if (!material)
    throw new TRPCError({ code: 'NOT_FOUND', message: 'Oops! Có vẻ như nguyên liệu này chưa được thêm vào hệ thống.' });

  return material;
};

export const upsertMaterialService = async (db: PrismaClient, input: MaterialInput) => {
  const [existedTag, existed] = await db.$transaction([
    db.material.findFirst({
      where: {
        tag: input.tag || ''
      }
    }),
    db.material.findUnique({
      where: {
        id: input.id || ''
      }
    })
  ]);

  if (!existedTag || (existedTag && existedTag?.id == input?.id)) {
    const { id, ...data } = input;
    const upserted = await db.material.upsert({
      where: { id: input?.id || '' },
      create: { ...data, tag: data.tag || '' },
      update: data
    });

    if (upserted?.tag) {
      ManageTagVi('upsert', {
        oldTag: existed?.tag,
        newTag: upserted.tag,
        newName: upserted.name
      });
    }
    return {
      metaData: {
        before: existed ?? {},
        after: upserted
      }
    };
  }

  throw new TRPCError({
    code: 'CONFLICT',
    message: 'Nguyên liệu đã có trong kho. '
  });
};
