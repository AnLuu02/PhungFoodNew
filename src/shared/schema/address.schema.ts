import { AddressType } from '@prisma/client';
import z from 'zod';

export const baseAddressSchema = z.object({
  id: z.string().trim().min(1, 'ID địa chỉ không được để trống').optional(),

  type: z
    .nativeEnum(AddressType, {
      errorMap: () => ({ message: 'Loại địa chỉ không hợp lệ' })
    })
    .default(AddressType.USER),

  provinceId: z.string({ required_error: 'Vui lòng chọn Tỉnh/Thành phố' }).trim(),
  districtId: z.string({ required_error: 'Vui lòng chọn Quận/Huyện' }).trim(),
  wardId: z.string({ required_error: 'Vui lòng chọn Phường/Xã' }).trim(),

  province: z.string({ required_error: 'Tên Tỉnh/Thành phố không được để trống' }).trim(),
  district: z.string({ required_error: 'Tên Quận/Huyện không được để trống' }).trim(),
  ward: z.string({ required_error: 'Tên Phường/Xã không được để trống' }).trim(),

  detail: z
    .string({ required_error: 'Vui lòng nhập địa chỉ cụ thể (số nhà, tên đường...)' })
    .trim()
    .min(1, 'Vui lòng nhập địa chỉ cụ thể (số nhà, tên đường...)')
    .min(5, 'Địa chỉ cụ thể phải có ít nhất 5 ký tự')
    .max(255, 'Địa chỉ cụ thể không được vượt quá 255 ký tự'),

  postalCode: z
    .string()
    .trim()
    .regex(/^\d{5,6}$/, 'Mã bưu chính phải gồm 5 hoặc 6 chữ số')
    .or(z.literal('')),

  fullAddress: z
    .string({ required_error: 'Địa chỉ đầy đủ không được để trống' })
    .trim()
    .min(1, 'Địa chỉ đầy đủ không được để trống')
    .max(500, 'Địa chỉ đầy đủ không được vượt quá 500 ký tự')
});

export const deliveryAddressSchema = baseAddressSchema;

export const userAddressSchema = baseAddressSchema;

export type DeliveryAddress = z.infer<typeof deliveryAddressSchema>;
export type UserAddress = z.infer<typeof userAddressSchema>;
