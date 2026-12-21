'use client';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  Button,
  Card,
  Divider,
  Flex,
  Grid,
  GridCol,
  Group,
  ScrollAreaAutosize,
  Stack,
  Text,
  Title
} from '@mantine/core';
import { IconArrowLeft } from '@tabler/icons-react';
import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import { FormProvider, SubmitHandler, useForm } from 'react-hook-form';
import { z } from 'zod';
import { CartItemPayment } from '~/app/(web)/thanh-toan/components/cart-item-payment';
import { DeliveryCard } from '~/app/(web)/thanh-toan/components/delivery-card';
import { PaymentForm } from '~/app/(web)/thanh-toan/components/payment-form';
import { NotifyError } from '~/lib/helpers/ui/toast';
import { caculateAmount } from '~/lib/helpers/user/calculate-level';
import { formatPriceLocaleVi } from '~/lib/utils/format';
import { toNumber } from '~/lib/utils/number';
import { baseDeliverySchema, DeliveryCheckout } from '~/shared/schema/delivery.schema';
import { OrderDetail } from '~/shared/types/trpc/order.types';
import { api } from '~/trpc/react';

const handlePayWithVnpay = async (orderId: string) => {
  const res = await fetch('/api/vnpay/create-payment-url', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      orderId,
      locale: 'vn'
    })
  });

  const data = await res.json();

  if (!res.ok) {
    throw new Error(data.message || 'Không thể tạo thanh toán');
  }

  window.location.href = data.paymentUrl;
};

export default function CheckoutClient({ order }: { order: OrderDetail }) {
  const [loading, setLoading] = useState(false);

  const mutationUpdateOrder = api.Order.upsert.useMutation({
    onSuccess: async () => {
      try {
        handlePayWithVnpay(order.id);
      } catch {
        NotifyError('Đã có lỗi không mong muốn!', 'Đã có lỗi xảy ra trong quá trình thanh toán, thử lại sau.');
      }
    },
    onError: e => {
      setLoading(false);
      NotifyError(e.message);
    }
  });

  const { finalAmount, tax, totalOriginalPrice, totalVoucherAmount, totalProductDiscount } = useMemo(() => {
    return caculateAmount({
      products: (order?.orderItems ?? []).map(c => ({
        discount: toNumber(c?.discount ?? 0),
        price: toNumber(c?.unitPrice ?? 0),
        quantity: c?.quantity ?? 1
      })),
      vouchers: (order?.voucherUsages ?? []).flatMap(item => {
        return toNumber(item?.discount) ? [toNumber(item?.discount)] : [];
      })
    });
  }, [order]);

  const formFields = useForm<DeliveryCheckout>({
    resolver: zodResolver(
      z.object({
        delivery: baseDeliverySchema.omit({ orderId: true }),
        paymentId: z.string({ required_error: 'Chọn phương thức thanh toán.' }).min(1, 'Chọn phương thức thanh toán.')
      })
    ),
    mode: 'onChange',
    defaultValues: {
      paymentId: undefined,
      delivery: {
        name: '',
        email: '',
        phone: '',
        address: undefined,
        note: ''
      }
    }
  });

  const { reset, handleSubmit } = formFields;

  useEffect(() => {
    if (order?.id && order?.delivery) {
      reset({
        paymentId: order?.payment?.id,
        delivery: {
          ...order?.delivery,
          name: order?.delivery?.name ?? undefined,
          email: order?.delivery?.email ?? undefined,
          phone: order?.delivery?.phone ?? undefined,
          note: order?.delivery?.note ?? undefined,
          address: order?.delivery?.address ?? undefined
        }
      });
    }
  }, [order]);

  const onSubmit: SubmitHandler<DeliveryCheckout> = async formData => {
    setLoading(true);
    if (order) {
      await mutationUpdateOrder.mutateAsync({
        ...order,
        userId: order?.user?.id,
        paymentId: formData.paymentId,
        delivery: formData.delivery,
        originalAmount: toNumber(order?.originalAmount),
        discountAmount: toNumber(order?.discountAmount),
        shippingAmount: toNumber(order?.shippingAmount),
        taxAmount: toNumber(order?.taxAmount),
        finalAmount: toNumber(order?.discountAmount),
        orderItems: (order?.orderItems ?? []).map(or => ({
          ...or,
          note: or?.note ?? undefined,
          productImage: or?.productImage ?? undefined,
          discount: toNumber(or.discount),
          unitPrice: toNumber(or.unitPrice),
          totalPrice: toNumber(or.totalPrice)
        }))
      });
    }
  };

  return (
    <FormProvider {...formFields}>
      <form onSubmit={handleSubmit(onSubmit)}>
        <Grid>
          <GridCol span={{ base: 12, sm: 6, md: 8, lg: 4 }} className='h-fit'>
            <DeliveryCard />
          </GridCol>

          <GridCol span={{ base: 12, sm: 6, md: 8, lg: 4 }} className='sticky top-[80px] h-fit'>
            <PaymentForm />
          </GridCol>
          <GridCol span={{ base: 12, sm: 6, md: 4, lg: 4 }} className='sticky top-[80px] h-fit'>
            <Card shadow='sm' withBorder>
              <Stack gap={'md'}>
                <Title order={2} className='font-quicksand text-xl'>
                  Đơn hàng ({order?.orderItems?.length || 0} sản phẩm)
                </Title>
                <ScrollAreaAutosize mah={220} px='0' scrollbarSize={5}>
                  <Stack gap={'md'} py={'sm'} className='overflow-x-hidden'>
                    {order?.orderItems?.map(item => (
                      <CartItemPayment
                        key={item.id + 'order-item-checkout'}
                        isPayment={true}
                        item={{
                          product: {
                            id: item?.productId,
                            name: item?.productName,
                            price: toNumber(item?.unitPrice),
                            discount: toNumber(item?.discount),
                            thumbnail: item?.productImage ?? ''
                          },
                          note: item?.note ?? undefined,
                          quantity: item.quantity
                        }}
                      />
                    ))}
                  </Stack>
                </ScrollAreaAutosize>
                <Divider />
                <Stack gap='xs'>
                  <Group justify='space-between'>
                    <Text size='md' fw={700}>
                      Tạm tính
                    </Text>
                    <Text size='md' fw={700}>
                      {formatPriceLocaleVi(totalOriginalPrice)}
                    </Text>
                  </Group>
                  <Group justify='space-between'>
                    <Text size='md' fw={700}>
                      Giảm giá sản phẩm:
                    </Text>
                    <Text size='md' fw={700}>
                      -{formatPriceLocaleVi(totalProductDiscount)}
                    </Text>
                  </Group>

                  <Group justify='space-between'>
                    <Text size='md' fw={700}>
                      Khuyến mãi:
                    </Text>
                    <Text size='md' fw={700}>
                      -{formatPriceLocaleVi(totalVoucherAmount || 0)}
                    </Text>
                  </Group>
                  <Group justify='space-between' className='mb-2'>
                    <Text size='md' fw={700}>
                      Thuế (10%):
                    </Text>
                    <Text size='md' fw={700}>
                      {formatPriceLocaleVi(tax)}
                    </Text>
                  </Group>
                  <Divider />

                  <Group justify='space-between'>
                    <Text size='md' fw={700}>
                      Tổng cộng
                    </Text>
                    <Text size='xl' fw={700} className='text-red-500'>
                      {formatPriceLocaleVi(finalAmount)}
                    </Text>
                  </Group>
                </Stack>

                <Flex gap={0} justify='space-between' wrap={'nowrap'}>
                  <Button variant='subtle' leftSection={<IconArrowLeft size={16} />} component={Link} href='/gio-hang'>
                    Giỏ hàng
                  </Button>
                  <Button size='md' type='submit' loading={loading} children={'THANH TOÁN'} />
                </Flex>
              </Stack>
            </Card>
          </GridCol>
        </Grid>
      </form>
    </FormProvider>
  );
}
