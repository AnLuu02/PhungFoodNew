import { OrderStatus } from '../enums';

export type SendMailOrderPayload = {
  buyerName: string;
  buyerEmail: string;
  recipientAddress: string;
  paymentDate: Date | string;
  paymentMethod: string;
  orderId: string;
  finalAmount: number;
  updatedAt: Date;
  orderStatus: OrderStatus;
  orderTrackingUrl: string;
};
