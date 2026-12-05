import { AddressType, EntityType, ImageType, Prisma, PrismaClient, TokenType, UserLevel } from '@prisma/client';
import { TRPCError } from '@trpc/server';
import { compare, hash } from 'bcryptjs';
import crypto, { randomInt } from 'crypto';
import dayjs from 'dayjs';
import { regexCheckGuest } from '~/lib/helpers/auth/generate-guest-credentials';
import { getOtpEmail, sendEmail } from '~/lib/integrations/mail/send-email';
import { toNumber } from '~/lib/utils/number';
import { db } from '~/server/db';
import {
  ListPaginationResult,
  RegisterAccountInput,
  UserAuth,
  UserDetail,
  UserOption,
  UserSafe,
  ViewPreset1
} from '~/shared';
import { INFO_LEVEL_USER, UserRole } from '~/shared/constants/user.constants';
import { StatusImage } from '~/shared/schema/image.info.schema';
import { ImageClientInput } from '~/shared/schema/image.schema';
import { UserInput, UserUpdateInput } from '~/shared/schema/user.schema';
import {
  AdminAdjustPointsInput,
  AdminAssignRoleInput,
  AdminCreateUserInput,
  AdminLockUserInput,
  AdminToggleActiveInput,
  AdminUpdateUserInput,
  ChangeMyPasswordInput,
  DeactivateMyAccountInput,
  ListUserInput,
  RequestOtpInput,
  ResetPasswordByTokenInput,
  UpdateMyAddressInput,
  UpdateMyAvatarInput,
  UpdateMyProfileInput,
  UserOptionsInput,
  VerifyEmailOtpInput
} from './user.schema';
import {
  USER_AUTH_SELECT,
  USER_DETAIL_SELECT,
  USER_OPTION_SELECT,
  USER_PUBLIC_SELECT,
  USER_SAFE_SELECT
} from './user.select';

const MAX_FAILED_ATTEMPTS = 5;
const LOCK_DURATION_MINUTES = 15;

const mergePermissionForUser = (
  rolePermissions?: NonNullable<UserDetail['role']>['permissions'] | NonNullable<UserAuth['role']>['permissions'],
  userPermissions?: UserDetail['userPermissions'] | UserAuth['userPermissions']
) => {
  if (!rolePermissions) return [];
  if (!userPermissions) return [];

  const finalSet = new Set(rolePermissions.map(p => p.id));

  for (const up of userPermissions) {
    if (up.granted) {
      finalSet.add(up.permission.id);
    } else {
      finalSet.delete(up.permission.id);
    }
  }

  return [
    ...rolePermissions.filter(p => finalSet.has(p.id)),
    ...userPermissions
      .filter(up => up.granted && !rolePermissions.some(p => p.id === up.permission.id))
      .map(up => up.permission)
  ];
};

export async function handleUserLock(user: UserAuth) {
  if (!user?.isLocked || !user?.lockedUntil) return user;

  const now = dayjs();
  const lockedUntil = dayjs(user.lockedUntil);

  if (now.isAfter(lockedUntil)) {
    const resp = await updateUserCustomService(db, {
      where: { email: user.email },
      data: {
        isLocked: false,
        failedAttempts: 0,
        lockedUntil: null
      }
    });
    if (!resp) throw new Error('Đã có lỗi xảy ra trong quá trình xử lí trạng thái người dùng.');
    return resp;
  }

  const remainingSeconds = lockedUntil.diff(now, 'second');
  const remainingMinutes = Math.ceil(remainingSeconds / 60);
  const text = remainingMinutes <= 0 ? '<1' : remainingMinutes.toString();

  throw new Error(`Tài khoản bị khóa. Vui lòng thử lại sau ${text} phút.`);
}

export async function handleFailedLogin(user: UserAuth) {
  const attempts = user.failedAttempts + 1;
  if (attempts >= MAX_FAILED_ATTEMPTS) {
    await updateUserCustomService(db, {
      where: { id: user.id },
      data: {
        isLocked: true,
        failedAttempts: attempts,
        lockedUntil: new Date(Date.now() + LOCK_DURATION_MINUTES * 60 * 1000)
      }
    });
    throw new Error('Tài khoản bị khóa tạm thời do quá nhiều lần đăng nhập sai.');
  }

  await updateUserCustomService(db, {
    where: { id: user.id },
    data: { failedAttempts: attempts }
  });

  throw new Error(`Mật khẩu sai không hợp lệ. Còn lại (${attempts}/${MAX_FAILED_ATTEMPTS}) lần.`);
}

export const hashPassword = async (password: string) => {
  const saltRounds = 10;
  const hashedPassword = await hash(password, saltRounds);
  return hashedPassword;
};

export const hashOTP = (otp: string) => {
  const salt = process.env.OTP_SALT || 'default-salt';
  return crypto
    .createHash('sha256')
    .update(otp + salt)
    .digest('hex');
};

export const createOTP = (timeExpiredMinutes = 3) => {
  const now = dayjs();
  const otp = randomInt(100000, 999999).toString();
  const otpExpired = now.add(timeExpiredMinutes, 'minute').toDate();
  const otpHash = hashOTP(otp);
  return {
    otp,
    otpExpired,
    otpHash
  };
};

export const adminListUserService = async (
  db: PrismaClient,
  input: ListUserInput
): Promise<ListPaginationResult<UserOption | UserSafe | UserDetail>> => {
  const {
    page,
    limit,
    sort,
    view,
    isAll,
    role,
    search,
    status,
    excludeGuests,
    includeDeleted,
    isActive,
    isLocked,
    isVerified,
    level,
    roleId,
    roleName
  } = input;
  const where: Prisma.UserWhereInput = {
    ...(includeDeleted ? {} : { deletedAt: null }),
    ...(roleId ? { roleId } : {}),
    ...(roleName ? { role: { name: roleName } } : {}),
    ...(level ? { level } : {}),
    ...(isActive !== undefined ? { isActive } : {}),
    ...(isVerified !== undefined ? { isVerified } : {}),
    ...(isLocked !== undefined ? { isLocked } : {}),
    ...(status ? { isActive: status === 'active' } : {}),
    ...(role ? { role: { name: { in: role } } } : {}),
    ...(excludeGuests ? { email: { not: { startsWith: 'guest_' } } } : {}),
    ...(search
      ? {
          OR: [
            {
              name: { contains: search, mode: 'insensitive' }
            },
            {
              address: {
                detail: { contains: search, mode: 'insensitive' }
              }
            },
            {
              phone: { contains: search, mode: 'insensitive' }
            },
            {
              email: { contains: search, mode: 'insensitive' }
            }
          ]
        }
      : {})
  };
  const [totalUsers, totalUsersQuery, users] = await db.$transaction([
    db.user.count(),
    db.user.count({
      where
    }),
    db.user.findMany({
      ...(isAll ? {} : { skip: (page - 1) * limit, take: limit }),
      where,
      select:
        view === 'option'
          ? USER_OPTION_SELECT
          : view === 'safe'
            ? USER_SAFE_SELECT
            : view === 'detail'
              ? USER_DETAIL_SELECT
              : USER_AUTH_SELECT,
      orderBy: sort.map(s => ({ [s.by]: s.order }))
    })
  ]);
  const totalPages = Math.ceil(
    Object.entries(input)?.length > 2 ? (totalUsersQuery == 0 ? 1 : totalUsersQuery / limit) : totalUsers / limit
  );

  if (['detail', 'auth'].includes(view)) {
    const userFinal = (users as UserDetail[] | UserAuth[]).map(u => {
      const permissionsFinal = mergePermissionForUser(u.role?.permissions, u.userPermissions);
      return {
        ...u,
        ...(u?.role
          ? {
              role: {
                ...u.role,
                permissions: permissionsFinal
              }
            }
          : {})
      };
    });

    return {
      items: userFinal,
      pagination: {
        hasNext: Boolean(totalPages > page),
        total: totalUsers,
        totalFilter: totalUsersQuery,
        totalPages
      }
    };
  }

  return {
    items: users,
    pagination: {
      hasNext: Boolean(totalPages > page),
      total: totalUsers,
      totalFilter: totalUsersQuery,
      totalPages
    }
  };
};

export const getUserByIdOrEmail = async (
  db: PrismaClient,
  input: {
    key: string;
    role?: keyof typeof UserRole;
    excludeGuest?: boolean;
    view: ViewPreset1 | 'auth';
  }
) => {
  const { key, view, excludeGuest, role } = input;
  const user = await db.user.findFirst({
    where: {
      ...(excludeGuest
        ? {
            email: {
              not: {
                startsWith: 'guest_'
              }
            }
          }
        : {}),
      ...(role
        ? {
            role: {
              name: role
            }
          }
        : {}),
      OR: [{ id: key }, { email: key }]
    },
    select:
      view === 'option'
        ? USER_OPTION_SELECT
        : view === 'safe'
          ? USER_SAFE_SELECT
          : view === 'detail'
            ? USER_DETAIL_SELECT
            : USER_AUTH_SELECT
  });

  if (!user) {
    return null;
  }

  if (['detail'].includes(view)) {
    const userDetail = user as UserDetail;
    const permissionsFinal = mergePermissionForUser(userDetail.role?.permissions, userDetail.userPermissions);
    return {
      ...userDetail,
      role: {
        ...userDetail.role,
        permissions: permissionsFinal
      }
    };
  }

  return user;
};

export const createUserService = async (db: PrismaClient, input: UserInput, isCredential: boolean) => {
  const { id, avatarImage, address, roleId, ...data } = input;

  const isAdmin = input?.email === process.env.NEXT_PUBLIC_EMAIL_ADMIN;

  const [existed, defaultRole] = await Promise.all([
    db.user.findFirst({
      where: {
        email: input.email
      },
      include: {
        avatarImage: true
      }
    }),
    db.role.findFirst({ where: isAdmin ? { name: UserRole.ADMIN } : { default: true } })
  ]);
  let imageDb: ImageClientInput | undefined, statusFromReq;
  if (avatarImage && avatarImage?.status) {
    const { status, ...data } = avatarImage;
    statusFromReq = status;
    imageDb = data;
  }

  if (existed) {
    if (!existed.isActive) {
      throw new TRPCError({
        code: 'FORBIDDEN',
        message: 'Email này đã bị vô hiệu hóa.'
      });
    }
    if (existed.isVerified) {
      throw new TRPCError({
        code: 'CONFLICT',
        message: 'Người dùng đã tồn tại. Hãy thử lại.'
      });
    } else {
      throw new TRPCError({
        code: 'NOT_IMPLEMENTED',
        message: 'Tài khoản đã đăng kích nhưng chưa kích hoạt.'
      });
    }
  }

  let otpExpired = dayjs().toDate(),
    otpHash = '',
    otp = '';
  if (!regexCheckGuest.test(input.email) && isCredential) {
    ({ otp, otpExpired, otpHash } = createOTP());
    const emailContent = getOtpEmail(otp, input, 3);
    await sendEmail(input.email, 'Mã OTP kích hoạt tài khoản', emailContent);
  }
  const passwordHash = await hashPassword(input.password);
  const user = await db.user.create({
    data: {
      ...data,
      isVerified: regexCheckGuest.test(input.email) ? true : false,
      password: passwordHash,
      tokens: otpHash
        ? {
            create: {
              tokenHash: otpHash,
              expires: otpExpired,
              type: 'EMAIL_VERIFICATION'
            }
          }
        : undefined,
      address: input.address
        ? ({
            create: input.address
          } as any)
        : undefined,
      pointUser: input.pointUser,
      level: input.level,
      avatarImage:
        statusFromReq === StatusImage.NEW && imageDb
          ? {
              create: {
                ...imageDb,
                url: imageDb?.url || '',
                altText: imageDb?.altText || 'Ảnh đại diện của ' + (data?.name || ''),
                type: imageDb?.type || ImageType.THUMBNAIL
              }
            }
          : undefined,
      role: defaultRole?.id
        ? {
            connect: {
              id: defaultRole?.id
            }
          }
        : {
            create: {
              name: isAdmin ? UserRole.ADMIN : UserRole.CUSTOMER
            }
          }
    }
  });

  return user;
};

export const updateUserInfoService = async (db: PrismaClient, input: UserUpdateInput) => {
  const { id, avatarImage, address, roleId, ...data } = input;
  const existed = await db.user.findUnique({ where: { id } });
  if (!existed) {
    throw new TRPCError({
      code: 'NOT_FOUND',
      message: 'Oops! Có vẻ như tài khoản không tồn tại trong hệ thông. Liên hệ Admin để hỗ trợ.'
    });
  }
  let imageDb: ImageClientInput | undefined, statusFromReq;
  if (avatarImage && avatarImage?.status) {
    const { status, ...data } = avatarImage;
    statusFromReq = status;
    imageDb = data;
  }
  const upsertUser = await db.user.update({
    where: {
      id
    },
    data: {
      ...data,
      ...(roleId
        ? {
            role: {
              connect: {
                id: roleId
              }
            }
          }
        : {}),

      ...(address
        ? {
            address: {
              upsert: {
                where: {
                  id: String(address?.id)
                },
                create: {
                  ...address,
                  id: undefined
                },
                update: {
                  ...address,
                  id: undefined
                }
              }
            }
          }
        : {}),
      avatarImage:
        statusFromReq === StatusImage.DELETED && imageDb?.id
          ? {
              delete: { id: imageDb.id }
            }
          : statusFromReq === StatusImage.NEW && imageDb
            ? {
                upsert: {
                  where: { id: imageDb.id },
                  update: {
                    ...imageDb,
                    url: imageDb?.url || '',
                    altText: imageDb?.altText || 'Ảnh đại diện của ' + (data?.name || ''),
                    type: imageDb?.type || ImageType.THUMBNAIL
                  },
                  create: {
                    ...imageDb,
                    url: imageDb?.url || '',
                    altText: imageDb?.altText || 'Ảnh đại diện của ' + (data?.name || ''),
                    type: imageDb?.type || ImageType.THUMBNAIL
                  }
                }
              }
            : undefined
    }
  });

  return {
    metaData: {
      before: existed ?? {},
      after: upsertUser ?? {}
    }
  };
};

export const updateUserCustomService = async (
  db: PrismaClient,
  input: { where: Prisma.UserWhereUniqueInput; data: Prisma.UserUpdateInput }
) => {
  const { where, data } = input;
  const user = await db.user.update({
    where,
    data
  });
  return user;
};

export const uploadImageUserService = async (
  db: PrismaClient,
  data: {
    email: string;
    imgUrl: string;
    meta?: {
      publicId?: string;
      entityType?: EntityType;
      altText?: string;
      type?: ImageType;
    };
  }
) => {
  const { email, imgUrl, meta } = data;

  const type = meta?.type ?? ImageType.THUMBNAIL;
  const altText = `Ảnh ${meta?.altText ?? `người dùng ${email}`}`;

  const imageData = {
    url: imgUrl,
    altText,
    type,
    publicId: meta?.publicId ?? null
  };

  return db.user.update({
    where: {
      email
    },
    data: {
      avatarImage: {
        create: imageData
      }
    }
  });
};

export const resetPasswordService = async (
  db: PrismaClient,
  input: {
    email: string;
    password: string;
    token: string;
  }
) => {
  const token = await db.token.findUnique({
    where: {
      email: input.email,
      tokenHash: input.token
    },
    include: {
      user: true
    }
  });
  if (!token) {
    throw new TRPCError({
      code: 'TIMEOUT',
      message: 'Mã OTP không hợp lệ.'
    });
  }

  const isTokenValid = dayjs(token.expires).isAfter(dayjs());

  if (!isTokenValid) {
    throw new TRPCError({
      code: 'TIMEOUT',
      message: 'Mã OTP đã hết hạn.'
    });
  }

  const isSameAsCurrent = await compare(input.password, token.user.password);
  if (isSameAsCurrent) {
    throw new TRPCError({
      code: 'UNAUTHORIZED',
      message: 'Gần đây bạn đã sử dụng mật khẩu này. Vui lòng sử dụng mật khẩu khác.'
    });
  }

  const hashedPassword = await hashPassword(input.password);

  await db.user.update({
    where: { id: token.user.id },
    data: {
      password: hashedPassword,
      tokens: {
        delete: {
          id: token.id
        }
      }
    }
  });
  const { password, ...rest } = token.user;
  return rest;
};

export const verifyOtpService = async (db: PrismaClient, input: { email: string; otp?: string; token?: string }) => {
  const { email, otp, token } = input;
  const now = dayjs().toDate();
  const otpHash = otp && !token ? hashOTP(otp) : token;
  const resp = await db.token.findUnique({
    where: {
      email,
      tokenHash: otpHash,
      expires: {
        gt: now
      }
    },
    include: {
      user: true
    }
  });

  if (!resp) {
    throw new TRPCError({
      code: 'TIMEOUT',
      message: 'OTP không hợp lệ hoặc đã hết hạn.'
    });
  }
  const { password, ...rest } = resp.user;
  return {
    ...resp,
    user: { ...rest }
  };
};

export const getOverviewUserService = async (db: PrismaClient, input: { key: string }) => {
  const { key } = input;
  const [user, overview, orders] = await Promise.all([
    getUserByIdOrEmail(db, { key, view: 'safe' }),
    db.order.aggregate({
      where: { userId: key },
      _count: { id: true },
      _sum: { finalAmount: true },
      _max: { finalAmount: true },
      _avg: { finalAmount: true }
    }),
    db.order.findMany({
      where: { userId: key },
      select: {
        id: true,
        status: true,
        finalAmount: true,
        createdAt: true,
        _count: {
          select: {
            orderItems: true,
            voucherUsages: true
          }
        }
      }
    })
  ]);
  return {
    user: user as UserSafe,
    orders,
    overview: {
      spent: toNumber(overview._sum.finalAmount),
      quantity: overview._count.id,
      max: toNumber(overview._max.finalAmount),
      avg: toNumber(overview._avg.finalAmount)
    }
  };
};

//

const resolveUserLevelByPoints = (points: number): UserLevel => {
  const safePoints = Math.max(0, points);
  if (safePoints >= INFO_LEVEL_USER.DIAMOND.minPoint) return UserLevel.DIAMOND;
  if (safePoints >= INFO_LEVEL_USER.PLATINUM.minPoint) return UserLevel.PLATINUM;
  if (safePoints >= INFO_LEVEL_USER.GOLD.minPoint) return UserLevel.GOLD;
  if (safePoints >= INFO_LEVEL_USER.SILVER.minPoint) return UserLevel.SILVER;
  return UserLevel.BRONZE;
};

// ============================================================================
// 1. Public Account Lifecycle Services
// ============================================================================

export const checkEmailAvailabilityService = async (db: PrismaClient, email: string) => {
  const existing = await db.user.findUnique({
    where: { email: email.trim().toLowerCase() },
    select: { id: true }
  });
  return { available: !existing };
};

export const registerAccountService = async (db: PrismaClient, input: RegisterAccountInput) => {
  const normalizedEmail = input.email.trim().toLowerCase();

  const [existing, defaultRole] = await Promise.all([
    db.user.findUnique({ where: { email: normalizedEmail }, select: { id: true } }),
    db.role.findFirst({ where: { default: true }, select: { id: true } })
  ]);

  if (existing) {
    throw new TRPCError({
      code: 'CONFLICT',
      message: 'Email đã tồn tại trong hệ thống.'
    });
  }

  const hashedPassword = await hashPassword(input.password);

  const createdUser = await db.user.create({
    data: {
      name: input.name,
      email: normalizedEmail,
      password: hashedPassword,
      phone: input.phone ?? null,
      gender: input.gender,
      dateOfBirth: input.dateOfBirth ?? null,
      isActive: true,
      isVerified: false,
      pointUser: 0,
      level: UserLevel.BRONZE,
      roleId: defaultRole?.id ?? null,
      ...(input.address
        ? {
            address: {
              create: {
                ...input.address,
                type: AddressType.USER
              }
            }
          }
        : {})
    },
    select: USER_SAFE_SELECT
  });

  return {
    user: createdUser,
    metaData: {
      before: {},
      after: createdUser
    }
  };
};

export const requestOtpStandardService = async (db: PrismaClient, input: RequestOtpInput) => {
  const normalizedEmail = input.email.trim().toLowerCase();
  const user = await db.user.findUnique({
    where: { email: normalizedEmail },
    select: {
      id: true,
      name: true,
      email: true,
      isLocked: true,
      lockedUntil: true,
      deletedAt: true
    }
  });

  if (!user || user.deletedAt) {
    throw new TRPCError({
      code: 'NOT_FOUND',
      message: 'Email không tồn tại trong hệ thống.'
    });
  }

  const now = dayjs();
  if (user.isLocked && user.lockedUntil && now.isBefore(dayjs(user.lockedUntil))) {
    const remainingMinutes = Math.max(1, Math.ceil(dayjs(user.lockedUntil).diff(now, 'second') / 60));
    throw new TRPCError({
      code: 'TOO_MANY_REQUESTS',
      message: `Tài khoản đang tạm khóa. Vui lòng thử lại sau ${remainingMinutes} phút.`
    });
  }

  const { otp, otpExpired, otpHash } = createOTP(input.expiresInMinutes);

  await db.token.upsert({
    where: {
      email_type: {
        email: normalizedEmail,
        type: input.type
      }
    },
    create: {
      email: normalizedEmail,
      type: input.type,
      tokenHash: otpHash,
      expires: otpExpired,
      isRevoked: false
    },
    update: {
      tokenHash: otpHash,
      expires: otpExpired,
      isRevoked: false
    }
  });

  const subject = input.type === TokenType.EMAIL_VERIFICATION ? 'Mã OTP xác thực tài khoản' : 'Mã OTP đặt lại mật khẩu';
  const emailContent = getOtpEmail(otp, user, input.expiresInMinutes);
  await sendEmail(normalizedEmail, subject, emailContent);

  return {
    sent: true,
    otp,
    expiresAt: otpExpired
  };
};

export const verifyOtpFromEmailService = async (db: PrismaClient, input: VerifyEmailOtpInput) => {
  const normalizedEmail = input.email.trim().toLowerCase();
  const otpHash = hashOTP(input.otp);
  console.log('inputttttt', otpHash);

  const token = await db.token.findUnique({
    where: {
      email_type: {
        email: normalizedEmail,
        type: input.type
      }
    }
  });

  if (!token || token.isRevoked || token.tokenHash !== otpHash) {
    throw new TRPCError({
      code: 'BAD_REQUEST',
      message: 'Mã OTP không hợp lệ.'
    });
  }

  if (dayjs().isAfter(dayjs(token.expires))) {
    throw new TRPCError({
      code: 'TIMEOUT',
      message: 'Mã OTP đã hết hạn.'
    });
  }

  return {
    otp: input.otp
  };
};

export const verifyEmailByOtpService = async (db: PrismaClient, input: VerifyEmailOtpInput) => {
  const normalizedEmail = input.email.trim().toLowerCase();
  const otpHash = hashOTP(input.otp);

  const token = await db.token.findUnique({
    where: {
      email_type: {
        email: normalizedEmail,
        type: input.type
      }
    }
  });

  if (!token || token.isRevoked || token.tokenHash !== otpHash) {
    throw new TRPCError({
      code: 'BAD_REQUEST',
      message: 'Mã OTP không hợp lệ.'
    });
  }

  if (dayjs().isAfter(dayjs(token.expires))) {
    throw new TRPCError({
      code: 'TIMEOUT',
      message: 'Mã OTP đã hết hạn.'
    });
  }

  const verifiedUser = await db.$transaction(async tx => {
    await tx.token.update({
      where: { id: token.id },
      data: { isRevoked: true }
    });

    return tx.user.update({
      where: { email: normalizedEmail },
      data: { isVerified: true },
      select: USER_SAFE_SELECT
    });
  });

  return {
    verified: true,
    user: verifiedUser
  };
};

export const resetPasswordByTokenService = async (db: PrismaClient, input: ResetPasswordByTokenInput) => {
  const normalizedEmail = input.email.trim().toLowerCase();
  const otpHash = hashOTP(input.otp);

  const token = await db.token.findUnique({
    where: {
      email_type: {
        email: normalizedEmail,
        type: TokenType.PASSWORD_RESET
      }
    }
  });

  if (!token || token.isRevoked || token.tokenHash !== otpHash) {
    throw new TRPCError({
      code: 'BAD_REQUEST',
      message: 'Mã OTP không hợp lệ hoặc đã được sử dụng.'
    });
  }

  if (dayjs().isAfter(dayjs(token.expires))) {
    throw new TRPCError({
      code: 'TIMEOUT',
      message: 'Mã OTP đã hết hạn.'
    });
  }

  const hashedPassword = await hashPassword(input.newPassword);

  await db.$transaction(async tx => {
    await tx.token.update({
      where: { id: token.id },
      data: { isRevoked: true }
    });

    await tx.user.update({
      where: { email: normalizedEmail },
      data: {
        password: hashedPassword,
        isVerified: true,
        isLocked: false,
        failedAttempts: 0,
        lockedUntil: null
      }
    });
  });

  return { success: true };
};

// ============================================================================
// 2. Self-Service (`me`) Services — Always scoped to session userId
// ============================================================================

export const getMyProfileService = async (db: PrismaClient, userId: string) => {
  const user = await db.user.findFirst({
    where: { id: userId, deletedAt: null },
    select: USER_DETAIL_SELECT
  });

  if (!user) {
    throw new TRPCError({
      code: 'NOT_FOUND',
      message: 'Không tìm thấy thông tin tài khoản.'
    });
  }

  return user;
};

export const updateMyProfileService = async (db: PrismaClient, userId: string, input: UpdateMyProfileInput) => {
  const before = await db.user.findFirst({
    where: { id: userId, deletedAt: null },
    select: USER_SAFE_SELECT
  });

  if (!before) {
    throw new TRPCError({
      code: 'NOT_FOUND',
      message: 'Không tìm thấy tài khoản.'
    });
  }

  const after = await db.user.update({
    where: { id: userId },
    data: {
      ...(input.name !== undefined ? { name: input.name } : {}),
      ...(input.phone !== undefined ? { phone: input.phone } : {}),
      ...(input.gender !== undefined ? { gender: input.gender } : {}),
      ...(input.dateOfBirth !== undefined ? { dateOfBirth: input.dateOfBirth } : {})
    },
    select: USER_SAFE_SELECT
  });

  return {
    user: after,
    metaData: { before, after }
  };
};

export const updateMyAddressService = async (db: PrismaClient, userId: string, input: UpdateMyAddressInput) => {
  const user = await db.user.findFirst({
    where: { id: userId, deletedAt: null },
    select: { id: true, address: true }
  });

  if (!user) {
    throw new TRPCError({
      code: 'NOT_FOUND',
      message: 'Không tìm thấy tài khoản.'
    });
  }

  const address = await db.address.upsert({
    where: { userId },
    create: {
      ...input,
      type: AddressType.USER,
      userId
    },
    update: {
      ...input,
      type: AddressType.USER
    }
  });

  return {
    address,
    metaData: {
      before: user.address ?? {},
      after: address
    }
  };
};

export const updateMyAvatarService = async (db: PrismaClient, userId: string, input: UpdateMyAvatarInput) => {
  const before = await db.user.findFirst({
    where: { id: userId, deletedAt: null },
    select: USER_SAFE_SELECT
  });

  if (!before) {
    throw new TRPCError({
      code: 'NOT_FOUND',
      message: 'Không tìm thấy tài khoản.'
    });
  }

  const after = await db.$transaction(async tx => {
    const existingImage =
      (input.publicId ? await tx.image.findUnique({ where: { publicId: input.publicId } }) : null) ??
      (input.fileHash ? await tx.image.findUnique({ where: { fileHash: input.fileHash } }) : null);

    const image =
      existingImage ??
      (await tx.image.create({
        data: {
          url: input.url,
          publicId: input.publicId ?? null,
          fileHash: input.fileHash ?? null,
          width: input.width ?? null,
          height: input.height ?? null,
          format: input.format ?? null,
          altText: input.altText ?? `Ảnh đại diện của ${before.name}`,
          type: input.type
        }
      }));

    return tx.user.update({
      where: { id: userId },
      data: { avatarImageId: image.id },
      select: USER_SAFE_SELECT
    });
  });

  return {
    user: after,
    metaData: { before, after }
  };
};

export const changeMyPasswordService = async (db: PrismaClient, userId: string, input: ChangeMyPasswordInput) => {
  const user = await db.user.findFirst({
    where: { id: userId, deletedAt: null },
    select: { id: true, password: true }
  });

  if (!user) {
    throw new TRPCError({
      code: 'NOT_FOUND',
      message: 'Không tìm thấy tài khoản.'
    });
  }

  const isCurrentValid = await compare(input.currentPassword, user.password);
  if (!isCurrentValid) {
    throw new TRPCError({
      code: 'BAD_REQUEST',
      message: 'Mật khẩu hiện tại không chính xác.'
    });
  }

  if (input.currentPassword === input.newPassword) {
    throw new TRPCError({
      code: 'BAD_REQUEST',
      message: 'Mật khẩu mới không được trùng với mật khẩu hiện tại.'
    });
  }

  const hashedPassword = await hashPassword(input.newPassword);
  await db.user.update({
    where: { id: userId },
    data: { password: hashedPassword }
  });

  return { success: true };
};

export const getMyStatsService = async (db: PrismaClient, userId: string) => {
  const [user, orderAggregate, favouriteCount, reviewCount, voucherCount] = await Promise.all([
    db.user.findFirst({
      where: { id: userId, deletedAt: null },
      select: { id: true, pointUser: true, level: true, createdAt: true }
    }),
    db.order.aggregate({
      where: { userId, status: 'COMPLETED' },
      _count: { id: true },
      _sum: { finalAmount: true }
    }),
    db.favouriteFood.count({ where: { userId } }),
    db.review.count({ where: { userId } }),
    db.voucherForUser.count({ where: { userId, quantityForUser: { gt: 0 } } })
  ]);

  if (!user) {
    throw new TRPCError({
      code: 'NOT_FOUND',
      message: 'Không tìm thấy tài khoản.'
    });
  }

  return {
    pointUser: user.pointUser,
    level: user.level,
    completedOrders: orderAggregate._count.id,
    totalSpent: Number(orderAggregate._sum.finalAmount ?? 0),
    favouriteCount,
    reviewCount,
    availableVouchers: voucherCount,
    memberSince: user.createdAt
  };
};

export const deactivateMyAccountService = async (db: PrismaClient, userId: string, input: DeactivateMyAccountInput) => {
  const user = await db.user.findFirst({
    where: { id: userId, deletedAt: null },
    select: { id: true, password: true, isActive: true }
  });

  if (!user) {
    throw new TRPCError({
      code: 'NOT_FOUND',
      message: 'Không tìm thấy tài khoản.'
    });
  }

  const isPasswordValid = await compare(input.password, user.password);
  if (!isPasswordValid) {
    throw new TRPCError({
      code: 'BAD_REQUEST',
      message: 'Mật khẩu xác nhận không chính xác.'
    });
  }

  const updated = await db.user.update({
    where: { id: userId },
    data: { isActive: false },
    select: USER_SAFE_SELECT
  });

  return {
    success: true,
    user: updated,
    metaData: {
      before: { id: user.id, isActive: user.isActive },
      after: { id: updated.id, isActive: updated.isActive, reason: input.reason ?? null }
    }
  };
};

export const adminCreateUserService = async (db: PrismaClient, input: AdminCreateUserInput) => {
  const normalizedEmail = input.email.trim().toLowerCase();

  const existing = await db.user.findUnique({
    where: { email: normalizedEmail },
    select: { id: true }
  });

  if (existing) {
    throw new TRPCError({
      code: 'CONFLICT',
      message: 'Email đã tồn tại trong hệ thống.'
    });
  }

  let resolvedRoleId = input.roleId ?? null;
  if (resolvedRoleId) {
    const role = await db.role.findUnique({ where: { id: resolvedRoleId }, select: { id: true } });
    if (!role) {
      throw new TRPCError({ code: 'NOT_FOUND', message: 'Vai trò được chọn không tồn tại.' });
    }
  } else {
    const defaultRole = await db.role.findFirst({ where: { default: true }, select: { id: true } });
    resolvedRoleId = defaultRole?.id ?? null;
  }

  const hashedPassword = await hashPassword(input.password);
  const resolvedLevel = input.level ?? resolveUserLevelByPoints(input.pointUser);

  const created = await db.user.create({
    data: {
      name: input.name,
      email: normalizedEmail,
      password: hashedPassword,
      phone: input.phone ?? null,
      gender: input.gender,
      dateOfBirth: input.dateOfBirth ?? null,
      roleId: resolvedRoleId,
      isActive: input.isActive,
      isVerified: input.isVerified,
      pointUser: input.pointUser,
      level: resolvedLevel,
      ...(input.address
        ? {
            address: {
              create: {
                ...input.address,
                type: AddressType.USER
              }
            }
          }
        : {})
    },
    select: USER_SAFE_SELECT
  });

  return {
    user: created,
    metaData: {
      before: {},
      after: created
    }
  };
};

export const adminUpdateUserService = async (db: PrismaClient, input: AdminUpdateUserInput) => {
  const { id, address, roleId, ...fields } = input;

  const before = await db.user.findUnique({
    where: { id },
    select: USER_SAFE_SELECT
  });

  if (!before) {
    throw new TRPCError({
      code: 'NOT_FOUND',
      message: 'Không tìm thấy người dùng.'
    });
  }

  if (roleId) {
    const role = await db.role.findUnique({ where: { id: roleId }, select: { id: true } });
    if (!role) {
      throw new TRPCError({ code: 'NOT_FOUND', message: 'Vai trò không tồn tại.' });
    }
  }

  const after = await db.user.update({
    where: { id },
    data: {
      ...fields,
      ...(roleId !== undefined ? { roleId } : {}),
      ...(address
        ? {
            address: {
              upsert: {
                create: { ...address, type: AddressType.USER },
                update: { ...address, type: AddressType.USER }
              }
            }
          }
        : {})
    },
    select: USER_SAFE_SELECT
  });

  return {
    user: after,
    metaData: { before, after }
  };
};

export const adminAssignRoleService = async (db: PrismaClient, input: AdminAssignRoleInput) => {
  const [before, role] = await Promise.all([
    db.user.findUnique({ where: { id: input.id }, select: USER_SAFE_SELECT }),
    db.role.findUnique({ where: { id: input.roleId }, select: { id: true, name: true } })
  ]);

  if (!before) {
    throw new TRPCError({ code: 'NOT_FOUND', message: 'Không tìm thấy người dùng.' });
  }
  if (!role) {
    throw new TRPCError({ code: 'NOT_FOUND', message: 'Vai trò không tồn tại.' });
  }

  const after = await db.user.update({
    where: { id: input.id },
    data: { roleId: role.id },
    select: USER_SAFE_SELECT
  });

  return {
    user: after,
    metaData: { before, after }
  };
};

export const adminToggleActiveService = async (db: PrismaClient, input: AdminToggleActiveInput) => {
  const before = await db.user.findUnique({ where: { id: input.id }, select: USER_SAFE_SELECT });
  if (!before) {
    throw new TRPCError({ code: 'NOT_FOUND', message: 'Không tìm thấy người dùng.' });
  }

  const after = await db.user.update({
    where: { id: input.id },
    data: { isActive: input.isActive },
    select: USER_SAFE_SELECT
  });

  return {
    user: after,
    metaData: { before, after }
  };
};

export const adminLockUserService = async (db: PrismaClient, input: AdminLockUserInput) => {
  const before = await db.user.findUnique({ where: { id: input.id }, select: USER_SAFE_SELECT });
  if (!before) {
    throw new TRPCError({ code: 'NOT_FOUND', message: 'Không tìm thấy người dùng.' });
  }

  const lockedUntil = dayjs().add(input.durationMinutes, 'minute').toDate();
  const after = await db.user.update({
    where: { id: input.id },
    data: { isLocked: true, lockedUntil },
    select: USER_SAFE_SELECT
  });

  return {
    user: after,
    metaData: { before, after }
  };
};

export const adminUnlockUserService = async (db: PrismaClient, id: string) => {
  const before = await db.user.findUnique({ where: { id }, select: USER_SAFE_SELECT });
  if (!before) {
    throw new TRPCError({ code: 'NOT_FOUND', message: 'Không tìm thấy người dùng.' });
  }

  const after = await db.user.update({
    where: { id },
    data: { isLocked: false, failedAttempts: 0, lockedUntil: null },
    select: USER_SAFE_SELECT
  });

  return {
    user: after,
    metaData: { before, after }
  };
};

export const adminSoftDeleteUserService = async (db: PrismaClient, id: string) => {
  const before = await db.user.findUnique({ where: { id }, select: USER_SAFE_SELECT });
  if (!before) {
    throw new TRPCError({ code: 'NOT_FOUND', message: 'Không tìm thấy người dùng.' });
  }

  const after = await db.user.update({
    where: { id },
    data: { deletedAt: new Date(), isActive: false },
    select: USER_SAFE_SELECT
  });

  return {
    user: after,
    metaData: { before, after }
  };
};

export const adminRestoreUserService = async (db: PrismaClient, id: string) => {
  const before = await db.user.findUnique({ where: { id }, select: USER_SAFE_SELECT });
  if (!before) {
    throw new TRPCError({ code: 'NOT_FOUND', message: 'Không tìm thấy người dùng.' });
  }

  const after = await db.user.update({
    where: { id },
    data: { deletedAt: null, isActive: true },
    select: USER_SAFE_SELECT
  });

  return {
    user: after,
    metaData: { before, after }
  };
};

export const adminHardDeleteUserService = async (db: PrismaClient, id: string) => {
  const before = await db.user.findUnique({ where: { id }, select: USER_SAFE_SELECT });
  if (!before) {
    throw new TRPCError({ code: 'NOT_FOUND', message: 'Không tìm thấy người dùng.' });
  }

  await db.user.delete({ where: { id } });

  return {
    deletedId: id,
    metaData: { before, after: {} }
  };
};

export const adminAdjustPointsService = async (db: PrismaClient, input: AdminAdjustPointsInput) => {
  const before = await db.user.findUnique({ where: { id: input.id }, select: USER_SAFE_SELECT });
  if (!before) {
    throw new TRPCError({ code: 'NOT_FOUND', message: 'Không tìm thấy người dùng.' });
  }

  let nextPoints = before.pointUser;
  if (input.mode === 'add') nextPoints = before.pointUser + input.points;
  else if (input.mode === 'subtract') nextPoints = Math.max(0, before.pointUser - input.points);
  else nextPoints = input.points;

  const nextLevel = resolveUserLevelByPoints(nextPoints);

  const after = await db.user.update({
    where: { id: input.id },
    data: {
      pointUser: nextPoints,
      level: nextLevel
    },
    select: USER_SAFE_SELECT
  });

  return {
    user: after,
    metaData: { before, after }
  };
};

export const adminGetUserSummaryService = async (db: PrismaClient) => {
  const [total, active, locked, unverified, deleted, byLevel] = await db.$transaction([
    db.user.count({ where: { deletedAt: null } }),
    db.user.count({ where: { deletedAt: null, isActive: true } }),
    db.user.count({ where: { deletedAt: null, isLocked: true } }),
    db.user.count({ where: { deletedAt: null, isVerified: false } }),
    db.user.count({ where: { deletedAt: { not: null } } }),
    db.user.groupBy({
      by: ['level'],
      where: { deletedAt: null },
      orderBy: { level: 'asc' },
      _count: { _all: true }
    })
  ]);

  return {
    total,
    active,
    inactive: total - active,
    locked,
    unverified,
    deleted,
    byLevel: byLevel.map(row => ({
      level: row.level,
      count: typeof row._count === 'object' && row._count ? (row._count._all ?? 0) : 0
    }))
  };
};

// ============================================================================
// 4. Dynamic Projection & Minimal / Dropdown Query Services
// ============================================================================

const buildUserWhereFilter = (input: {
  search?: string;
  roleId?: string;
  roleName?: string;
  level?: UserLevel;
  isActive?: boolean;
  isVerified?: boolean;
  isLocked?: boolean;
  includeDeleted?: boolean;
  excludeGuests?: boolean;
}): Prisma.UserWhereInput => ({
  ...(input.includeDeleted ? {} : { deletedAt: null }),
  ...(input.excludeGuests ? { email: { not: { startsWith: 'guest_' } } } : {}),
  ...(input.roleId ? { roleId: input.roleId } : {}),
  ...(input.roleName ? { role: { name: input.roleName } } : {}),
  ...(input.level ? { level: input.level } : {}),
  ...(input.isActive !== undefined ? { isActive: input.isActive } : {}),
  ...(input.isVerified !== undefined ? { isVerified: input.isVerified } : {}),
  ...(input.isLocked !== undefined ? { isLocked: input.isLocked } : {}),
  ...(input.search
    ? {
        OR: [
          { name: { contains: input.search, mode: 'insensitive' } },
          { email: { contains: input.search, mode: 'insensitive' } },
          { phone: { contains: input.search, mode: 'insensitive' } }
        ]
      }
    : {})
});

/**
 * Ultra-light cursor-paginated options for Dropdown / <Select> / Autocomplete.
 * Avoids downloading entire user table; max 50 items per request.
 */
export const getUserOptionsService = async (db: PrismaClient, input: UserOptionsInput) => {
  const { search, roleId, roleName, onlyActive, excludeGuests, limit, cursor } = input;

  const where = buildUserWhereFilter({
    search,
    roleId,
    roleName,
    isActive: onlyActive ? true : undefined,
    excludeGuests,
    includeDeleted: false
  });

  const rows = await db.user.findMany({
    where,
    select: USER_OPTION_SELECT,
    orderBy: [{ name: 'asc' }, { id: 'asc' }],
    take: limit + 1,
    ...(cursor ? { cursor: { id: cursor }, skip: 1 } : {})
  });

  let nextCursor: string | undefined;
  if (rows.length > limit) {
    const nextItem = rows.pop();
    nextCursor = nextItem?.id;
  }

  return {
    items: rows.map(u => ({
      id: u.id,
      name: u.name,
      email: u.email,
      phone: u.phone,
      avatarUrl: u.avatarImage?.url ?? null
    })),
    nextCursor
  };
};

/**
 * Public-safe single user profile (comments, reviews, author cards — zero PII).
 */
export const getPublicUserByIdService = async (db: PrismaClient, id: string) => {
  const user = await db.user.findFirst({
    where: { id, deletedAt: null, isActive: true },
    select: USER_PUBLIC_SELECT
  });

  if (!user) {
    throw new TRPCError({
      code: 'NOT_FOUND',
      message: 'Không tìm thấy người dùng.'
    });
  }

  return user;
};

/**
 * Public-safe batch user profiles by `ids[]` (zero PII).
 */
export const getPublicUsersByIdsService = async (db: PrismaClient, ids: string[]) => {
  const uniqueIds = Array.from(new Set(ids));
  return db.user.findMany({
    where: {
      id: { in: uniqueIds },
      deletedAt: null,
      isActive: true
    },
    select: USER_PUBLIC_SELECT
  });
};
