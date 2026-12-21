import { Button, Card, Grid, GridCol, Group, Stack, Textarea, TextInput, Title } from '@mantine/core';
import { IconMail, IconPhone, IconUser } from '@tabler/icons-react';
import { Controller, useFormContext } from 'react-hook-form';
import AddressSection from '~/components/forms/address-section';
import { DeliveryCheckout } from '~/shared';

export function DeliveryCard() {
  const { control, reset } = useFormContext<DeliveryCheckout>();
  return (
    <Card shadow='sm' padding='lg' withBorder>
      <Group>
        <Title order={2} className='mb-4 font-quicksand text-xl'>
          Thông tin vận chuyển
        </Title>

        <Button
          size='xs'
          onClick={() => {
            reset({
              delivery: {
                email: 'anluu099@gmail.com',
                name: 'An Luu',
                note: 'Test don hang',
                phone: '0918064618',
                address: {
                  detail: '267/11a, đường Hoàng Văn Thụ',
                  postalCode: '97000'
                }
              }
            });
          }}
        >
          Dữ liệu mẫu
        </Button>
      </Group>
      <Stack gap='md'>
        <Grid>
          <GridCol span={12}>
            <Controller
              name={`delivery.email`}
              control={control}
              render={({ field, fieldState }) => (
                <TextInput
                  label='Email'
                  placeholder='Email'
                  type='email'
                  leftSection={<IconMail size={18} stroke={1.5} />}
                  {...field}
                  withAsterisk
                  error={fieldState.error?.message}
                />
              )}
            />
          </GridCol>
          <GridCol span={12}>
            <Controller
              name={`delivery.name`}
              control={control}
              render={({ field, fieldState }) => (
                <TextInput
                  leftSection={<IconUser size={18} stroke={1.5} />}
                  label='Họ và tên'
                  placeholder='Họ và tên'
                  {...field}
                  withAsterisk
                  error={fieldState.error?.message}
                />
              )}
            />
          </GridCol>
          <GridCol span={12}>
            <Controller
              name={`delivery.phone`}
              control={control}
              defaultValue=''
              render={({ field, fieldState }) => (
                <TextInput
                  {...field}
                  label='Số điện thoại'
                  leftSection={<IconPhone size={18} stroke={1.5} />}
                  placeholder='Số điện thoại'
                  withAsterisk
                  error={fieldState.error?.message}
                />
              )}
            />
          </GridCol>
          <GridCol span={12}>
            <AddressSection name={`delivery.address`} />
          </GridCol>
          <GridCol span={12}>
            <Controller
              name={`delivery.note`}
              control={control}
              defaultValue=''
              render={({ field }) => (
                <Textarea resize='block' label='Ghi chú' placeholder='Ghi chú (tùy chọn)' {...field} />
              )}
            />
          </GridCol>
        </Grid>
      </Stack>
    </Card>
  );
}
