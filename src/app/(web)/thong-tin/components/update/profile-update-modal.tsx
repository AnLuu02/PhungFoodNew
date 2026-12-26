'use client';

import { ActionIcon, Alert, Box, Group, Modal, Tabs, Text, Title } from '@mantine/core';

import { useMediaQuery } from '@mantine/hooks';

import { IconAlertCircle, IconMapPin, IconShieldLock, IconUser, IconX } from '@tabler/icons-react';

import { useCallback, useEffect, useState } from 'react';

import ProfileAddressForm from './profile-address-form';
import ProfileBasicForm from './profile-basic-form';
import ProfileSecurityForm from './profile-security-form';

import { UserDetail } from '~/shared';

type Props = {
  opened: boolean;
  onClose: () => void;
  user: UserDetail;
};

type TabKey = 'basic' | 'address' | 'security';

type DirtyState = Record<TabKey, boolean>;

const initialDirtyState: DirtyState = {
  basic: false,
  address: false,
  security: false
};

export default function ProfileUpdateModal({ opened, onClose, user }: Props) {
  const isMobile = useMediaQuery('(max-width: 48em)');

  const [activeTab, setActiveTab] = useState<TabKey>('basic');

  const [dirtyState, setDirtyState] = useState<DirtyState>(initialDirtyState);

  const [closeWarning, setCloseWarning] = useState(false);

  const hasUnsavedChanges = Object.values(dirtyState).some(Boolean);

  const setTabDirty = useCallback((tab: TabKey, dirty: boolean) => {
    setDirtyState(prev => {
      if (prev[tab] === dirty) return prev;

      return {
        ...prev,
        [tab]: dirty
      };
    });
  }, []);

  const onBasicDirtyChange = useCallback((dirty: boolean) => setTabDirty('basic', dirty), [setTabDirty]);

  const onAddressDirtyChange = useCallback((dirty: boolean) => setTabDirty('address', dirty), [setTabDirty]);

  const onSecurityDirtyChange = useCallback((dirty: boolean) => setTabDirty('security', dirty), [setTabDirty]);

  useEffect(() => {
    if (opened) {
      setActiveTab('basic');
      setDirtyState(initialDirtyState);
      setCloseWarning(false);
    }
  }, [opened]);

  const handleClose = () => {
    if (hasUnsavedChanges) {
      setCloseWarning(true);
      return;
    }

    onClose();
  };

  const confirmClose = () => {
    setDirtyState(initialDirtyState);
    setCloseWarning(false);
    onClose();
  };

  return (
    <Modal
      opened={opened}
      onClose={handleClose}
      centered
      fullScreen={isMobile}
      size={900}
      radius={isMobile ? 0 : 'xl'}
      padding={0}
      withCloseButton={false}
      closeOnClickOutside={!hasUnsavedChanges}
      closeOnEscape={!hasUnsavedChanges}
      overlayProps={{
        backgroundOpacity: 0.45,
        blur: 3
      }}
      classNames={{
        content: 'overflow-hidden',
        body: 'p-0'
      }}
    >
      <Box>
        <Box p='lg' className='border-b border-gray-200 dark:border-dark-border'>
          <Group justify='space-between' align='flex-start'>
            <Box>
              <Title order={3} size='h3'>
                Hồ sơ cá nhân
              </Title>

              <Text size='sm' c='dimmed' mt={4}>
                Quản lý thông tin và bảo mật tài khoản.
              </Text>
            </Box>

            <ActionIcon variant='subtle' color='gray' size='lg' radius='xl' onClick={handleClose}>
              <IconX size={19} />
            </ActionIcon>
          </Group>
        </Box>

        <Tabs value={activeTab} onChange={value => setActiveTab(value as TabKey)} keepMounted variant='default'>
          <Tabs.List grow px='md'>
            <Tabs.Tab value='basic' leftSection={<IconUser size={17} />}>
              <Group gap={5}>
                <Text size='sm'>Cá nhân</Text>
                {dirtyState.basic && <Box className='h-2 w-2 rounded-full bg-orange-500' />}
              </Group>
            </Tabs.Tab>

            <Tabs.Tab value='address' leftSection={<IconMapPin size={17} />}>
              <Group gap={5}>
                <Text size='sm'>Địa chỉ</Text>
                {dirtyState.address && <Box className='h-2 w-2 rounded-full bg-orange-500' />}
              </Group>
            </Tabs.Tab>

            <Tabs.Tab value='security' leftSection={<IconShieldLock size={17} />}>
              <Group gap={5}>
                <Text size='sm'>Bảo mật</Text>
                {dirtyState.security && <Box className='h-2 w-2 rounded-full bg-orange-500' />}
              </Group>
            </Tabs.Tab>
          </Tabs.List>

          <Box className='max-h-[65vh] overflow-y-auto' p='lg'>
            <Tabs.Panel value='basic'>
              <ProfileBasicForm user={user} onDirtyChange={onBasicDirtyChange} />
            </Tabs.Panel>

            <Tabs.Panel value='address'>
              <ProfileAddressForm user={user} onDirtyChange={onAddressDirtyChange} />
            </Tabs.Panel>

            <Tabs.Panel value='security'>
              <ProfileSecurityForm onDirtyChange={onSecurityDirtyChange} />
            </Tabs.Panel>
          </Box>
        </Tabs>

        {closeWarning && (
          <Box p='md' className='border-t border-gray-200 dark:border-dark-border'>
            <Alert
              color='orange'
              variant='light'
              radius='md'
              icon={<IconAlertCircle size={18} />}
              title='Bạn có thay đổi chưa lưu'
            >
              Nếu đóng cửa sổ, những thay đổi chưa lưu ở các tab sẽ bị mất.
              <Group justify='flex-end' mt='md'>
                <ActionIcon variant='default' onClick={() => setCloseWarning(false)} size='lg'>
                  <IconX size={16} />
                </ActionIcon>

                <button
                  type='button'
                  onClick={confirmClose}
                  className='rounded-md bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700'
                >
                  Đóng và bỏ thay đổi
                </button>
              </Group>
            </Alert>
          </Box>
        )}
      </Box>
    </Modal>
  );
}
