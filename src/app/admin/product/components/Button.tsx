'use client';

import { ActionIcon, Button, Modal, ScrollAreaAutosize, Title } from '@mantine/core';
import { IconEdit, IconPlus, IconTrash } from '@tabler/icons-react';
import { useState } from 'react';
import ProductUpsert from '~/app/admin/product/components/forms/product-upsert';
import { onHandleModalAction } from '~/lib/helpers/ui/button-action';
import { ProductDetail } from '~/shared';
import { api } from '~/trpc/react';

export function CreateProductButton() {
  const [opened, setOpened] = useState(false);
  return (
    <>
      <Button leftSection={<IconPlus size={16} />} onClick={() => setOpened(true)}>
        Tạo mới
      </Button>
      <Modal
        closeOnClickOutside={false}
        scrollAreaComponent={ScrollAreaAutosize}
        fullScreen
        zIndex={150}
        opened={opened}
        onClose={() => setOpened(false)}
        title={
          <Title order={2} className='font-quicksand'>
            Tạo sản phẩm
          </Title>
        }
      >
        <ProductUpsert setOpened={setOpened} />
      </Modal>
    </>
  );
}

export function UpdateProductButton({ product }: { product: ProductDetail }) {
  const [opened, setOpened] = useState(false);
  return (
    <>
      <ActionIcon variant='subtle' color='blue' onClick={() => setOpened(true)}>
        <IconEdit size={24} />
      </ActionIcon>
      <Modal
        closeOnClickOutside={false}
        scrollAreaComponent={ScrollAreaAutosize}
        zIndex={150}
        fullScreen
        opened={opened}
        onClose={() => setOpened(false)}
        title={
          <Title order={2} className='font-quicksand'>
            Cập nhật mặc hàng
          </Title>
        }
      >
        <ProductUpsert product={product} setOpened={setOpened} />
      </Modal>
    </>
  );
}

export function DeleteProductButton({ id }: { id: string }) {
  const utils = api.useUtils();
  const mutationSoftDelete = api.Product.softDelete.useMutation({
    onSuccess: () => {
      utils.Product.invalidate();
    }
  });
  return (
    <>
      <ActionIcon
        variant='subtle'
        color='red'
        onClick={() => {
          id &&
            onHandleModalAction({
              type: 'delete',
              customProps: {
                onConfirm: async () => {
                  await mutationSoftDelete.mutateAsync({ id });
                }
              }
            });
        }}
      >
        <IconTrash size={24} />
      </ActionIcon>
    </>
  );
}
