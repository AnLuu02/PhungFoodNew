import z from 'zod';

export const moneySchema = z
  .number({ required_error: 'Giá trị phải không âm.' })
  .min(0, 'Giá trị phải không âm.')
  .default(0);

export const viewPresetSchema = z.enum(['option', 'safe', 'detail']);

export const strongPasswordSchema = z
  .string({ required_error: 'Mật khẩu không được để trống.' })
  .min(6, { message: 'Mật khẩu phải có tối thiểu 6 ký tự.' })
  .regex(/(?=.*[A-Z])(?=.*[a-z])(?=.*\d)(?=.*[^A-Za-z0-9])/, {
    message: 'Mật khẩu phải bao gồm chữ hoa, chữ thường, số và ký tự đặc biệt.'
  });

export const phoneSchema = z
  .string()
  .trim()
  .regex(/^\d{10}$/, 'Số điện thoại phải gồm đúng 10 chữ số.');

export const emailSchema = z
  .string({ required_error: 'Email là bắt buộc' })
  .trim()
  .min(1, 'Email là bắt buộc')
  .email('Email không hợp lệ')
  .toLowerCase();

export const listInputSchema = z.object({
  page: z.number().int().min(1).default(1),
  limit: z.number().int().min(1).max(100).default(10),
  search: z.string().trim().optional(),
  isAll: z.boolean().default(false).optional(),
  sort: z
    .array(
      z.object({
        by: z.enum(['createdAt', 'updatedAt', 'name']),
        order: z.enum(['asc', 'desc'])
      })
    )
    .default([])
});

export type ListInput = z.infer<typeof listInputSchema>;
