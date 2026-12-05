'use client';

import { Button, Card, Center, Divider, Grid, GridCol, Text, TextInput, Title } from '@mantine/core';
import { useDisclosure } from '@mantine/hooks';
import { TokenType } from '@prisma/client';
import { IconMail } from '@tabler/icons-react';
import { useSession } from 'next-auth/react';
import { useSearchParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import PeriodControl from '~/app/(web)/(auth)/components/period-control';
import OtpModal from '~/components/modals/modal-otp';
import { NotifyError } from '~/lib/helpers/ui/toast';
import { api } from '~/trpc/react';
import { ModalResetPassword } from '../../components/modal-reset-password';

const TIME_EXPIRED_MINUTES = 3;

export default function ForgotPassword() {
  const { data: user } = useSession();
  const searchParams = useSearchParams();
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [loading, setLoading] = useState(false);
  const [opened, { open, close }] = useDisclosure();
  const [opened1, { open: open1, close: close1 }] = useDisclosure();

  useEffect(() => {
    const email = user?.user.email || searchParams.get('email');
    if (email) {
      setEmail(email);
    }
  }, [user]);

  const mutationVerifyOtp = api.User.account.verifyOtpFromEmail.useMutation({
    onSuccess: () => {
      open1();
    },
    onError: error => {
      NotifyError(error.message);
    }
  });

  const mutationRequestOtp = api.User.account.requestOtp.useMutation({
    onSuccess: resp => {
      setLoading(false);
      setOtp(resp.otp);
      open();
    },
    onError: error => {
      setLoading(false);
      NotifyError(error.message);
    }
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    mutationRequestOtp.mutate({ email, expiresInMinutes: TIME_EXPIRED_MINUTES, type: TokenType.PASSWORD_RESET });
  };

  return (
    <>
      <form onSubmit={handleSubmit}>
        <Center my={'md'}>
          <Card
            w={{ base: '100%', sm: '50vw', md: '40vw', lg: '27vw' }}
            h={'max-content'}
            py={'xs'}
            pt={'xl'}
            shadow='xl'
            withBorder
          >
            <Card.Section p={'md'}>
              <Grid>
                <GridCol span={12} className='flex justify-center'>
                  <Title className='font-quicksand' order={3}>
                    Nhập địa chỉ email của bạn
                  </Title>
                </GridCol>
                <GridCol span={12} className='flex justify-center'>
                  <PeriodControl period={'email'} />
                </GridCol>
                <GridCol span={12}>
                  <Text size='sm' className='text-center' mb={1}>
                    Chúng tôi sẽ gửi mã xác nhận đến địa chỉ email này.
                  </Text>
                  <TextInput
                    type='email'
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    required
                    placeholder='E-mail'
                    leftSection={<IconMail size={18} stroke={1.5} />}
                  />
                </GridCol>
                <GridCol span={12}>
                  <Text size='sm' c={'dimmed'}>
                    Chúng tôi sẽ dùng email này để gửi thông tin cập nhật về quy trình xem xét và cho bạn biết kết quả.
                  </Text>
                </GridCol>
                <GridCol span={12}>
                  <Divider />
                </GridCol>
                <GridCol span={12}>
                  <Button disabled={!email} loading={loading} type='submit' fullWidth size='md' children={'Gửi mã'} />
                </GridCol>
              </Grid>
            </Card.Section>
          </Card>
        </Center>
      </form>
      <OtpModal
        opened={opened}
        onClose={close}
        email={email}
        timeExpiredMinutes={TIME_EXPIRED_MINUTES}
        type='PASSWORD_RESET'
        onHandle={(email, otp) => mutationVerifyOtp.mutate({ email, otp, type: 'PASSWORD_RESET' })}
      />
      <ModalResetPassword opened={opened1} onClose={close1} email={email} otp={otp} />
    </>
  );
}
