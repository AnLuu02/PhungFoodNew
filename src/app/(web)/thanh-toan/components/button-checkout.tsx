import { Button, ButtonProps } from '@mantine/core';
import { OrderStatus } from '@prisma/client';
import { useSession } from 'next-auth/react';
import { useState } from 'react';
import { useVoucherItems } from '~/components/hooks/use-cart';
import { generateGuestCredentials } from '~/lib/helpers/auth/generate-guest-credentials';
import { NotifyError } from '~/lib/helpers/ui/toast';
import { RedirectOverlayProps } from '~/shared';
import { OrderItemInput } from '~/shared/schema/order.schema';
import { useModalStore } from '~/stores/modal.store';
import { api } from '~/trpc/react';

export const ButtonCheckout = ({
  stylesButtonCheckout,
  data,
  finalAmount,
  originalAmount,
  taxAmount,
  discountAmount,
  onClick
}: {
  stylesButtonCheckout: ButtonProps;
  data: OrderItemInput[];
  finalAmount: number;
  taxAmount: number;
  originalAmount: number;
  discountAmount: number;
  onClick?: () => void;
}) => {
  const appliedVouchers = useVoucherItems();
  const { data: user } = useSession();
  const [loading, setLoading] = useState(false);

  const openRedirectOverplay = useModalStore(s => s.open);

  const mutationOrder = api.Order.upsert.useMutation({
    onSuccess: resp => {
      const pathname = `/thanh-toan/${resp?.metaData?.after?.id}`;
      openRedirectOverplay<RedirectOverlayProps>('redirect-overplay', {
        label: 'Đang tạo đơn hàng. Đợi trong giây lát...',
        isSuccess: true,
        redirectUrl: pathname,
        destinationLabel: 'trang đích',
        countdownSeconds: 10
      });
      onClick?.();
      window.location.href = pathname;
    },
    onError: e => {
      setLoading(false);
      NotifyError(e.message);
    }
  });
  const orderItems = data ?? [];
  const guestCreateMutation = api.User.public.create.useMutation({
    onError: e => {
      NotifyError(e.message);
    }
  });
  const handleCreateOrder = async () => {
    let userId = user?.user?.id;
    setLoading(true);
    if (!userId) {
      const { email, phone, password } = generateGuestCredentials();
      const responseGuest = await guestCreateMutation.mutateAsync({
        email,
        name: 'Khách hàng - ' + email,
        password,
        avatarImage: undefined,
        phone
      });
      userId = responseGuest.id;
    }
    try {
      if (orderItems?.length > 0) {
        const vouchers = appliedVouchers.map(({ id, type, discountValue, maxDiscount }) => {
          if (type === 'FIXED') {
            return {
              voucherId: id ?? '',
              discountAmount: discountValue
            };
          }
          let amount = (originalAmount * discountValue) / 100;
          return {
            voucherId: id ?? '',
            discountAmount: amount <= maxDiscount ? amount : maxDiscount
          };
        });
        await mutationOrder.mutateAsync({
          id: undefined,
          finalAmount,
          originalAmount,
          taxAmount,
          discountAmount,
          status: OrderStatus.UNPAID,
          userId: userId || '',
          orderItems: orderItems.map(item => ({
            productId: item.productId,
            quantity: item.quantity,
            note: item.note,
            productName: item.productName,
            discount: Number(item.discount) || 0,
            productImage: item?.productImage,
            totalPrice: Number(item.totalPrice) || 0,
            unitPrice: Number(item.unitPrice) || 0
          })),
          vouchers
        });
      } else {
        NotifyError('Đơn hàng không tồn tại.', 'Đơn hàng không hợp lệ.');
      }
    } catch (e) {
      NotifyError('Đã xảy ra ngoại lệ. Hãy kiểm tra lại.');
    }
  };

  return (
    <Button
      loading={loading}
      disabled={loading || orderItems?.length === 0}
      {...stylesButtonCheckout}
      onClick={() => {
        handleCreateOrder();
      }}
    />
  );
};
