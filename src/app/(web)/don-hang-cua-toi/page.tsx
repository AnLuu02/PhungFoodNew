import { Metadata } from 'next';
import { getServerSession } from 'next-auth';
import MyOrderPageClient from '~/app/(web)/don-hang-cua-toi/page-client';
import { authOptions } from '~/server/auth/options';
import { api, HydrateClient } from '~/trpc/server';
export const metadata: Metadata = {
  title: 'Đơn hàng của tôi - Phụng Food',
  description: 'Xem và quản lý các đơn hàng đã đặt tại Phụng Food.'
};
export default async function MyOrderPage() {
  const session = await getServerSession(authOptions);
  await api.Order.list.prefetch({ userId: String(session?.user?.id), isAll: true, view: 'safe' });
  return (
    <HydrateClient>
      <MyOrderPageClient session={session} />
    </HydrateClient>
  );
}
