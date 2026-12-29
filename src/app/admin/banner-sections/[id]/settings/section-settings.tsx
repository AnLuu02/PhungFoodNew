'use client';

import { Paper, Stack, Text } from '@mantine/core';
import { SectionType } from '@prisma/client';

import CarouselSettings from './layouts/carousel-settings';
import GridSettings from './layouts/grid-settings';
import HeroSplitSettings from './layouts/hero-split-settings';
import MixSettings from './layouts/mix-settings';
import SingleBannerSettings from './layouts/single-banner-settings';

type Props = {
  type: SectionType;
};

const SETTINGS_COMPONENTS = {
  [SectionType.SINGLE_BANNER]: SingleBannerSettings,
  [SectionType.CAROUSEL]: CarouselSettings,
  [SectionType.GRID]: GridSettings,
  [SectionType.MIX]: MixSettings,
  [SectionType.HERO_SPLIT]: HeroSplitSettings
};

const SECTION_LABELS: Record<SectionType, string> = {
  SINGLE_BANNER: 'Single Banner',
  CAROUSEL: 'Carousel',
  GRID: 'Grid',
  MIX: 'Mixed Layout',
  HERO_SPLIT: 'Hero Split'
};

export default function SectionSettings({ type }: Props) {
  const SettingsComponent = SETTINGS_COMPONENTS[type];

  if (!SettingsComponent) return null;

  return (
    <Paper withBorder p='md' className='min-w-0'>
      <Stack gap='md'>
        <div>
          <Text fw={600} size='sm'>
            Cài đặt hiển thị
          </Text>

          <Text size='xs' c='dimmed'>
            Tùy chỉnh bố cục và cách hiển thị {SECTION_LABELS[type]}.
          </Text>
        </div>

        <SettingsComponent />
      </Stack>
    </Paper>
  );
}
