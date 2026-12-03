import z from 'zod';

export const viewPresetSchema = z.enum(['option', 'table', 'detail']).default('table');
export const viewPreset1Schema = z.enum(['option', 'safe', 'detail']).default('safe');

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
