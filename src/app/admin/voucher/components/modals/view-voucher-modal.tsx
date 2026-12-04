'use client';

import { Badge, Box, Modal, Text } from '@mantine/core';
import { VoucherType } from '@prisma/client';
import { Dispatch, SetStateAction } from 'react';
import { getPromotionStatus } from '~/lib/helpers/order/vouchers-calculate';
import { formatDateViVN, formatPriceLocaleVi } from '~/lib/utils/format';
import { toNumber } from '~/lib/utils/number';
import { VoucherSafe } from '~/shared';

export const ViewVoucherModal = ({
  selectedPromotion,
  setSelectedPromotion
}: {
  selectedPromotion: {
    type: 'edit' | 'view';
    data: VoucherSafe;
  } | null;
  setSelectedPromotion: Dispatch<
    SetStateAction<{
      type: 'edit' | 'view';
      data: VoucherSafe;
    } | null>
  >;
}) => {
  if (!selectedPromotion) return null;
  return (
    <Modal
      padding={'lg'}
      opened={selectedPromotion !== null && selectedPromotion.type === 'view'}
      onClose={() => setSelectedPromotion(null)}
      title={
        <Box>
          <Text fw={700} size='lg'>
            {selectedPromotion?.data?.name}
          </Text>
          <Text size='sm' c={'dimmed'}>
            Chi tiết khuyến mãi và hiệu suất
          </Text>
        </Box>
      }
      classNames={{
        content: 'max-w-2xl'
      }}
    >
      {selectedPromotion && (
        <Box className='space-y-4'>
          <Box className='grid gap-4 md:grid-cols-2'>
            <Box>
              <Text size='sm' className='mb-2' fw={700}>
                Thông tin cơ bản
              </Text>
              <Box className='space-y-1 text-sm'>
                <Text size='sm'>
                  <strong>Hình thức:</strong>{' '}
                  {selectedPromotion?.data.type === VoucherType.FIXED ? 'Tiền mặt' : '% đơn hàng'}
                </Text>
                <Text size='sm'>
                  <strong>Giảm:</strong>{' '}
                  {selectedPromotion?.data?.type === 'PERCENTAGE'
                    ? `${toNumber(selectedPromotion?.data?.discountValue)}%`
                    : `$${formatPriceLocaleVi(toNumber(selectedPromotion?.data?.discountValue))}`}
                </Text>
                <Text size='sm'>
                  <strong>Mã:</strong> <code className='rounded bg-gray-100 px-1'>{selectedPromotion?.data?.code}</code>
                </Text>
                <Text size='sm'>
                  <strong>Trạng thái:</strong>{' '}
                  {
                    getPromotionStatus(
                      selectedPromotion?.data?.startDate,
                      selectedPromotion?.data?.endDate,
                      selectedPromotion?.data?.isActive
                    ).viName
                  }
                </Text>
              </Box>
            </Box>

            <Box>
              <Text size='sm' fw={700} className='mb-2'>
                Hạn dùng
              </Text>
              <Box className='space-y-1 text-sm'>
                <Text size='sm'>
                  <strong>Đã dùng:</strong>{' '}
                  {`${selectedPromotion?.data?.usedQuantity}/${selectedPromotion?.data?.quantity}`}
                </Text>
                <Text size='sm'>
                  <strong>Ngày bắt đầu:</strong> {formatDateViVN(selectedPromotion?.data?.startDate)}
                </Text>
                <Text size='sm'>
                  <strong>Ngày kết thúc:</strong> {formatDateViVN(selectedPromotion?.data?.endDate)}
                </Text>
                {toNumber(selectedPromotion?.data?.minOrderPrice) && (
                  <Text size='sm'>
                    <strong>Đơn tối thiểu:</strong>{' '}
                    {formatPriceLocaleVi(toNumber(selectedPromotion?.data?.minOrderPrice))}
                  </Text>
                )}
              </Box>
            </Box>
          </Box>

          <Box>
            <Text fw={700}>Mô tả</Text>
            <Text size='sm' className='text-gray-600 dark:text-dark-text'>
              {selectedPromotion?.data?.description}
            </Text>
          </Box>

          <Box>
            <Text className='mb-2' fw={700}>
              Áp dụng cho
            </Text>
            <Box className='flex flex-wrap gap-1'>
              {selectedPromotion?.data?.applyAll && <Badge>Tất cả khách hàng</Badge>}
              {selectedPromotion?.data?.pointUser && selectedPromotion?.data?.pointUser > 0 && (
                <Badge
                  variant='outline'
                  className='text-xs'
                  styles={{
                    root: {
                      border: '1px solid '
                    }
                  }}
                  classNames={{
                    root: `!border-gray-300 !font-bold text-black hover:bg-mainColor/10 hover:text-black data-[active=true]:!border-mainColor data-[active=true]:!bg-mainColor data-[active=true]:!text-white dark:!border-dark-dimmed dark:text-dark-text`
                  }}
                >
                  Khách hàng từ {selectedPromotion?.data?.pointUser}
                </Badge>
              )}
            </Box>
          </Box>
        </Box>
      )}
    </Modal>
  );
};
