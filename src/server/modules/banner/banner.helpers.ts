import { Prisma } from '@prisma/client';
import { bannerSettingsSchema, SectionType } from '~/shared';

export function parseBannerSettings(type: SectionType, rawSettings: Prisma.JsonValue) {
  const parsed = bannerSettingsSchema.safeParse({
    type,
    settings: rawSettings ?? {}
  });

  if (parsed.success) {
    return parsed.data.settings;
  }
  return bannerSettingsSchema.parse({ type, settings: {} }).settings;
}
