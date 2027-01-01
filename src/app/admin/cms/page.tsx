'use client';

import { Badge, Button, Card, Group, Stack, Switch, Text, Title } from '@mantine/core';
import Link from 'next/link';
import { api } from '~/trpc/react';

export default function AdminCmsPagesPage() {
  const utils = api.useUtils();
  const { data: pages, isLoading } = api.cms.listPages.useQuery();

  const togglePublish = api.cms.togglePagePublish.useMutation({
    onSuccess: () => utils.cms.listPages.invalidate()
  });

  if (isLoading) return <Text p='md'>Đang tải danh sách trang...</Text>;

  return (
    <Stack gap='lg' p='md'>
      <Group justify='space-between'>
        <div>
          <Title order={2}>Quản lý nội dung trang (CMS)</Title>
          <Text c='dimmed' size='sm'>
            Điều khiển hiển thị, nội dung và style cho các trang Landing Page có sẵn
          </Text>
        </div>
      </Group>

      <Stack gap='sm'>
        {pages?.map(page => {
          const publicUrl = page.slug === 'home' ? '/' : `/${page.slug}`;
          return (
            <Card key={page.id} withBorder radius='md' p='md'>
              <Group justify='space-between' wrap='wrap'>
                <div>
                  <Group gap='xs'>
                    <Text fw={600} size='lg'>
                      {page.title}
                    </Text>
                    <Badge variant='light'>{page.slug}</Badge>
                  </Group>
                  <Text size='sm' c='dimmed'>
                    {page._count.sections} sections • Đường dẫn: {publicUrl}
                  </Text>
                </div>

                <Group>
                  <Switch
                    checked={page.isPublished}
                    onChange={e =>
                      togglePublish.mutate({
                        id: page.id,
                        isPublished: e.currentTarget.checked
                      })
                    }
                    label={page.isPublished ? 'Đang bật' : 'Đang tắt'}
                  />
                  <Button component={Link} href={publicUrl} target='_blank' variant='default' size='xs'>
                    Xem trang
                  </Button>
                  <Button component={Link} href={`/admin/cms/${page.id}`} size='xs'>
                    Chỉnh sửa
                  </Button>
                </Group>
              </Group>
            </Card>
          );
        })}
      </Stack>
    </Stack>
  );
}
