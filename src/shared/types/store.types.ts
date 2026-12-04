import { VoucherType } from '@prisma/client';

export type ProductCart = {
  id: string;
  name: string;
  price: number;
  discount: number;
  thumbnail: string;
};

export type CartItem = {
  product: ProductCart;
  quantity: number;
  note?: string;
};

export type VoucherItem = {
  id: string;
  code: string;
  maxDiscount: number;
  minOrderPrice: number;
  type: VoucherType;
  discountValue: number;
};

export type CartItemTempo = {
  productId: string;
  quantity: number;
  note?: string;
};
