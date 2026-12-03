import { Prisma, PrismaClient } from '@prisma/client';
import { ContactSafe, ListPaginationResult } from '~/shared';
import { ContactInput } from '~/shared/schema/contact.schema';
import { ListContactInput } from './contact.schema';
import { CONTACT_SAFE_SELECT } from './contact.select';

export const listContactService = async (
  db: PrismaClient,
  input: ListContactInput
): Promise<ListPaginationResult<ContactSafe>> => {
  const { page, limit, isAll, sort, search } = input;

  const where: Prisma.ContactWhereInput | undefined = search
    ? {
        OR: [
          {
            fullName: { contains: search, mode: 'insensitive' }
          },
          {
            email: { contains: search, mode: 'insensitive' }
          },
          {
            message: { contains: search, mode: 'insensitive' }
          },
          {
            phone: { contains: search, mode: 'insensitive' }
          },
          {
            subject: { contains: search, mode: 'insensitive' }
          }
        ]
      }
    : {};

  const [totalContacts, totalContactsQuery, contacts] = await db.$transaction([
    db.contact.count(),
    db.contact.count({
      where
    }),
    db.contact.findMany({
      ...(isAll ? {} : { skip: (page - 1) * limit, take: limit }),
      select: CONTACT_SAFE_SELECT,
      orderBy: sort.map(s => ({ [s.by]: s.order }))
    })
  ]);
  const totalPages = Math.ceil(
    Object.entries(input)?.length > 2
      ? totalContactsQuery == 0
        ? 1
        : totalContactsQuery / limit
      : totalContacts / limit
  );

  return {
    items: contacts,
    pagination: {
      hasNext: Boolean(totalPages > page),
      total: totalContacts,
      totalPages
    }
  };
};

export const deleteContactService = async (db: PrismaClient, id: string) => {
  const contact = await db.contact.delete({
    where: { id },
    select: CONTACT_SAFE_SELECT
  });
  return {
    metaData: {
      before: contact ?? {},
      after: {}
    }
  };
};

export const upsertContactService = async (db: PrismaClient, input: ContactInput) => {
  const { id, ...data } = input;
  const result = await db.$transaction(async tx => {
    const oldData = id
      ? await tx.contact.findUnique({
          where: { id },
          select: CONTACT_SAFE_SELECT
        })
      : null;
    const newData = await tx.contact.upsert({
      where: { id: String(id) },
      select: CONTACT_SAFE_SELECT,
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
};
