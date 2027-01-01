'use client';

import {
  Badge,
  Button,
  Card,
  ColorInput,
  Group,
  JsonInput,
  NumberInput,
  Select,
  Stack,
  Switch,
  Tabs,
  Text,
  TextInput,
  Title
} from '@mantine/core';
import Link from 'next/link';
import { useState } from 'react';
import {
  CMS_SECTION_LABELS,
  CMS_SECTION_TYPES,
  cmsStyleSchema,
  type CmsSectionTypeValue,
  type CmsStyle
} from '~/shared';
import { api } from '~/trpc/react';

export default function AdminCmsPageDetail({ params }: { params: { pageId: string } }) {
  const utils = api.useUtils();
  const { data: page, isLoading } = api.cms.getPageById.useQuery({ id: params.pageId });

  const createSection = api.cms.createSection.useMutation({
    onSuccess: () => {
      setNewName('');
      setNewCode('');
      utils.cms.getPageById.invalidate({ id: params.pageId });
    }
  });
  const updateSection = api.cms.updateSection.useMutation({
    onSuccess: () => {
      setEditingId(null);
      utils.cms.getPageById.invalidate({ id: params.pageId });
    }
  });
  const deleteSection = api.cms.deleteSection.useMutation({
    onSuccess: () => utils.cms.getPageById.invalidate({ id: params.pageId })
  });

  const [newName, setNewName] = useState('');
  const [newCode, setNewCode] = useState('');
  const [newType, setNewType] = useState<CmsSectionTypeValue>('SINGLE_BANNER');

  const [editingId, setEditingId] = useState<string | null>(null);
  const [contentStr, setContentStr] = useState('{}');
  const [styleState, setStyleState] = useState<CmsStyle>(() => cmsStyleSchema.parse({}));
  const [errorMsg, setErrorMsg] = useState('');

  if (isLoading) return <Text p='md'>Đang tải dữ liệu...</Text>;
  if (!page) return <Text p='md'>Không tìm thấy trang.</Text>;

  const publicUrl = page.slug === 'home' ? '/' : `/${page.slug}`;

  return (
    <Stack gap='lg' p='md'>
      <Group justify='space-between'>
        <div>
          <Button component={Link} href='/admin/cms' variant='subtle' size='xs' px={0}>
            ← Quay lại danh sách trang
          </Button>
          <Title order={2}>{page.title}</Title>
        </div>
        <Button component={Link} href={publicUrl} target='_blank' variant='default'>
          Xem trang thực tế
        </Button>
      </Group>

      {/* Form thêm section mới */}
      <Card withBorder radius='md' p='md'>
        <Group align='flex-end' wrap='wrap'>
          <TextInput
            label='Tên section'
            placeholder='vd: Banner khuyến mãi'
            value={newName}
            onChange={e => setNewName(e.currentTarget.value)}
            style={{ flex: 1, minWidth: 180 }}
          />
          <TextInput
            label='Mã code (duy nhất)'
            placeholder='vd: home_promo_1'
            value={newCode}
            onChange={e => setNewCode(e.currentTarget.value)}
            style={{ flex: 1, minWidth: 160 }}
          />
          <Select
            label='Loại layout'
            data={CMS_SECTION_TYPES.map(t => ({ value: t, label: CMS_SECTION_LABELS[t] }))}
            value={newType}
            onChange={v => v && setNewType(v as CmsSectionTypeValue)}
            style={{ minWidth: 220 }}
          />
          <Button
            loading={createSection.isPending}
            onClick={() => {
              if (!newName || !newCode) return;
              createSection.mutate({
                pageId: page.id,
                name: newName,
                code: newCode,
                type: newType
              });
            }}
          >
            + Thêm section
          </Button>
        </Group>
      </Card>

      {/* Danh sách sections */}
      <Stack gap='md'>
        {page.sections.map(section => {
          const isEditing = editingId === section.id;

          return (
            <Card key={section.id} withBorder radius='md' p='md'>
              <Group justify='space-between' wrap='wrap'>
                <div>
                  <Group gap='xs'>
                    <Text fw={600}>{section.name}</Text>
                    <Badge variant='outline' size='sm'>
                      {CMS_SECTION_LABELS[section.type as CmsSectionTypeValue] ?? section.type}
                    </Badge>
                  </Group>
                  <Text size='xs' c='dimmed'>
                    Code: {section.code}
                  </Text>
                </div>

                <Group>
                  <NumberInput
                    size='xs'
                    w={75}
                    value={section.sortOrder}
                    onBlur={e =>
                      updateSection.mutate({
                        id: section.id,
                        sortOrder: Number(e.currentTarget.value)
                      })
                    }
                  />
                  <Switch
                    checked={section.isActive}
                    onChange={e =>
                      updateSection.mutate({
                        id: section.id,
                        isActive: e.currentTarget.checked
                      })
                    }
                    label={section.isActive ? 'Hiện' : 'Ẩn'}
                  />
                  <Button
                    size='xs'
                    variant='light'
                    onClick={() => {
                      if (isEditing) {
                        setEditingId(null);
                      } else {
                        setEditingId(section.id);
                        setContentStr(JSON.stringify(section.content, null, 2));
                        setStyleState(cmsStyleSchema.parse(section.style ?? {}));
                        setErrorMsg('');
                      }
                    }}
                  >
                    {isEditing ? 'Đóng' : 'Sửa'}
                  </Button>
                  <Button
                    size='xs'
                    color='red'
                    variant='subtle'
                    onClick={() => deleteSection.mutate({ id: section.id })}
                  >
                    Xóa
                  </Button>
                </Group>
              </Group>

              {isEditing && (
                <Tabs defaultValue='content' mt='md'>
                  <Tabs.List>
                    <Tabs.Tab value='content'>Nội dung</Tabs.Tab>
                    <Tabs.Tab value='style'>Giao diện / Style</Tabs.Tab>
                  </Tabs.List>

                  <Tabs.Panel value='content' pt='md'>
                    <JsonInput
                      label='Dữ liệu nội dung (JSON)'
                      validationError='JSON không hợp lệ'
                      formatOnBlur
                      autosize
                      minRows={6}
                      value={contentStr}
                      onChange={setContentStr}
                    />
                  </Tabs.Panel>

                  <Tabs.Panel value='style' pt='md'>
                    <Stack gap='sm'>
                      <Switch
                        label='Dùng màu từ Theme chung'
                        checked={styleState.useGlobalTheme}
                        onChange={e =>
                          setStyleState({
                            ...styleState,
                            useGlobalTheme: e.currentTarget.checked
                          })
                        }
                      />
                      {!styleState.useGlobalTheme && (
                        <Group grow>
                          <ColorInput
                            label='Màu nền'
                            value={styleState.backgroundColor ?? '#FFFFFF'}
                            onChange={v => setStyleState({ ...styleState, backgroundColor: v })}
                          />
                          <ColorInput
                            label='Màu chữ'
                            value={styleState.textColor ?? '#111827'}
                            onChange={v => setStyleState({ ...styleState, textColor: v })}
                          />
                        </Group>
                      )}
                      <Group grow>
                        <Select
                          label='Khoảng cách trên/dưới (Padding Y)'
                          data={['none', 'sm', 'md', 'lg', 'xl']}
                          value={styleState.paddingY}
                          onChange={v =>
                            v &&
                            setStyleState({
                              ...styleState,
                              paddingY: v as CmsStyle['paddingY']
                            })
                          }
                        />
                        <Select
                          label='Độ rộng khung'
                          data={['narrow', 'normal', 'wide', 'full']}
                          value={styleState.containerWidth}
                          onChange={v =>
                            v &&
                            setStyleState({
                              ...styleState,
                              containerWidth: v as CmsStyle['containerWidth']
                            })
                          }
                        />
                        <Select
                          label='Bố cục'
                          data={['left', 'right', 'center']}
                          value={styleState.layoutVariant}
                          onChange={v =>
                            v &&
                            setStyleState({
                              ...styleState,
                              layoutVariant: v as CmsStyle['layoutVariant']
                            })
                          }
                        />
                        <Select
                          label='Bo góc'
                          data={['none', 'sm', 'md', 'lg']}
                          value={styleState.borderRadius}
                          onChange={v =>
                            v &&
                            setStyleState({
                              ...styleState,
                              borderRadius: v as CmsStyle['borderRadius']
                            })
                          }
                        />
                      </Group>
                    </Stack>
                  </Tabs.Panel>

                  {errorMsg && (
                    <Text c='red' size='xs' mt='xs'>
                      {errorMsg}
                    </Text>
                  )}

                  <Group justify='flex-end' mt='md'>
                    <Button
                      loading={updateSection.isPending}
                      onClick={() => {
                        try {
                          const parsedContent = JSON.parse(contentStr);
                          setErrorMsg('');
                          updateSection.mutate(
                            {
                              id: section.id,
                              content: parsedContent,
                              style: styleState
                            },
                            { onError: err => setErrorMsg(err.message) }
                          );
                        } catch {
                          setErrorMsg('Dữ liệu JSON không hợp lệ.');
                        }
                      }}
                    >
                      Lưu thay đổi
                    </Button>
                  </Group>
                </Tabs>
              )}
            </Card>
          );
        })}
      </Stack>
    </Stack>
  );
}
