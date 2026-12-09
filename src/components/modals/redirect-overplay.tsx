'use client';

import { Center, Portal, RingProgress, Stack, Text, Title, Transition } from '@mantine/core';
import { IconCheck } from '@tabler/icons-react';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { ModalProps, RedirectOverlayProps } from '~/shared';

export default function RedirectOverplay({ type, opened, data, onClose }: ModalProps<RedirectOverlayProps>) {
  const isOpened = Boolean(opened && type === 'redirect-overplay' && data?.isSuccess);

  return (
    <Portal>
      <Transition mounted={isOpened} transition='fade' duration={400} timingFunction='ease-out'>
        {styles => (
          <div
            style={styles}
            className='fixed inset-0 z-[9999] flex items-center justify-center bg-white/85 px-6 backdrop-blur-xl dark:bg-neutral-950/85'
          >
            <RedirectOverplayContent data={data} onClose={onClose} />
          </div>
        )}
      </Transition>
    </Portal>
  );
}

function RedirectOverplayContent({ data, onClose }: Pick<ModalProps<RedirectOverlayProps>, 'data' | 'onClose'>) {
  const router = useRouter();
  const pathname = usePathname();
  const originPathname = useRef(pathname);

  const redirectUrl = data?.redirectUrl ?? '/dang-nhap';
  const destinationLabel = data?.destinationLabel ?? 'trang đăng nhập';
  const countdownSeconds = data?.countdownSeconds ?? 5;

  const [secondsLeft, setSecondsLeft] = useState(countdownSeconds);

  useEffect(() => {
    const interval = setInterval(() => {
      setSecondsLeft(prev => {
        if (prev <= 1) {
          clearInterval(interval);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (secondsLeft === 0) {
      router.push(redirectUrl);
    }
  }, [secondsLeft, redirectUrl, router]);

  useEffect(() => {
    if (pathname !== originPathname.current) {
      onClose();
    }
  }, [pathname, onClose]);

  const progressValue = ((countdownSeconds - secondsLeft) / countdownSeconds) * 100;

  return (
    <>
      <div className='pointer-events-none absolute h-72 w-72 rounded-full bg-teal-500/15 blur-3xl' />

      <Stack align='center' gap='lg' ta='center' maw={440} className='relative z-10'>
        <RingProgress
          size={110}
          thickness={6}
          roundCaps
          sections={[{ value: progressValue, color: 'teal' }]}
          label={
            <Center>
              <div className='flex h-16 w-16 items-center justify-center rounded-full bg-teal-500 text-white shadow-lg shadow-teal-500/30'>
                <IconCheck size={34} stroke={2.8} />
              </div>
            </Center>
          }
        />

        <Stack gap='xs'>
          <Title
            order={1}
            className='font-quicksand text-2xl font-bold tracking-tight text-neutral-900 dark:text-white sm:text-3xl'
          >
            Xác thực thành công!
          </Title>

          <Text size='md' c='dimmed' lh={1.6}>
            Tài khoản của bạn đã sẵn sàng. Đang chuyển hướng tới{' '}
            <Text span fw={600} c='teal.6'>
              {destinationLabel}
            </Text>{' '}
            trong{' '}
            <Text span fw={700}>
              {secondsLeft} giây
            </Text>
            ...
          </Text>
        </Stack>
      </Stack>
    </>
  );
}
