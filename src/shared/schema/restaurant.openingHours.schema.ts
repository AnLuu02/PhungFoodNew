import z from 'zod';

export const baseOpeningHourSchema = z
  .object({
    id: z.string(),
    dayOfWeek: z.number().int(),
    openTime: z.number().int(),
    viNameDay: z.string(),
    closeTime: z.number().int(),
    isClosed: z.boolean(),
    restaurantId: z.string().optional()
  })
  .superRefine((data, ctx) => {
    if (!data.isClosed && data.closeTime <= data.openTime) {
      ctx.addIssue({
        code: 'custom',
        path: ['closeTime'],
        message: 'Giờ đóng cửa phải sau giờ mở cửa'
      });
    }
  });

export type OpeningHour = z.infer<typeof baseOpeningHourSchema>;
