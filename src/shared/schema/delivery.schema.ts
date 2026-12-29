import z from 'zod';
import { baseAddressSchema } from './address.schema';
import { emailSchema, phoneSchema } from './common.schema';

export const baseDeliverySchema = z.object({
  id: z.string().optional(),
  name: z.string({ required_error: 'Tên người nhận là bắt buộc' }).min(1, 'Tên người nhận là bắt buộc'),
  email: emailSchema,
  phone: phoneSchema,
  address: baseAddressSchema,
  note: z.string().optional(),
  orderId: z.string()
});

export type DeliveryInput = z.infer<typeof baseDeliverySchema>;
export type DeliveryCheckout = {
  delivery: Omit<DeliveryInput, 'orderId'>;
  paymentId: string;
};
