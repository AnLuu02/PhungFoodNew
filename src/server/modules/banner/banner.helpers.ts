import { Prisma } from '@prisma/client';
import { BannerSectionType, bannerSettingsSchema } from '~/shared';

export function parseBannerSettings(type: BannerSectionType, rawSettings: Prisma.JsonValue) {
  const parsed = bannerSettingsSchema.safeParse({
    type,
    settings: rawSettings ?? {}
  });

  if (parsed.success) {
    return parsed.data.settings;
  }
  return bannerSettingsSchema.parse({ type, settings: {} }).settings;
}
