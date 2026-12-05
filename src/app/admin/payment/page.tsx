import { Box, Divider, Flex, Group, Stack, Text, Title } from '@mantine/core';
import { Metadata } from 'next';
import { CreatePaymentButton } from '~/app/admin/payment/components/button';
import TablePayment from '~/app/admin/payment/components/tables/table-payment';
import { SearchInput } from '~/components/search/search-input';
import { api, HydrateClient } from '~/trpc/server';

export const metadata: Metadata = {
  title: 'Quản lý thanh toán '
};

export default async function PaymentManagementPage({
  searchParams
}: {
  searchParams?: {
    s?: string;
    page?: string;
    limit?: string;
  };
}) {
  const search = searchParams?.s;
  const page = searchParams?.page || '1';
  const limit = searchParams?.limit ?? '5';

  await Promise.allSettled([
    api.Payment.list.prefetch({ isAll: true, view: 'option', sort: [] }),
    api.Payment.list.prefetch({ page: +page, limit: +limit, search, sort: [], view: 'detail' })
  ]);

  return (
    <HydrateClient>
      <Divider my={'md'} />
      <Stack gap={'lg'} pb={'xl'} mb={'xl'}>
        <Flex align={'center'} justify={'space-between'}>
          <Box>
            <Title mb={4} className='font-quicksand' order={2}>
              Quản lý thanh toán
            </Title>
            <Text size='sm' c={'dimmed'}>
              Quản lí việc thanh toán trong hệ thống PhungFood
            </Text>
          </Box>
          <Group>
            <SearchInput />
            <CreatePaymentButton />
          </Group>
        </Flex>

        <TablePayment />
      </Stack>
    </HydrateClient>
  );
}
