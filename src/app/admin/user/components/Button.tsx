'use client';
import { ActionIcon, Button, Modal, Title, Tooltip } from '@mantine/core';
import { IconEdit, IconKey, IconPlus, IconTrash } from '@tabler/icons-react';
import { useEffect, useState } from 'react';
import UpdatePermissionUser from '~/app/admin/user/components/forms/update-permission-user';
import UserUpdate from '~/app/admin/user/components/forms/user-update';
import { onHandleModalAction } from '~/lib/helpers/ui/button-action';
import { NotifyError } from '~/lib/helpers/ui/toast';
import { api } from '~/trpc/react';

export function CreateUserButton() {
  const [opened, setOpened] = useState(false);
  return (
    <>
      <Button leftSection={<IconPlus size={16} />} onClick={() => setOpened(true)}>
        Tạo mới
      </Button>
      <Modal
        closeOnClickOutside={false}
        size='100%'
        opened={opened}
        zIndex={150}
        onClose={() => setOpened(false)}
        title={
          <Title order={2} className='font-quicksand'>
            Tạo người dùng
          </Title>
        }
      >
        {/* // */}
        {/* <UserUpsert setOpened={setOpened} method='create' /> */}
      </Modal>
    </>
  );
}

export function UpdatePermissions({ email }: { email: any }) {
  const [opened, setOpened] = useState(false);
  return (
    <>
      <Tooltip label='Cập nhật quyền'>
        <ActionIcon variant='transparent' color='black' onClick={() => setOpened(true)} className='dark:text-dark-text'>
          <IconKey size={20} />
        </ActionIcon>
      </Tooltip>
      <Modal
        closeOnClickOutside={false}
        size='70%'
        opened={opened}
        zIndex={150}
        onClose={() => setOpened(false)}
        title={
          <Title order={2} className='font-quicksand'>
            Quản lý quyền người dùng
          </Title>
        }
      >
        <UpdatePermissionUser email={email} setOpened={setOpened} />
      </Modal>
    </>
  );
}

export function UpdateUserButton({
  email,
  openedFromClient,
  setOpenedFromClient
}: {
  email: string;
  openedFromClient?: boolean;
  setOpenedFromClient?: any;
}) {
  const [opened, setOpened] = useState(false);
  useEffect(() => {
    if (openedFromClient) {
      setOpened(true);
    }
  }, [openedFromClient]);
  return (
    <>
      <Tooltip label='Cập nhật người dùng'>
        <ActionIcon variant='subtle' color='blue' onClick={() => setOpened(true)}>
          <IconEdit size={24} />
        </ActionIcon>
      </Tooltip>
      <Modal
        closeOnClickOutside={false}
        size='100%'
        opened={opened}
        zIndex={150}
        onClose={() => {
          setOpened(false);
          openedFromClient && setOpenedFromClient?.(false);
        }}
        title={
          <Title order={2} className='font-quicksand'>
            Cập nhật người dùng
          </Title>
        }
      >
        <UserUpdate email={email.toString()} setOpened={setOpened} />
      </Modal>
    </>
  );
}

export function DeleteUserButton({ id }: { id: string }) {
  const utils = api.useUtils();
  const mutationSoftDelete = api.User.admin.softDelete.useMutation({
    onSuccess: () => {
      utils.User.admin.list.invalidate();
    },
    onError: e => {
      NotifyError(e?.message);
    }
  });

  const mutationHardDelete = api.User.admin.hardDelete.useMutation({
    onSuccess: () => {
      utils.User.admin.list.invalidate();
    },
    onError: e => {
      NotifyError(e?.message);
    }
  });

  return (
    <>
      <Tooltip label='Tạm xóa'>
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
      </Tooltip>

      <Tooltip label='Xóa vĩnh viễn'>
        <ActionIcon
          variant='subtle'
          color='red'
          onClick={() => {
            id &&
              onHandleModalAction({
                type: 'delete',
                customProps: {
                  onConfirm: async () => {
                    await mutationHardDelete.mutateAsync({ id });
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
