'use client';

import { Badge, Box, Button, Card, Text } from '@mantine/core';
import { IconPlus } from '@tabler/icons-react';
import { Dispatch, SetStateAction, useState } from 'react';
import { UpsertNotificationTemplate } from '~/app/admin/settings/notification/components/modals/upsert-notification-template';
import { getTypeIcon } from '~/app/admin/settings/notification/helpers';
import Empty from '~/components/common/empty';
import { NotifyError, NotifySuccess } from '~/lib/helpers/ui/toast';
import { NotificationTemplateDetail } from '~/server/modules/notification/template';
import { NotificationDetail, NotificationTemplate } from '~/shared';
import { api } from '~/trpc/react';
import { SendNotificationStateProps } from '../../helpers/types';

export const TemplatesTabSection = ({
  setShowSendDialog
}: {
  setShowSendDialog: Dispatch<SetStateAction<SendNotificationStateProps>>;
}) => {
  const { data: notificationTemplateData } = api.NotificationTemplate.list.useQuery({ isAll: true, view: 'detail' });
  const templates = (notificationTemplateData?.items ?? []) as NotificationTemplateDetail[];

  const [loading, setLoading] = useState(false);
  const [showTemplateModal, setshowTemplateModal] = useState<{
    open: boolean;
    typeAction: 'create' | 'update';
    template?: NotificationTemplate;
  }>({
    open: false,
    typeAction: 'create'
  });

  const utils = api.useUtils();

  const mutationDelete = api.NotificationTemplate.delete.useMutation({
    onSuccess: () => {
      utils.NotificationTemplate.invalidate();
      NotifySuccess('Thao tác thành công!');
      setLoading(false);
    },
    onError: e => {
      NotifyError(e.message);
      setLoading(false);
    }
  });

  const handleDeleteNotificationTemplate = async (id: string) => {
    setLoading(true);
    await mutationDelete.mutateAsync(id);
  };

  return (
    <>
      <Card withBorder>
        <Box className='flex items-center justify-between' mb={'md'}>
          <Box>
            <Text fw={700} size='xl'>
              Mẫu thông báo
            </Text>
            <Text size='sm'>Các mẫu được xây dựng sẵn cho các thông báo phổ biến</Text>
          </Box>
          <Button
            leftSection={<IconPlus className='mr-2 h-4 w-4' />}
            onClick={() => setshowTemplateModal({ open: true, typeAction: 'create' })}
          >
            Thêm bản mẫu
          </Button>
        </Box>
        <Box>
          {templates.length > 0 ? (
            <Box className='grid gap-4 md:grid-cols-2'>
              {templates.map(template => (
                <Card withBorder key={template.id} className='cursor-pointer transition-shadow hover:shadow-md'>
                  <Box className='pb-3'>
                    <Box className='flex items-center justify-between'>
                      <Box className='flex items-center gap-2'>
                        {getTypeIcon(template.type)}
                        <Text className='text-lg' fw={700}>
                          {template.name}
                        </Text>
                      </Box>
                      <Badge variant='outline'>{template.category}</Badge>
                    </Box>
                  </Box>
                  <Box className='space-y-3'>
                    <Box>
                      <Text className='text-sm font-medium'>{template.title}</Text>
                      <Text className='text-sm'>{template.message}</Text>
                    </Box>
                    {template?.variables?.length > 0 && (
                      <Box>
                        <Text className='mb-1 text-xs font-medium'>Biến số:</Text>
                        <Box className='flex flex-wrap gap-1'>
                          {template.variables.map((variable, index: number) => (
                            <Badge key={index} className='text-xs'>
                              {`{${variable}}`}
                            </Badge>
                          ))}
                        </Box>
                      </Box>
                    )}
                    <Box className='flex gap-2'>
                      <Button
                        className='w-2/5'
                        onClick={() =>
                          setShowSendDialog({
                            open: true,
                            notification: {
                              title: template.title,
                              message: template.message,
                              type: template.type,
                              templateId: template.id
                            } as NotificationDetail,
                            typeAction: 'template'
                          })
                        }
                      >
                        Sử dụng mẫu
                      </Button>
                      <Button
                        className='w-2/5'
                        onClick={() => setshowTemplateModal({ open: true, typeAction: 'update', template })}
                      >
                        Chỉnh sửa
                      </Button>
                      <Button
                        loading={loading}
                        className='w-1/5'
                        variant='danger'
                        onClick={() => handleDeleteNotificationTemplate(template.id)}
                      >
                        Xóa
                      </Button>
                    </Box>
                  </Box>
                </Card>
              ))}
            </Box>
          ) : (
            <Empty title={'Không tìm thấy kết quả phù hợp./'} content='' hasButton={false} />
          )}
        </Box>
      </Card>

      <UpsertNotificationTemplate
        opened={showTemplateModal.open}
        defaultValues={showTemplateModal.template}
        mode={showTemplateModal.typeAction}
        onClose={() => setshowTemplateModal({ open: false, typeAction: 'create' })}
      />
    </>
  );
};
