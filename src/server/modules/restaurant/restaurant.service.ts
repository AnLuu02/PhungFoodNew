import { ImageType, Prisma, PrismaClient } from '@prisma/client';
import { Session } from 'next-auth';
import { delCache } from '~/lib/config/cache/with-redis-cache';
import { ViewPreset } from '~/shared';
import { RESTAURANT_KEY, THEME_KEY } from '~/shared/constants/redis-keys';
import { StatusImageAction } from '~/shared/schema/image.info.schema';
import { ImageClientInput } from '~/shared/schema/image.schema';
import { RestaurantInput } from '~/shared/schema/restaurant.schema';
import { buildSelectRestaurant } from './restaurant.select';
export const createInitRestaurant = async (tx: Prisma.TransactionClient) => {
  const openingHoursData = [
    { dayOfWeek: '0', viNameDay: 'Chủ nhật', openTime: '08:00', closeTime: '22:00' },
    { dayOfWeek: '1', viNameDay: 'Thứ hai', openTime: '08:00', closeTime: '22:00' },
    { dayOfWeek: '2', viNameDay: 'Thứ ba', openTime: '08:00', closeTime: '22:00' },
    { dayOfWeek: '3', viNameDay: 'Thứ tư', openTime: '08:00', closeTime: '22:00' },
    { dayOfWeek: '4', viNameDay: 'Thứ năm', openTime: '08:00', closeTime: '23:00' },
    { dayOfWeek: '5', viNameDay: 'Thứ sáu', openTime: '09:00', closeTime: '23:00' },
    { dayOfWeek: '6', viNameDay: 'Thứ bảy', openTime: '09:00', closeTime: '21:00' }
  ];
  await tx.restaurant.create({
    data: {
      name: 'PhungFood',
      isActive: true,
      description: 'Chuyên cung cấp các món ăn đặc sản vùng miền nói chung và miền Tây sông nước nói riêng.',
      address: '123 Đường Lê Lợi, Quận 1, TP.HCM',
      phone: '0918064618',
      website: 'https://phung-food-new.vercel.app/',
      email: 'anluu099@gmail.com',
      theme: {
        create: {
          primaryColor: '#008b4b',
          secondaryColor: '#f8c144',
          themeMode: 'light'
        }
      },
      openingHours: {
        createMany: {
          data: openingHoursData
        }
      },
      socials: {
        createMany: {
          data: [
            {
              platform: 'phone',
              value: '0918064618',
              label: 'Số điện thoại',
              pattern: 'tel:{value}',
              icon: 'icon-phone'
            },
            {
              platform: 'email',
              label: 'Email',
              pattern: 'mailto:{value}',
              icon: 'icon-mail',
              value: 'anluu099@gmail.com'
            },
            {
              platform: 'messenger',
              label: 'Facebook Messenger',
              pattern: 'https://m.me/{value}',
              icon: 'icon-brand-messenger',
              value: 'anluu099'
            },
            {
              platform: 'zalo',
              label: 'Zalo Chat',
              pattern: 'https://zalo.me/{value}',
              icon: 'icon-message-circle-2',
              value: '0918064618'
            }
          ]
        }
      }
    }
  });
};

export const getRestaurantInfoService = async (
  db: PrismaClient,
  input: { view: ViewPreset },
  session?: Session | null
) => {
  const { view } = input;
  const select = buildSelectRestaurant(session?.user?.role, view);

  const result = await db.restaurant.findFirst({
    where: { isActive: true },
    select
  });
  if (!result) {
    return await db.$transaction(async tx => {
      await createInitRestaurant(tx);
      return tx.restaurant.findFirst({
        where: { isActive: true },
        select
      });
    });
  }
  return result;
};

export const upsertRestaurantService = async (db: PrismaClient, input: RestaurantInput) => {
  const { id, theme, socials, logoImage, openingHours, ...data } = input;

  const result = await db.$transaction(async tx => {
    let imageDb: ImageClientInput | undefined, statusFromReq;
    if (logoImage?.status) {
      const { status, ...rest } = logoImage;
      imageDb = rest;
      statusFromReq = status;
    }
    const oldData = id ? await tx.restaurant.findUnique({ where: { id } }) : null;
    const newData = await tx.restaurant.upsert({
      where: { id: input.id || 'default_upsert_id' },
      create: {
        ...data,
        logoImage:
          statusFromReq === StatusImageAction.NEW && imageDb
            ? {
                create: {
                  ...(imageDb ?? {}),
                  url: imageDb?.url || '',
                  altText: imageDb?.altText || 'Ảnh Logo nhà hàng ' + (data?.name || ''),
                  type: imageDb?.type || ImageType.THUMBNAIL
                }
              }
            : undefined,
        theme: theme
          ? {
              create: theme
            }
          : undefined,
        socials: socials
          ? {
              createMany: {
                data: socials
              }
            }
          : undefined,
        openingHours: openingHours
          ? {
              createMany: {
                data: openingHours
              }
            }
          : undefined
      },
      update: {
        ...data,
        logoImage:
          statusFromReq === StatusImageAction.DELETED && imageDb?.id
            ? {
                delete: { id: imageDb.id }
              }
            : statusFromReq === StatusImageAction.NEW && imageDb
              ? {
                  upsert: {
                    where: { id: imageDb.id },
                    update: {
                      ...imageDb,
                      url: imageDb?.url || '',
                      altText: imageDb?.altText || 'Ảnh Logo nhà hàng ' + (data?.name || ''),
                      type: imageDb?.type || ImageType.THUMBNAIL
                    },
                    create: {
                      ...imageDb,
                      url: imageDb?.url || '',
                      altText: imageDb?.altText || 'Ảnh Logo nhà hàng ' + (data?.name || ''),
                      type: imageDb?.type || ImageType.THUMBNAIL
                    }
                  }
                }
              : undefined,
        theme: theme
          ? {
              upsert: {
                where: {
                  id: theme?.id || 'default_theme_id'
                },
                create: theme,
                update: theme
              }
            }
          : undefined,
        socials: socials
          ? {
              upsert: socials?.map((item, index) => ({
                where: {
                  id: item?.id || `default_id_social_${index}`
                },
                create: item,
                update: item
              }))
            }
          : undefined,
        openingHours: openingHours
          ? {
              upsert: openingHours?.map((item, index) => ({
                where: {
                  id: item?.id || `default_id_social_${index}`
                },
                create: item,
                update: item
              }))
            }
          : undefined
      }
    });
    return { oldData, newData };
  });
  await Promise.all([delCache(THEME_KEY.default), delCache(RESTAURANT_KEY.full), delCache(RESTAURANT_KEY.active)]);
  return {
    metaData: {
      before: result.oldData ?? {},
      after: result.newData ?? {}
    }
  };
};
