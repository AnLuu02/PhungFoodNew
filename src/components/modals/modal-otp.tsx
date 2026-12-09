'use client';

import { Alert, Box, Button, Center, Group, Modal, PinInput, Stack, Text, Title } from '@mantine/core';
import { TokenType } from '@prisma/client';
import { IconInfoCircle, IconMail } from '@tabler/icons-react';
import { useEffect, useState } from 'react';
import PeriodControl from '~/app/(web)/(auth)/components/period-control';
import { NotifyError, NotifySuccess } from '~/lib/helpers/ui/toast';
import { api } from '~/trpc/react';
const formatTime = (seconds: number) => {
  const minutes = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${minutes}:${secs < 10 ? '0' : ''}${secs}`;
};

export default function OtpModal({
  opened,
  onClose,
  email,
  type,
  timeExpiredMinutes,
  onHandle
}: {
  opened: boolean;
  onClose: () => void;
  email: string;
  type: TokenType;
  timeExpiredMinutes?: number;
  onHandle: (email: string, otp: string) => void;
}) {
  const [otp, setOtp] = useState('');
  const [timeLeft, setTimeLeft] = useState((timeExpiredMinutes || 3) * 60);
  const [loading, setLoading] = useState<{ type: 'submit' | 'resend'; value: boolean } | null>(null);

  useEffect(() => {
    if (!opened) return;

    const interval = setInterval(() => {
      setTimeLeft(prev => (prev > 0 ? prev - 1 : 0));
    }, 1000);

    return () => clearInterval(interval);
  }, [opened]);

  const handleSubmit = async () => {
    if (otp.length !== 6) {
      NotifyError('Vui lòng nhập đầy đủ 6 chữ số.');
      return;
    }
    try {
      setLoading({ type: 'submit', value: true });
      onHandle(email, otp);
    } catch {
    } finally {
      setLoading({ type: 'submit', value: false });
    }
  };

  const mutationRequestOtp = api.User.account.requestOtp.useMutation({
    onSuccess: () => {
      setLoading({ type: 'resend', value: false });
      NotifySuccess('Mã OTP đã được gửi lại!');
      setTimeLeft(60);
    },
    onError: error => {
      setLoading({ type: 'resend', value: false });
      NotifyError(error.message);
    }
  });

  return (
    <>
      <Modal
        opened={opened}
        title={
          <Text fw={700} style={{ color: timeLeft === 0 ? 'red' : '' }}>
            Còn lại: {formatTime(timeLeft)}
          </Text>
        }
        onClose={onClose}
      >
        {timeLeft === 0 && (
          <Alert
            variant='light'
            color='yellow'
            title='Mã OTP đã hết hạn. Vui lòng thử lại.'
            icon={<IconInfoCircle />}
            mb={'md'}
          ></Alert>
        )}
        <Stack className='text-center' px={'md'} gap={'lg'} pb={'lg'}>
          <Center>
            <IconMail size={50} className='text-mainColor' />
          </Center>
          <Stack gap={3}>
            <Title order={2} fw={700} className='font-quicksand'>
              Xác thực OTP
            </Title>
            <Box my={'sm'}>
              <PeriodControl period={'verify'} />
            </Box>

            <Text>Nhập mã xác minh được gửi đến</Text>
            <Text fw={700}>{email.slice(0, 3) + '***' + email.slice(email.length - 11)}</Text>
          </Stack>
          <Center my={'md'}>
            <PinInput length={6} value={otp} onChange={setOtp} error={timeLeft === 0} />
          </Center>

          <Button
            fullWidth
            size='md'
            onClick={handleSubmit}
            disabled={timeLeft === 0}
            loading={loading?.type === 'submit' && loading.value}
            children={'Xác nhận'}
          />
          <Group justify='center' gap={'xs'} align='center'>
            <Text size='sm'>Không nhận được mã OTP?</Text>
            <Button
              w={'max-content'}
              variant='transparent'
              size='xs'
              disabled={timeLeft !== 0}
              loading={loading?.type === 'resend' && loading.value}
              onClick={() => {
                setLoading({ type: 'resend', value: true });
                mutationRequestOtp.mutate({
                  email,
                  expiresInMinutes: timeExpiredMinutes,
                  type
                });
              }}
            >
              Gửi lại
            </Button>
          </Group>
        </Stack>
      </Modal>
    </>
  );
}
