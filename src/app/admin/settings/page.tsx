import { Metadata } from 'next';
import SettingPageClient from '~/app/admin/settings/page-client';
import { api, HydrateClient } from '~/trpc/server';

export const dynamic = 'force-static';

export const metadata: Metadata = {
  title: 'Quản lý cài đặt '
};
export default async function SettingPage() {
  await api.Restaurant.getRestaurantInfo.prefetch({ view: 'detail' });
  return (
    <HydrateClient>
      <SettingPageClient />
    </HydrateClient>
  );
}
