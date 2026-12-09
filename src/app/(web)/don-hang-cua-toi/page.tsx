import { Metadata } from 'next';
import { getServerSession } from 'next-auth';
import MyOrderPageClient from '~/app/(web)/don-hang-cua-toi/page-client';
import { AuthProvider } from '~/providers/auth-provider';
import { authOptions } from '~/server/auth/options';
import { api, HydrateClient } from '~/trpc/server';
export const metadata: Metadata = {
  title: 'Đơn hàng của tôi - Phụng Food',
  description: 'Xem và quản lý các đơn hàng đã đặt tại Phụng Food.'
};
export default async function MyOrderPage() {
  const session = await getServerSession(authOptions);

  if (session?.user?.id) {
    await api.Order.list.prefetch({ onlyMine: true, isAll: true, view: 'safe' });
  }

  return (
    <HydrateClient>
      <AuthProvider session={session}>
        <MyOrderPageClient />
      </AuthProvider>
    </HydrateClient>
  );
}
