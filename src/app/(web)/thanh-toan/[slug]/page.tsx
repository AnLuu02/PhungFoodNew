import { OrderStatus } from '@prisma/client';
import { Metadata } from 'next';
import { redirect } from 'next/navigation';
import CheckoutClient from '~/app/(web)/thanh-toan/components/checkout-client';
import { formatTransDate } from '~/lib/utils/format';
import { OrderDetail } from '~/shared';
import { api } from '~/trpc/server';

export const metadata: Metadata = {
  title: 'Thanh toán - Phụng Food',
  description: 'Thanh toán đơn hàng của bạn tại Phụng Food. Hoàn tất giao dịch và nhận món ăn ngon miền Tây.'
};
async function CheckoutPage({ params }: { params: { slug: string } }) {
  const orderId = params?.slug;
  const order = (await api.Order.getById({ id: orderId, view: 'detail' })) as OrderDetail;
  if (!order?.id) {
    redirect(
      `/vnpay-payment-result?statusOrder=${encodeURIComponent('ERROR')}${orderId ? `&orderId=${encodeURIComponent(orderId.trim())}` : ''}`
    );
  }

  if (order.status !== OrderStatus.UNPAID && order.status !== OrderStatus.CANCELLED) {
    const transDate = formatTransDate(order.transDate ? order.transDate.toString() : '');
    redirect(
      `/vnpay-payment-result?orderId=${encodeURIComponent(orderId.trim())}` +
        `&transDate=${encodeURIComponent(transDate.trim())}` +
        `&statusOrder=${encodeURIComponent(order.status.trim())}` +
        `&useLocal=1`
    );
  }

  return <CheckoutClient order={order} />;
}

export default CheckoutPage;
