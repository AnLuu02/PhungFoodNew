'use client';

import { ActionIcon, Button, Modal, Title } from '@mantine/core';
import { IconEdit, IconPlus, IconTrash } from '@tabler/icons-react';
import { useState } from 'react';
import ReviewUpsert from '~/app/admin/review/components/forms/review-upsert';
import { onHandleModalAction } from '~/lib/helpers/ui/button-action';
import { ReviewSafe } from '~/shared';
import { api } from '~/trpc/react';

export function CreateReviewButton() {
  const [opened, setOpened] = useState(false);
  return (
    <>
      <Button leftSection={<IconPlus size={16} />} onClick={() => setOpened(true)}>
        Tạo mới
      </Button>
      <Modal
        closeOnClickOutside={false}
        opened={opened}
        zIndex={150}
        onClose={() => setOpened(false)}
        title={
          <Title order={2} className='font-quicksand'>
            Tạo đánh giá
          </Title>
        }
      >
        <ReviewUpsert setOpened={setOpened} />
      </Modal>
    </>
  );
}

export function UpdateReviewButton({ review }: { review: ReviewSafe }) {
  const [opened, setOpened] = useState(false);
  return (
    <>
      <ActionIcon variant='subtle' color='blue' onClick={() => setOpened(true)}>
        <IconEdit size={24} />
      </ActionIcon>
      <Modal
        closeOnClickOutside={false}
        zIndex={150}
        opened={opened}
        onClose={() => setOpened(false)}
        title={
          <Title order={2} className='font-quicksand'>
            Cập nhật đánh giá
          </Title>
        }
      >
        <ReviewUpsert review={review} setOpened={setOpened} />
      </Modal>
    </>
  );
}

export function DeleteReviewButton({ id }: { id: string }) {
  const utils = api.useUtils();
  const mutationDelete = api.Review.delete.useMutation({
    onSuccess: () => {
      utils.Review.invalidate();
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
                  await mutationDelete.mutateAsync(id);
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
