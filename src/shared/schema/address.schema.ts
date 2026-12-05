import { AddressType } from '@prisma/client';
import z from 'zod';

export const baseAddressSchema = z.object({
  id: z.string().optional(),
  type: z.nativeEnum(AddressType).default(AddressType.USER),
  provinceId: z.string().optional(),
  districtId: z.string().optional(),
  wardId: z.string().optional(),
  province: z.string().optional(),
  district: z.string().optional(),
  ward: z.string().optional(),
  detail: z.string().optional(),
  postalCode: z.string().optional().or(z.literal('')),
  fullAddress: z.string().optional()
});

export const deliveryAddressSchema = baseAddressSchema.extend({
  provinceId: z.string({ required_error: 'Tỉnh/thành phố là bắt buộc' }).min(1, 'Tỉnh/thành phố là bắt buộc'),
  districtId: z.string({ required_error: 'Quận/huyện là bắt buộc' }).min(1, 'Quận/huyện là bắt buộc'),
  wardId: z.string({ required_error: 'Phường/xã là bắt buộc' }).min(1, 'Phường/xã là bắt buộc'),
  detail: z
    .string({ required_error: 'Chi tiết địa chỉ không được để trống' })
    .min(1, 'Chi tiết địa chỉ không được để trống')
});
