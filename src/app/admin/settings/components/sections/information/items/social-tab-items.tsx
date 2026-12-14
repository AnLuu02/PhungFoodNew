import { ActionIcon, Card, Group, Stack, Switch, Text, TextInput } from '@mantine/core';
import { IconEdit, IconTrash } from '@tabler/icons-react';
import { Dispatch, SetStateAction, useState } from 'react';
import { Controller, useFormContext } from 'react-hook-form';
import { iconMap } from '~/lib/helpers/ui/generate-social';
import { NotifyError, NotifySuccess } from '~/lib/helpers/ui/toast';
import { SocialSafe } from '~/server/modules/restaurant/socials';
import { StateWithPayload } from '~/shared';
import { api } from '~/trpc/react';

export const SocialTabItem = ({
  item,
  index,
  setOpenedSocial
}: {
  item: SocialSafe;
  index: number;
  setOpenedSocial: Dispatch<SetStateAction<StateWithPayload<SocialSafe>>>;
}) => {
  const { control, reset, getValues } = useFormContext();
  const [loading, setLoading] = useState(false);
  const utils = api.useUtils();
  const mutationUpsert = api.Social.upsertSocial.useMutation({
    onSuccess: () => {
      utils.Restaurant.invalidate();
      reset(getValues());
      setLoading(false);
      NotifySuccess('Chúc mừng bạn đã thao tác thành công');
    },
    onError: err => {
      NotifyError(err.message);
    }
  });
  const handleSaveLocal = async (data: SocialSafe) => {
    if (data) {
      setLoading(true);
      await mutationUpsert.mutateAsync({
        ...data,
        icon: data?.icon ?? undefined,
        restaurantId: data?.restaurantId ?? undefined
      });
    }
  };
  const mutationDelete = api.Social.delete.useMutation({
    onSuccess: () => {
      utils.Restaurant.invalidate();
      setLoading(false);
      NotifySuccess('Chúc mừng bạn đã thao tác thành công');
    },
    onError: err => {
      NotifyError(err.message);
      setLoading(false);
    }
  });

  const handleDelete = async () => {
    setLoading(true);
    await mutationDelete.mutateAsync({
      id: item?.id,
      platform: item?.platform
    });
  };
  const { icon: IconComponent } = iconMap[item?.platform] || {};

  return (
    <>
      <Card withBorder shadow='sm' p='md' className='transition hover:shadow-md'>
        <Group justify='space-between' align='center'>
          <Stack gap={2}>
            <Group align='center' gap={'xs'}>
              {IconComponent && <IconComponent size={24} stroke={1.5} />}
              <Text fw={600}>{item?.label || item?.platform || 'Liên kết'}</Text>
            </Group>
            <Text size='sm' c='dimmed'>
              {item?.pattern?.replace('{value}', item?.value || '') || item?.value}
            </Text>
          </Stack>

          <Group gap='xs'>
            <Controller
              control={control}
              name={`socials.${index}.id`}
              render={({ field, fieldState }) => (
                <TextInput {...field} className='hidden' error={fieldState.error?.message} />
              )}
            />
            <Controller
              control={control}
              name={`socials.${index}.isActive`}
              render={({ field }) => (
                <Group align='center' gap={'xs'}>
                  <Text size='sm' fw={700}>
                    {field.value ? 'Hiển thị' : 'Ẩn'}
                  </Text>
                  <Switch
                    size='md'
                    checked={field.value}
                    disabled={loading}
                    onChange={e => {
                      field.onChange(e.currentTarget.checked);
                      handleSaveLocal({ ...item, isActive: e.currentTarget.checked });
                    }}
                  />
                </Group>
              )}
            />
            <ActionIcon
              variant='subtle'
              color='blue'
              aria-label='Sửa'
              title='Sửa'
              onClick={() => setOpenedSocial({ isOpened: true, item })}
            >
              <IconEdit size={20} />
            </ActionIcon>
            <ActionIcon
              variant='subtle'
              color='red'
              loading={loading}
              onClick={handleDelete}
              aria-label='Xóa'
              title='Xóa'
            >
              <IconTrash size={20} />
            </ActionIcon>
          </Group>
        </Group>
      </Card>
    </>
  );
};
