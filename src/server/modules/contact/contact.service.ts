import { Prisma, PrismaClient } from '@prisma/client';
import { ContactInput } from '~/shared/schema/contact.schema';
import { ListContact } from './contact.schema';
import { CONTACT_SAFE_SELECT } from './contact.select';

export const listContactService = async (db: PrismaClient, input: ListContact) => {
  const { page, limit, isAll, sortBy, sortOrder, search } = input;

  let args: Prisma.ContactFindManyArgs = {
    ...(isAll ? {} : { skip: (page - 1) * limit, take: limit }),
    select: CONTACT_SAFE_SELECT
  };

  if (search) {
    args.where = {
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
    };
  }

  if (sortBy && sortOrder) {
    args.orderBy = { [sortBy]: sortOrder };
  }

  const [totalContacts, totalContactsQuery, contacts] = await db.$transaction([
    db.contact.count(),
    db.contact.count({
      where: args.where
    }),
    db.contact.findMany(args)
  ]);
  const totalPages = Math.ceil(
    Object.entries(input)?.length > 2
      ? totalContactsQuery == 0
        ? 1
        : totalContactsQuery / limit
      : totalContacts / limit
  );

  return {
    contacts,
    totalData: Object.entries(input)?.length > 2 ? totalContactsQuery : totalContacts,
    pagination: {
      hasNext: Boolean(totalPages > page),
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
