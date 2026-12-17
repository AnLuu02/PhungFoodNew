import { Grid, GridCol, Group, Paper, Spoiler, Stack, Text, ThemeIcon, Title } from '@mantine/core';
import { IconGift } from '@tabler/icons-react';
import VoucherTemplate from '~/components/templates/voucher-template';
import { VoucherSafe } from '~/shared';
import { api } from '~/trpc/server';

export default async function DiscountCodes() {
  const data = await api.Voucher.list({ isAll: true, applyAll: true, view: 'safe' });
  const voucher = (data?.items ?? []) as VoucherSafe[];
  if (!voucher) return null;

  return (
    <Paper p='md' className='bg-green-50 dark:bg-dark-background' mih={265}>
      <Group align='center' mb={'xs'}>
        <ThemeIcon
          size='xl'
          classNames={{
            root: 'bg-subColor text-white'
          }}
        >
          <IconGift />
        </ThemeIcon>
        <Stack gap={1}>
          <Title order={3} className='font-quicksand'>
            Danh sách voucher
          </Title>
          <Text size='xs' c={'dimmed'}>
            Có {voucher.length || 0} voucher
          </Text>
        </Stack>
      </Group>
      <Spoiler
        maxHeight={150}
        showLabel={'Xem tất cả'}
        hideLabel={'Thu gọn'}
        classNames={{
          control: 'text-sm font-bold text-mainColor'
        }}
      >
        <Grid mt='md'>
          {voucher.length > 0 &&
            voucher.map(promo => (
              <GridCol span={{ base: 12, sm: 6, md: 6 }} key={promo.id}>
                <VoucherTemplate key={promo.id + 'voucher-template'} voucher={promo} products={[]} />
              </GridCol>
            ))}
        </Grid>
      </Spoiler>
    </Paper>
  );
}
