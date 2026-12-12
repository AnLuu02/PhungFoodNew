import { Metadata } from 'next';
import NotificationManagement from '~/app/admin/settings/notification/notification-management';
import { api, HydrateClient } from '~/trpc/server';
export const metadata: Metadata = {
  title: 'Cài đặt thông báo'
};

export default async function NotificationPage() {
  await Promise.all([
    api.Notification.list.prefetch({ isAll: true, view: 'detail' }),
    api.NotificationTemplate.list.prefetch({ isAll: true, view: 'detail' })
  ]);
  return (
    <HydrateClient>
      <NotificationManagement />
    </HydrateClient>
  );
}
