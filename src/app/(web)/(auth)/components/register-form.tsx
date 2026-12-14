'use client';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  Alert,
  Anchor,
  Button,
  Card,
  Center,
  Collapse,
  Grid,
  GridCol,
  PasswordInput,
  Select,
  Text,
  TextInput,
  Title
} from '@mantine/core';
import { DateTimePicker } from '@mantine/dates';
import { useDisclosure } from '@mantine/hooks';
import {
  IconCalendar,
  IconChevronDown,
  IconChevronUp,
  IconInfoCircle,
  IconKey,
  IconMail,
  IconPhone
} from '@tabler/icons-react';
import Link from 'next/link';
import { useState } from 'react';
import { Controller, FormProvider, SubmitHandler, useForm } from 'react-hook-form';
import AddressSection from '~/components/forms/address-section';
import OtpModal from '~/components/modals/modal-otp';
import { NotifyError } from '~/lib/helpers/ui/toast';
import { RedirectOverlayProps, TRPCErrorCode } from '~/shared';
import { TokenType } from '~/shared/constants/account.constants';
import { RegisterAccountInput, registerAccountSchema } from '~/shared/schema/user.schema';
import { useModalStore } from '~/stores/modal.store';
import { api } from '~/trpc/react';
export default function RegisterForm() {
  const [opened, { open, close }] = useDisclosure();
  const [openedShowmore, { open: openShowmore, close: closeShowmore }] = useDisclosure();
  const [error, setError] = useState<{ code: TRPCErrorCode | undefined; message: string }>({
    code: undefined,
    message: ''
  });

  const formFields = useForm<RegisterAccountInput>({
    resolver: zodResolver(registerAccountSchema),
    mode: 'onChange',
    defaultValues: {
      name: '',
      email: '',
      password: '',
      phone: ''
    }
  });

  const openRedirectOverplay = useModalStore(s => s.open);

  const mutationRequestOtp = api.User.account.requestOtp.useMutation({
    onSuccess: async () => {
      open();
    },
    onError: e => {
      setError({
        code: e.data?.code,
        message: e.message
      });
      NotifyError(e.message);
    }
  });

  const mutationRegister = api.User.account.register.useMutation({
    onSuccess: async data => {
      if (data?.user) {
        mutationRequestOtp.mutateAsync({
          email: data?.user?.email,
          type: TokenType.EMAIL_VERIFICATION,
          expiresInMinutes: 3
        });
      }
    },
    onError: e => {
      setError({
        code: e.data?.code,
        message: e.message
      });
      NotifyError(e.message);
    }
  });

  const mutationVerifyOtpByEmail = api.User.account.verifyEmailByOtp.useMutation({
    onSuccess: async res => {
      openRedirectOverplay<RedirectOverlayProps>('redirect-overplay', {
        label: 'Đăng ký thành công! Đợi trong giây lát...',
        isSuccess: true,
        redirectUrl: '/dang-nhap',
        destinationLabel: 'trang đăng nhập',
        countdownSeconds: 10
      });
      window.location.href = `/dang-nhap`;
    },
    onError: error => {
      NotifyError(error.message);
    }
  });

  const onSubmit: SubmitHandler<RegisterAccountInput> = async formData => {
    try {
      await mutationRegister.mutateAsync(formData);
    } catch {
      NotifyError('Đã xảy ra ngoại lệ. Hãy kiểm tra lại.');
    }
  };

  return (
    <>
      <FormProvider {...formFields}>
        <form onSubmit={formFields.handleSubmit(onSubmit)}>
          <Center my={'md'}>
            <Card
              className='animate-fadeUp'
              w={{ base: '100%', sm: '50vw', md: '40vw' }}
              h={'max-content'}
              py={'xs'}
              shadow='xl'
            >
              <Card.Section p='md'>
                <Grid w={'100%'}>
                  <GridCol span={12} className='flex justify-center'>
                    <Title className='font-quicksand text-black dark:text-dark-text' order={2} size={28}>
                      ĐĂNG KÍ
                    </Title>
                  </GridCol>

                  {error.code && (
                    <GridCol span={12} className='flex justify-center'>
                      <Alert w={'100%'} variant='outline' color='yellow' icon={<IconInfoCircle />}>
                        <Text size='sm' component='div'>
                          {error.message}.{' '}
                          {error.code === 'NOT_IMPLEMENTED' && (
                            <Anchor
                              component={Link}
                              href={`/password/verify-email?email=${formFields.getValues('email')}`}
                              fw={600}
                              ml={'6px'}
                              underline='always'
                              c='yellow.9'
                            >
                              Kích hoạt tài khoản tại đây
                            </Anchor>
                          )}
                        </Text>
                      </Alert>
                    </GridCol>
                  )}

                  <GridCol span={{ base: 12, sm: 6 }}>
                    <Controller
                      control={formFields.control}
                      name='name'
                      render={({ field }) => (
                        <TextInput
                          withAsterisk
                          label='Họ tên'
                          placeholder='Họ tên'
                          {...field}
                          error={formFields.formState.errors.name?.message}
                        />
                      )}
                    />
                  </GridCol>

                  <GridCol span={{ base: 12, sm: 6 }}>
                    <Controller
                      control={formFields.control}
                      name='email'
                      render={({ field }) => (
                        <TextInput
                          withAsterisk
                          leftSection={<IconMail size={18} stroke={1.5} />}
                          placeholder='E-mail'
                          type='email'
                          label='E-mail'
                          {...field}
                          error={formFields.formState.errors.email?.message}
                        />
                      )}
                    />
                  </GridCol>

                  <GridCol span={{ base: 12, sm: 6 }}>
                    <Controller
                      control={formFields.control}
                      name='phone'
                      render={({ field }) => (
                        <TextInput
                          {...field}
                          withAsterisk
                          label='Số điện thoại'
                          leftSection={<IconPhone size={18} stroke={1.5} />}
                          placeholder='Số điện thoại'
                          error={formFields.formState.errors.phone?.message}
                        />
                      )}
                    />
                  </GridCol>

                  <GridCol span={{ base: 12, sm: 6 }}>
                    <Controller
                      control={formFields.control}
                      name='password'
                      render={({ field }) => (
                        <PasswordInput
                          label='Mật khẩu'
                          withAsterisk
                          leftSection={<IconKey size={18} stroke={1.5} />}
                          placeholder='Nhập mật khẩu'
                          {...field}
                          error={formFields.formState.errors.password?.message}
                        />
                      )}
                    />
                  </GridCol>

                  <GridCol span={12}>
                    <Button
                      type='button'
                      variant='transparent'
                      size='xs'
                      px={0}
                      onClick={() => (openedShowmore ? closeShowmore() : openShowmore())}
                      rightSection={openedShowmore ? <IconChevronUp size={16} /> : <IconChevronDown size={16} />}
                    >
                      {openedShowmore ? 'Ẩn thông tin bổ sung' : 'Khai báo thêm thông tin (không bắt buộc)'}
                    </Button>
                  </GridCol>

                  <GridCol span={12} py={0}>
                    <Collapse in={openedShowmore}>
                      <Grid w={'100%'} pt='xs'>
                        <GridCol span={{ base: 12, sm: 6 }}>
                          <Controller
                            control={formFields.control}
                            name='dateOfBirth'
                            render={({ field }) => {
                              const dateValue = field.value ? new Date(field.value) : null;
                              return (
                                <DateTimePicker
                                  valueFormat='DD-MM-YYYY'
                                  leftSection={<IconCalendar size={18} stroke={1.5} />}
                                  dropdownType='modal'
                                  label='Năm sinh'
                                  placeholder='Chọn năm sinh'
                                  {...field}
                                  value={dateValue}
                                />
                              );
                            }}
                          />
                        </GridCol>

                        <GridCol span={{ base: 12, sm: 6 }}>
                          <Controller
                            control={formFields.control}
                            name='gender'
                            render={({ field }) => (
                              <Select
                                label='Giới tính'
                                searchable
                                placeholder='Giới tính'
                                {...field}
                                data={[
                                  { value: 'MALE', label: 'Nam' },
                                  { value: 'FEMALE', label: 'Nữ' },
                                  { value: 'OTHER', label: 'Khác' }
                                ]}
                              />
                            )}
                          />
                        </GridCol>

                        <GridCol span={12}>
                          <AddressSection />
                        </GridCol>
                      </Grid>
                    </Collapse>
                  </GridCol>

                  <GridCol span={12} className='flex justify-end'>
                    <Link href={'/dang-nhap'}>
                      <Text
                        fw={700}
                        className='cursor-pointer text-mainColor hover:text-subColor dark:text-dark-text dark:hover:text-mainColor'
                        size='sm'
                      >
                        Bạn đã có tài khoản?
                      </Text>
                    </Link>
                  </GridCol>

                  <GridCol span={12}>
                    <Button
                      disabled={!formFields.formState.isDirty}
                      loading={formFields.formState.isSubmitting || mutationRequestOtp.isPending}
                      type='submit'
                      fullWidth
                      size='md'
                    >
                      ĐĂNG KÍ
                    </Button>
                  </GridCol>
                </Grid>
              </Card.Section>
            </Card>
          </Center>
        </form>
      </FormProvider>

      <OtpModal
        opened={opened}
        onClose={close}
        email={formFields.getValues('email')}
        timeExpiredMinutes={3}
        type={'EMAIL_VERIFICATION'}
        onHandle={async (email, otp) =>
          await mutationVerifyOtpByEmail.mutateAsync({ email, otp, type: 'EMAIL_VERIFICATION' })
        }
      />
    </>
  );
}
