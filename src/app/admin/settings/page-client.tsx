'use client';

import { Center, Paper, Stack, Tabs, Text } from '@mantine/core';
import {
  IconActivity,
  IconBuildingStore,
  IconCreditCard,
  IconHome,
  IconLock,
  IconMail,
  IconPalette,
  IconProps
} from '@tabler/icons-react';
import { ForwardRefExoticComponent, RefAttributes, useCallback } from 'react';
import BannerManagement from '~/app/admin/settings/components/sections/banner/banner-restaurant';
import EmailSettingsManagement from '~/app/admin/settings/components/sections/email-restaurant';
import RestaurantInfoSettings from '~/app/admin/settings/components/sections/information/info-restaurant';
import PaymentSettingsManagement from '~/app/admin/settings/components/sections/payment-restaurant';
import PerformanceSettingsManagement from '~/app/admin/settings/components/sections/performance-restaurant';
import SecuritySettingsManagement from '~/app/admin/settings/components/sections/security-restaurant';
import ThemeSettingsManagement from '~/app/admin/settings/components/sections/theme-restaurant';
import { useHashTabs } from '~/components/hooks/use-hash-tabs';
import { RestaurantDetail } from '~/shared/types/trpc/restaurant.types';
import { api } from '~/trpc/react';
const TABS: Record<
  string,
  { value: string; label: string; icon: ForwardRefExoticComponent<IconProps & RefAttributes<SVGSVGElement>> }
> = {
  general: { value: 'general', label: 'Cài đặt hệ thống', icon: IconHome },
  banner: { value: 'banner', label: 'Banner', icon: IconBuildingStore },
  email: { value: 'email', label: 'Email', icon: IconMail },
  payment: { value: 'payment', label: 'Thanh toán', icon: IconCreditCard },
  security: { value: 'security', label: 'Bảo mật', icon: IconLock },
  theme: { value: 'theme', label: 'Giao diện', icon: IconPalette },
  performance: { value: 'performance', label: 'Hiệu suất', icon: IconActivity }
};
const DEFAULT_TAB = TABS?.['general']?.value || 'general';
export default function SettingPageClient() {
  const { data } = api.Restaurant.getRestaurantInfo.useQuery({ view: 'detail' });
  const { activeTab, changeTab } = useHashTabs(Object.keys(TABS), DEFAULT_TAB);

  const restaurant = data as RestaurantDetail;

  const renderTabItem = useCallback(
    (activeTab: string) => {
      switch (activeTab) {
        case 'general':
          return <RestaurantInfoSettings />;
        case 'banner':
          return <BannerManagement restaurantId={restaurant?.id || ''} />;
        case 'theme':
          return (
            <ThemeSettingsManagement
              restaurantId={restaurant?.id || ''}
              theme={restaurant?.theme as NonNullable<RestaurantDetail>['theme']}
            />
          );
        case 'email':
          return <EmailSettingsManagement />;
        case 'payment':
          return <PaymentSettingsManagement />;
        case 'security':
          return <SecuritySettingsManagement restaurant={restaurant as NonNullable<RestaurantDetail>} />;
        case 'performance':
          return <PerformanceSettingsManagement restaurant={restaurant as NonNullable<RestaurantDetail>} />;
        default:
          return <RestaurantInfoSettings />;
      }
    },
    [activeTab, restaurant]
  );

  return (
    <Stack>
      <Tabs
        value={activeTab}
        onChange={value => changeTab(value!)}
        orientation='vertical'
        variant='pills'
        styles={{
          tab: {
            border: '1px solid',
            marginRight: 6
          }
        }}
        classNames={{
          tab: `!border-[#e5e5e5] !font-bold hover:bg-mainColor/10 data-[active=true]:!border-mainColor data-[active=true]:!bg-mainColor data-[active=true]:!text-white dark:!border-dark-dimmed dark:text-dark-text`
        }}
      >
        <Paper withBorder shadow='md' p={'sm'} mr={'md'} className='sticky top-[80px] h-fit'>
          <Text size='md' fw={700} mb={'sm'}>
            Danh mục cài đặt
          </Text>
          <Tabs.List w={230}>
            <Stack gap={'md'}>
              {Object.values(TABS).map(tab => {
                const Icon = tab.icon;
                return (
                  <Tabs.Tab key={tab.value} m={0} value={tab.value} leftSection={<Icon size={16} />}>
                    {tab.label}
                  </Tabs.Tab>
                );
              })}
            </Stack>
            <Center mt={'md'}>
              <Text size='xs' c={'dimmed'}>
                © 2025 PhungFood. All rights reserved.
              </Text>
            </Center>
          </Tabs.List>
        </Paper>

        <Tabs.Panel value={activeTab} className='h-fit'>
          {renderTabItem(activeTab)}
        </Tabs.Panel>
      </Tabs>
    </Stack>
  );
}
