import { Box } from '@mantine/core';
import { Metadata } from 'next';

import { DashboardContent } from '~/app/(web)/thong-tin/components/dashboard-content';
import { OverviewUser } from '~/app/(web)/thong-tin/components/overview-user';
import { AuthProvider } from '~/providers/auth-provider';
import { getServerAuthSession } from '~/server/auth';

export const metadata: Metadata = {
  title: 'Thông tin cá nhân - Phụng Food',
  description: 'Xem và cập nhật thông tin cá nhân, đơn hàng và voucher của bạn tại Phụng Food.'
};

export default async function CustomerProfile() {
  const session = await getServerAuthSession();

  return (
    <AuthProvider session={session}>
      <Box py={{ base: 0, md: 'xs' }}>
        <OverviewUser />
        <DashboardContent />
      </Box>
    </AuthProvider>
  );
}
