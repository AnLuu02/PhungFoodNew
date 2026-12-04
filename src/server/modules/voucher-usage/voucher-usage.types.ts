export type ReserveVoucherInput = {
  userId: string;
  orderId: string;
  vouchers: {
    voucherId: string;
    discountAmount: number;
  }[];
};
