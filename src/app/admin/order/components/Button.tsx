'use client';

import { ActionIcon, Button, Group, Modal, Text, Title, Tooltip } from '@mantine/core';
import { OrderStatus } from '@prisma/client';
import { IconCopy, IconEdit, IconPlus, IconPrinter, IconTrash } from '@tabler/icons-react';
import { useState } from 'react';
import OrderUpsert from '~/app/admin/order/components/forms/order-upsert';
import { UpsertNotificationModal } from '~/app/admin/settings/notification/components/modals/upsert-notification';
import InvoiceToPrint from '~/components/domain/invoice-to-print';
import dayjs from '~/lib/config/dayjs';
import { regexCheckGuest } from '~/lib/helpers/auth/generate-guest-credentials';
import { onHandleModalAction } from '~/lib/helpers/ui/button-action';
import { NotifyError, NotifySuccess } from '~/lib/helpers/ui/toast';
import { formatTransDate } from '~/lib/utils/format';
import { NotificationDetail, OrderDetail } from '~/shared';
import { SendMailOrderPayload } from '~/shared/types/mail.types';
import { api } from '~/trpc/react';
export function CreateOrderButton() {
  const [opened, setOpened] = useState(false);
  return (
    <>
      <Button leftSection={<IconPlus size={16} />} onClick={() => setOpened(true)}>
        Tạo mới
      </Button>
      <Modal
        closeOnClickOutside={false}
        zIndex={150}
        size={'100%'}
        opened={opened}
        onClose={() => setOpened(false)}
        title={
          <Title order={2} className='font-quicksand'>
            Tạo hóa đơn
          </Title>
        }
      >
        <OrderUpsert setOpened={setOpened} />
      </Modal>
    </>
  );
}

export function SendOrderButton({ order }: { order: Omit<SendMailOrderPayload, 'orderTrackingUrl'> }) {
  const [loading, setLoading] = useState(false);
  const sendOrderToUser = async () => {
    if (loading) return;

    if (!order.buyerEmail) {
      NotifyError('Đơn hàng chưa có email người nhận.');
      return;
    }

    setLoading(true);
    try {
      const transDate = formatTransDate(order.paymentDate ? order.paymentDate.toString() : '');
      const baseUrl =
        process.env.NEXT_PUBLIC_BASE_URL || process.env.NEXT_PUBLIC_BASE_URL_DEPLOY || window.location.origin;

      const params = new URLSearchParams({
        orderId: (order.orderId ?? '').trim(),
        transDate: (transDate ?? '').trim(),
        statusOrder: (order.orderStatus ?? '').trim(),
        useLocal: '1'
      });

      const res = await fetch('/api/send-invoice', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          to: order.buyerEmail,
          subject: 'Hóa đơn mua hàng',
          data: {
            ...order,
            orderTrackingUrl: `${baseUrl}/vnpay-payment-result?${params.toString()}`
          } satisfies SendMailOrderPayload
        })
      });

      const result = await res.json().catch(() => null);

      if (res.ok && result?.success) {
        NotifySuccess('Thao tác thành công!', 'Gửi hóa đơn thành công!');
      } else {
        NotifyError('Đã có lỗi không mong muốn!', result?.error ?? `HTTP ${res.status}`);
      }
    } catch (e) {
      const errorMessage = e instanceof Error ? e.message : String(e);
      NotifyError('Đã có lỗi xảy ra trong quá trình xử lý dữ liệu.', errorMessage);
    } finally {
      setLoading(false);
    }
  };
  return (
    <>
      <Button
        leftSection={<IconPrinter size={16} />}
        className={`!border-gray-300 !font-bold text-black duration-200 hover:bg-mainColor/10 hover:text-black/90 dark:!border-dark-dimmed dark:text-dark-text`}
        variant='subtle'
        loading={loading}
        onClick={sendOrderToUser}
      >
        Gửi hóa đơn
      </Button>
    </>
  );
}

export function UpdateOrderButton({ order }: { order: OrderDetail }) {
  const [opened, setOpened] = useState(false);
  return (
    <>
      <Tooltip label='Cập nhật đơn hàng'>
        <ActionIcon variant='subtle' color='blue' onClick={() => setOpened(true)}>
          <IconEdit size={24} />
        </ActionIcon>
      </Tooltip>
      <Modal
        closeOnClickOutside={false}
        zIndex={150}
        size={'100%'}
        opened={opened}
        onClose={() => setOpened(false)}
        title={
          <Group gap={'xs'}>
            <Title order={2} className='font-quicksand'>
              Cập nhật đơn hàng
            </Title>

            <InvoiceToPrint orderId={order.id} />
          </Group>
        }
      >
        <OrderUpsert order={order} setOpened={setOpened} />
      </Modal>
    </>
  );
}

export function DeleteOrderButton({ id }: { id: string }) {
  const utils = api.useUtils();
  const mutationDelete = api.Order.delete.useMutation({
    onSuccess: () => {
      utils.Order.list.invalidate();
    }
  });
  return (
    <>
      <Tooltip label='Xóa hóa đơn'>
        <ActionIcon
          variant='subtle'
          color='red'
          onClick={() => {
            id &&
              onHandleModalAction({
                type: 'delete',
                customProps: {
                  onConfirm: async () => {
                    await mutationDelete.mutateAsync({
                      id
                    });
                  }
                }
              });
          }}
        >
          <IconTrash size={24} />
        </ActionIcon>
      </Tooltip>
    </>
  );
}

function getRandomDate() {
  const start = dayjs('2025-01-01').startOf('day');
  const end = dayjs();

  const randomTimestamp = start.valueOf() + Math.random() * (end.valueOf() - start.valueOf());

  return dayjs(randomTimestamp).toDate();
}

export function CopyOrderButton({ data }: { data: OrderDetail }) {
  const [loading, setLoading] = useState(false);
  const utils = api.useUtils();
  const mutationCreate = api.Order.upsert.useMutation({
    onSuccess: () => {
      utils.Order.invalidate();
      setLoading(false);
      NotifySuccess('Copy hóa đơn thành công!');
    },
    onError: e => {
      setLoading(false);
      NotifyError(e.message);
    }
  });
  const date = getRandomDate();
  return (
    <>
      <Tooltip label='Nhân bản hóa đơn'>
        <ActionIcon
          variant='subtle'
          loading={loading}
          onClick={async () => {
            setLoading(true);
            await mutationCreate.mutateAsync({
              ...data,
              id: undefined,
              createdAt: date,
              updatedAt: date,
              orderItems: data?.orderItems?.map(item => ({
                ...item,
                orderId: undefined
              }))
            } as any);
          }}
        >
          <IconCopy size={24} />
        </ActionIcon>
      </Tooltip>
    </>
  );
}

export function SendMessageAllUserAdvanced() {
  const [opened, setOpened] = useState(false);

  return (
    <>
      <Tooltip label={<Text size='sm'>Gửi thông báo hàng loạt</Text>}>
        <Button variant='outline' onClick={() => setOpened(true)}>
          Gửi thông báo hàng loạt
        </Button>
      </Tooltip>

      <UpsertNotificationModal opened={opened} onClose={() => setOpened(false)} recipient='all' />
    </>
  );
}

export function SendMessageOrderButton({
  user
}: {
  user: {
    email: string;
    id: string;
    name: string;
    phone: string | null;
  };
}) {
  const [opened, setOpened] = useState(false);
  return (
    <>
      <Tooltip label='Nhắc nhở thanh toán.'>
        <Button variant='outline' onClick={() => setOpened(true)} disabled={regexCheckGuest.test(user?.email)}>
          Gửi thông báo
        </Button>
      </Tooltip>

      <UpsertNotificationModal
        opened={opened}
        onClose={() => setOpened(false)}
        recipient='individual'
        notifications={
          {
            title: 'Nhác nhở thanh toán',
            message: 'Đơn hàng này cần được thanh toán trước khi bị hủy do hệ thống tự đông.',
            recipients: [{ user: { id: user?.id, email: user?.email } }]
          } as NotificationDetail
        }
      />
    </>
  );
}

export function HandleStateOrderButton({ id, status, title }: { id: string; status: OrderStatus; title: string }) {
  const utils = api.useUtils();
  const mutation = api.Order.update.useMutation({
    onSuccess: () => {
      utils.Order.invalidate();
    },
    onError: e => {
      NotifyError(e.message);
    }
  });
  return (
    <>
      <Tooltip label={title || 'Giao hàng'}>
        <Button
          variant='outline'
          onClick={() => {
            id &&
              onHandleModalAction({
                type: 'confirm',
                customProps: {
                  children: `Bạn chắc chắn muốn ${title || 'giao'} đơn hàng này?`,
                  title: title || 'Giao hàng',
                  onConfirm: async () => {
                    await mutation.mutateAsync({
                      where: {
                        id
                      },
                      data: {
                        status: status || OrderStatus.UNPAID
                      }
                    });
                  }
                }
              });
          }}
        >
          {title || 'Giao hàng'}
        </Button>
      </Tooltip>
    </>
  );
}
