import { AddressType } from '@prisma/client';
import z from 'zod';

export const baseAddressSchema = z.object({
  id: z.string().trim().min(1, 'ID địa chỉ không được để trống').optional(),

  type: z
    .nativeEnum(AddressType, {
      errorMap: () => ({ message: 'Loại địa chỉ không hợp lệ' })
    })
    .default(AddressType.USER),

  provinceId: z.string().trim().min(1, 'Vui lòng chọn Tỉnh/Thành phố'),
  districtId: z.string().trim().min(1, 'Vui lòng chọn Quận/Huyện'),
  wardId: z.string().trim().min(1, 'Vui lòng chọn Phường/Xã'),

  province: z.string().trim().min(1, 'Tên Tỉnh/Thành phố không được để trống'),
  district: z.string().trim().min(1, 'Tên Quận/Huyện không được để trống'),
  ward: z.string().trim().min(1, 'Tên Phường/Xã không được để trống'),

  detail: z
    .string()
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
    .string()
    .trim()
    .min(1, 'Địa chỉ đầy đủ không được để trống')
    .max(500, 'Địa chỉ đầy đủ không được vượt quá 500 ký tự')
});

export const deliveryAddressSchema = baseAddressSchema;

export const userAddressSchema = baseAddressSchema;

export type DeliveryAddress = z.infer<typeof deliveryAddressSchema>;
export type UserAddress = z.infer<typeof userAddressSchema>;
