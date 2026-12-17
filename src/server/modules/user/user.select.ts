import type { Prisma } from '@prisma/client';

export const USER_PUBLIC_SELECT = {
  id: true,
  name: true,
  email: true,
  level: true,
  avatarImage: {
    select: {
      id: true,
      url: true,
      altText: true,
      type: true,
      publicId: true
    }
  }
} satisfies Prisma.UserSelect;

export const USER_OPTION_SELECT = {
  id: true,
  name: true,
  email: true,
  phone: true,
  avatarImage: {
    select: {
      url: true
    }
  },
  role: {
    select: {
      name: true
    }
  }
} satisfies Prisma.UserSelect;

export const USER_SAFE_SELECT = {
  id: true,
  name: true,
  email: true,
  phone: true,
  dateOfBirth: true,
  gender: true,
  isActive: true,
  isVerified: true,
  isLocked: true,
  lockedUntil: true,
  failedAttempts: true,
  pointUser: true,
  level: true,
  roleId: true,
  createdAt: true,
  updatedAt: true,
  deletedAt: true,
  avatarImage: {
    select: {
      id: true,
      url: true,
      publicId: true,
      altText: true,
      type: true
    }
  },
  role: {
    select: {
      id: true,
      name: true,
      viName: true
    }
  },
  address: {
    select: {
      id: true,
      type: true,
      provinceId: true,
      districtId: true,
      wardId: true,
      province: true,
      district: true,
      ward: true,
      detail: true,
      postalCode: true,
      fullAddress: true
    }
  },
  _count: {
    select: {
      orders: true,
      review: true,
      favouriteFoods: true,
      voucherUsages: true
    }
  }
} satisfies Prisma.UserSelect;

export const USER_DETAIL_SELECT = {
  ...USER_SAFE_SELECT,
  role: {
    select: {
      id: true,
      name: true,
      viName: true,
      permissions: {
        select: {
          id: true,
          name: true,
          viName: true,
          description: true
        }
      }
    }
  },
  userPermissions: {
    select: {
      granted: true,
      permission: {
        select: {
          id: true,
          name: true,
          viName: true,
          description: true
        }
      }
    }
  }
} satisfies Prisma.UserSelect;

export const USER_AUTH_SELECT = {
  ...USER_OPTION_SELECT,
  password: true,
  isActive: true,
  isLocked: true,
  isVerified: true,
  lockedUntil: true,
  failedAttempts: true,
  createdAt: true,
  updatedAt: true,
  role: {
    select: {
      id: true,
      name: true,
      viName: true,
      permissions: {
        select: {
          id: true,
          name: true,
          viName: true,
          description: true
        }
      }
    }
  },
  userPermissions: {
    select: {
      granted: true,
      permission: {
        select: {
          id: true,
          name: true,
          viName: true,
          description: true
        }
      }
    }
  }
} satisfies Prisma.UserSelect;
