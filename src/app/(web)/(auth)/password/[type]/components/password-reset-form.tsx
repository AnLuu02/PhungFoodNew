'use client';

import { Button, Card, Center, Grid, GridCol, PasswordInput, Title } from '@mantine/core';
import { useDebouncedValue } from '@mantine/hooks';
import { useEffect, useState } from 'react';
import PeriodControl from '~/app/(web)/(auth)/components/period-control';
import { NotifyError } from '~/lib/helpers/ui/toast';
import { RedirectOverlayProps, TRPCErrorCode } from '~/shared';
import { useModalStore } from '~/stores/modal.store';
import { api } from '~/trpc/react';
import { PageAuthProps } from '../../../utils/types';

type ErrorType = {
  code: TRPCErrorCode | undefined;
  message: string;
  path: 'current-password' | 'new-password' | 'confirm-password';
};

const DEFAULT_ERROR: ErrorType = {
  code: undefined,
  message: '',
  path: 'current-password' as ErrorType['path']
};

export default function PasswordResetForm({ pageProps }: { pageProps: PageAuthProps }) {
  const { searchParams } = pageProps;

  const typeAction = searchParams?.type_action && decodeURIComponent(searchParams?.type_action);
  const email = searchParams?.email && decodeURIComponent(searchParams?.email);
  const token = searchParams?.token && decodeURIComponent(searchParams?.token);

  const isChangePassword = typeAction && typeAction === 'change' ? typeAction : undefined;

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState<ErrorType>(DEFAULT_ERROR);
  const [loading, setLoading] = useState(false);

  const [confirmPasswordDebounced] = useDebouncedValue(confirmPassword, 500);

  const openRedirectOverplay = useModalStore(s => s.open);

  const mutationChangePassword = api.User.me.changePassword.useMutation({
    onSuccess: resp => {
      setLoading(false);
      openRedirectOverplay<RedirectOverlayProps>('redirect-overplay', {
        label: 'Thay đổi thành công! Đợi trong giây lát...',
        isSuccess: true,
        redirectUrl: '/thong-tin',
        destinationLabel: 'trang chủ',
        countdownSeconds: 10
      });
      window.location.href = '/thong-tin';
    },
    onError: error => {
      NotifyError(error.message);
      setError({ code: error?.data?.code ?? 'BAD_REQUEST', message: error.message, path: 'new-password' });
      setLoading(false);
    }
  });

  const mutationResetPassword = api.User.account.resetPassword.useMutation({
    onSuccess: resp => {
      setLoading(false);
      openRedirectOverplay<RedirectOverlayProps>('redirect-overplay', {
        label: 'Đặt lại thành công! Đợi trong giây lát...',
        isSuccess: true,
        redirectUrl: '/dang-nhap',
        destinationLabel: 'trang đăng nhập',
        countdownSeconds: 10
      });
      window.location.href = '/dang-nhap';
    },
    onError: error => {
      NotifyError(error.message);
      setError({ code: error?.data?.code ?? 'BAD_REQUEST', message: error.message, path: 'new-password' });
      setLoading(false);
    }
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    if (isChangePassword) {
      if (currentPassword !== newPassword) {
        NotifyError('Mật khẩu không khớp');
        setLoading(false);
        return;
      }
      if (!token) {
        NotifyError('Phiên làm việc không hợp lệ.');
        setLoading(false);
        return;
      }
      mutationChangePassword.mutate({ token, currentPassword, newPassword });
    } else {
      if (!token || !email) {
        NotifyError('Phiên làm việc không hợp lệ.');
        setLoading(false);
        return;
      }
      mutationResetPassword.mutate({ email, newPassword, token });
    }
  };

  useEffect(() => {
    if (confirmPasswordDebounced && confirmPasswordDebounced !== newPassword) {
      setError({
        code: 'BAD_REQUEST',
        message: 'Mật khẩu vừa nhập không khớp với mật khẩu mới.',
        path: 'confirm-password'
      });
    } else {
      setError(DEFAULT_ERROR);
    }
  }, [confirmPasswordDebounced]);

  return (
    <>
      <form onSubmit={handleSubmit}>
        <Center my={'md'}>
          <Card w={{ base: '100%', sm: '50vw', md: '40vw', lg: '25vw' }} h={'max-content'} py={'xs'} shadow='xl'>
            <Card.Section p={'md'}>
              <Grid>
                <GridCol span={12} className='flex justify-center'>
                  <Title className='font-quicksand' size={28}>
                    Đặt lại mật khẩu
                  </Title>
                </GridCol>
                <GridCol span={12}>
                  <PeriodControl period={'reset'} />
                </GridCol>

                {isChangePassword && (
                  <GridCol span={12}>
                    <PasswordInput
                      type='current-password'
                      value={currentPassword}
                      onChange={e => setCurrentPassword(e.target.value)}
                      required
                      label='Mật khẩu hiện tại'
                      placeholder='Mật khẩu hiện tại'
                      error={error.path === 'current-password' && error.message}
                    />
                  </GridCol>
                )}

                <GridCol span={12}>
                  <PasswordInput
                    type='password'
                    value={newPassword}
                    label='Mật khẩu mới'
                    onChange={e => setNewPassword(e.target.value)}
                    required
                    placeholder='Mật khẩu mới'
                    error={error.path === 'new-password' && error.message}
                  />
                </GridCol>

                <GridCol span={12}>
                  <PasswordInput
                    type='password'
                    value={confirmPassword}
                    label='Xác nhận mật khẩu'
                    onChange={e => setConfirmPassword(e.target.value)}
                    required
                    placeholder='Xác nhận mật khẩu'
                    error={error.path === 'confirm-password' && error.message}
                  />
                </GridCol>

                <GridCol span={12}>
                  <Button
                    loading={loading}
                    type='submit'
                    fullWidth
                    size='md'
                    children={'Xác nhận'}
                    disabled={
                      isChangePassword
                        ? !currentPassword && !newPassword && !confirmPasswordDebounced
                        : (!newPassword && !confirmPasswordDebounced) || newPassword !== confirmPasswordDebounced
                    }
                  />
                </GridCol>
              </Grid>
            </Card.Section>
          </Card>
        </Center>
      </form>
    </>
  );
}
