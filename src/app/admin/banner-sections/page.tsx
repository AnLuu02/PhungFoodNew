'use client';

import {
  ActionIcon,
  Badge,
  Box,
  Button,
  Group,
  Image,
  Menu,
  Paper,
  Select,
  Stack,
  Table,
  Text,
  TextInput,
  Title,
  Tooltip
} from '@mantine/core';
import {
  IconCopy,
  IconDotsVertical,
  IconEdit,
  IconLayersIntersect,
  IconPhoto,
  IconPlus,
  IconRefresh,
  IconSearch,
  IconToggleLeft,
  IconToggleRight,
  IconTrash
} from '@tabler/icons-react';
import { useRouter } from 'next/navigation';
import { useMemo, useState } from 'react';
import LoadingSpiner from '~/components/loading/loading-spinner';
import { NotifyError } from '~/lib/helpers/ui/toast';
import { formatDateViVN } from '~/lib/utils/format';
import { BannerSectionDetail, BannerSectionInput, BannerSectionType } from '~/shared';
import { api } from '~/trpc/react';

const TYPE_OPTIONS: { value: BannerSectionType; label: string }[] = [
  { value: BannerSectionType.SINGLE_BANNER, label: 'Banner đơn' },
  { value: BannerSectionType.CAROUSEL, label: 'Băng chuyền' },
  { value: BannerSectionType.GRID, label: 'Dạng lưới' },
  { value: BannerSectionType.HERO_SPLIT, label: 'Dạng chia đôi' },
  { value: BannerSectionType.MIX, label: 'Dạng hỗn hợp' }
];

function getTypeLabel(type: BannerSectionType) {
  return TYPE_OPTIONS.find(item => item.value === type)?.label || type;
}

export default function BannerSectionsPage() {
  const router = useRouter();

  const { data, isLoading } = api.Banner.list.useQuery({ view: 'detail', isAll: true });

  const banners = (data?.items ?? []) as BannerSectionDetail[];

  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState<string | null>(null);

  const filteredBanners = useMemo(() => {
    const keyword = search.toLowerCase().trim();

    return banners.filter(item => {
      const title = item.title?.toLowerCase() ?? '';
      const code = item.code?.toLowerCase() ?? '';

      const matchesSearch = !keyword || title.includes(keyword) || code.includes(keyword);
      const matchesType = !typeFilter || item.type === typeFilter;
      const matchesStatus =
        !statusFilter ||
        (statusFilter === 'ACTIVE' && item.isActive) ||
        (statusFilter === 'INACTIVE' && !item.isActive);

      return matchesSearch && matchesType && matchesStatus;
    });
  }, [banners, search, typeFilter, statusFilter]);

  const activeCount = useMemo(() => banners.filter(item => item.isActive).length, [banners]);

  const handleCreate = () => {
    router.push('/admin/banner-sections/new');
  };

  const handleEdit = (id: string) => {
    router.push(`/admin/banner-sections/${id}`);
  };

  const utils = api.useUtils();

  const mutationCraete = api.Banner.upsertBanner.useMutation({
    onSuccess: () => {
      utils.Banner.list.invalidate();
    },
    onError: e => {
      NotifyError(e?.message ?? 'Oops! Đã có lỗi không mong muốn xảy ra.');
    }
  });

  const mutationSetStatus = api.Banner.setStatusBanner.useMutation({
    onSuccess: () => {
      utils.Banner.list.invalidate();
    },
    onError: e => {
      NotifyError(e?.message ?? 'Oops! Đã có lỗi không mong muốn xảy ra.');
    }
  });

  const handleDuplicate = async (item: BannerSectionInput) => {
    // TODO: Gọi API nhân bản BannerSection và toàn bộ BannerItem.
    // API trả về ID mới rồi điều hướng đến trang chỉnh sửa.
    const result = await mutationCraete.mutateAsync(item);
    if (result?.metaData?.after?.id) {
      window.location.href = `/admin/banner-sections/${result?.metaData?.after?.id}`;
    }
  };

  const handleToggleStatus = async (id: string, isActive: boolean) => {
    // TODO: Gọi mutation cập nhật isActive.
    await mutationSetStatus.mutateAsync({ id, isActive });
  };

  const handleDelete = (id: string) => {
    // TODO: Thêm hộp thoại xác nhận trước khi xóa.
    // TODO: Gọi API xóa BannerSection.
    if (!window.confirm('Bạn có chắc muốn xóa mẫu banner này?')) return;
  };

  const handleResetFilters = () => {
    setSearch('');
    setTypeFilter(null);
    setStatusFilter(null);
  };

  if (isLoading) return <LoadingSpiner />;

  return (
    <Box>
      <Stack gap='lg'>
        <Group justify='space-between' align='center'>
          <Box>
            <Group gap='sm'>
              <Title order={2} size='h3'>
                Mẫu banner
              </Title>

              <Badge variant='light'>{banners.length} mẫu</Badge>
            </Group>

            <Text size='sm' c='dimmed' mt={5}>
              Quản lý các nhóm banner, chiến dịch và nội dung hiển thị.
            </Text>
          </Box>

          <Button leftSection={<IconPlus size={17} />} onClick={handleCreate}>
            Tạo mẫu mới
          </Button>
        </Group>

        <div className='grid grid-cols-1 gap-3 sm:grid-cols-3'>
          <Paper withBorder radius='md' p='md'>
            <Group justify='space-between'>
              <Box>
                <Text size='xs' c='dimmed'>
                  Tổng số mẫu
                </Text>
                <Title order={3} mt={5}>
                  {banners.length}
                </Title>
              </Box>

              <IconLayersIntersect size={25} className='text-blue-500' />
            </Group>
          </Paper>

          <Paper withBorder radius='md' p='md'>
            <Group justify='space-between'>
              <Box>
                <Text size='xs' c='dimmed'>
                  Đang hoạt động
                </Text>
                <Title order={3} mt={5}>
                  {activeCount}
                </Title>
              </Box>

              <IconToggleRight size={25} className='text-green-500' />
            </Group>
          </Paper>

          <Paper withBorder radius='md' p='md'>
            <Group justify='space-between'>
              <Box>
                <Text size='xs' c='dimmed'>
                  Ngưng hoạt động
                </Text>
                <Title order={3} mt={5}>
                  {banners.length - activeCount}
                </Title>
              </Box>

              <IconToggleLeft size={25} className='text-gray-500' />
            </Group>
          </Paper>
        </div>

        <Paper withBorder radius='lg' p='md'>
          <div className='grid grid-cols-1 gap-3 md:grid-cols-[minmax(200px,1fr)_200px_180px_auto]'>
            <TextInput
              placeholder='Tìm theo tiêu đề hoặc mã...'
              leftSection={<IconSearch size={16} />}
              value={search}
              onChange={event => setSearch(event.currentTarget.value)}
            />

            <Select
              placeholder='Tất cả loại'
              data={TYPE_OPTIONS}
              clearable
              value={typeFilter}
              onChange={setTypeFilter}
            />

            <Select
              placeholder='Tất cả trạng thái'
              data={[
                { value: 'ACTIVE', label: 'Đang hoạt động' },
                { value: 'INACTIVE', label: 'Ngưng hoạt động' }
              ]}
              clearable
              value={statusFilter}
              onChange={setStatusFilter}
            />

            <Button variant='default' leftSection={<IconRefresh size={16} />} onClick={handleResetFilters}>
              Đặt lại
            </Button>
          </div>
        </Paper>

        <Paper withBorder radius='lg' className='overflow-hidden'>
          <Group justify='space-between' p='md'>
            <Box>
              <Text fw={650} size='sm'>
                Tất cả mẫu banner
              </Text>
              <Text size='xs' c='dimmed' mt={3}>
                Danh sách các cấu hình banner đã tạo.
              </Text>
            </Box>

            <Badge variant='transparent'>{filteredBanners.length} kết quả</Badge>
          </Group>

          <Box className='overflow-x-auto'>
            <Table verticalSpacing='md' horizontalSpacing='md' highlightOnHover miw={880}>
              <Table.Thead>
                <Table.Tr>
                  <Table.Th>Mẫu banner</Table.Th>
                  <Table.Th>Loại</Table.Th>
                  <Table.Th>Số lượng mục</Table.Th>
                  <Table.Th>Phạm vi</Table.Th>
                  <Table.Th>Lịch hiển thị</Table.Th>
                  <Table.Th>Trạng thái</Table.Th>
                  <Table.Th>Cập nhật</Table.Th>
                  <Table.Th />
                </Table.Tr>
              </Table.Thead>

              <Table.Tbody>
                {filteredBanners.map(item => {
                  const items = item.items ?? [];
                  const representItem = items.length > 0 ? items[0] : null;
                  const activeItemCount = items.filter((sub: any) => sub.isActive !== false).length;
                  const startsAtText = formatDateViVN(representItem?.startsAt);
                  const endsAtText = formatDateViVN(representItem?.endsAt);
                  const updatedAtText = formatDateViVN(item.updatedAt);

                  return (
                    <Table.Tr key={item.id}>
                      <Table.Td>
                        <Group gap='sm' wrap='nowrap' className='min-w-[230px]'>
                          {representItem?.thumbnailUrl ? (
                            <Image
                              src={representItem.thumbnailUrl}
                              alt={item.title ?? `Ảnh thu nhỏ ${item.code}`}
                              w={76}
                              h={54}
                              radius='md'
                              fit='cover'
                            />
                          ) : (
                            <Box
                              w={76}
                              h={54}
                              className='flex shrink-0 items-center justify-center rounded-md border border-dashed border-gray-300 bg-gray-50 text-gray-400'
                            >
                              <IconPhoto size={20} />
                            </Box>
                          )}

                          <Box style={{ minWidth: 0 }}>
                            <Text
                              fw={600}
                              size='sm'
                              lineClamp={1}
                              className='cursor-pointer hover:text-blue-600'
                              onClick={() => handleEdit(item.id)}
                            >
                              {item.title || 'Chưa đặt tiêu đề'}
                            </Text>

                            <Text size='xs' c='dimmed' mt={4}>
                              {item.code}
                            </Text>
                          </Box>
                        </Group>
                      </Table.Td>

                      <Table.Td>
                        <Badge variant='light' color='blue'>
                          {getTypeLabel(item.type)}
                        </Badge>
                      </Table.Td>

                      <Table.Td>
                        <Text size='sm' fw={550}>
                          {item._count?.items ?? items.length} mục
                        </Text>

                        <Text size='xs' c='dimmed'>
                          {activeItemCount} đang hiển thị
                        </Text>
                      </Table.Td>

                      <Table.Td>
                        <Text size='sm'>{item.restaurant?.name ?? 'Nhà hàng'}</Text>
                      </Table.Td>

                      <Table.Td>
                        {startsAtText || endsAtText ? (
                          <Box className='min-w-[140px]'>
                            <Text size='xs'>{startsAtText || 'Không giới hạn bắt đầu'}</Text>
                            <Text size='xs' c='dimmed'>
                              → {endsAtText || 'Không giới hạn kết thúc'}
                            </Text>
                          </Box>
                        ) : (
                          <Text size='xs' c='dimmed'>
                            Không có lịch
                          </Text>
                        )}
                      </Table.Td>

                      <Table.Td>
                        <Badge color={item.isActive ? 'green' : 'gray'} variant='light'>
                          {item.isActive ? 'Đang hoạt động' : 'Ngưng hoạt động'}
                        </Badge>
                      </Table.Td>

                      <Table.Td>
                        <Text size='xs' c='dimmed' className='whitespace-nowrap'>
                          {updatedAtText ?? '-'}
                        </Text>
                      </Table.Td>

                      <Table.Td>
                        <Group gap={4} wrap='nowrap'>
                          <Tooltip label='Chỉnh sửa mẫu'>
                            <ActionIcon variant='subtle' color='blue' onClick={() => handleEdit(item.id)}>
                              <IconEdit size={17} />
                            </ActionIcon>
                          </Tooltip>

                          <Menu position='bottom-end' shadow='md'>
                            <Menu.Target>
                              <ActionIcon variant='subtle' color='gray'>
                                <IconDotsVertical size={17} />
                              </ActionIcon>
                            </Menu.Target>

                            <Menu.Dropdown>
                              <Menu.Item leftSection={<IconEdit size={15} />} onClick={() => handleEdit(item.id)}>
                                Chỉnh sửa mẫu
                              </Menu.Item>

                              <Menu.Item
                                leftSection={<IconCopy size={15} />}
                                onClick={() =>
                                  item?.restaurant?.id &&
                                  handleDuplicate({
                                    ...item,
                                    restaurantId: item?.restaurant?.id
                                  } as any)
                                }
                              >
                                Nhân bản mẫu
                              </Menu.Item>

                              <Menu.Item
                                leftSection={
                                  item.isActive ? <IconToggleLeft size={15} /> : <IconToggleRight size={15} />
                                }
                                onClick={() => handleToggleStatus(item.id, !item.isActive)}
                              >
                                {item.isActive ? 'Tắt hoạt động' : 'Kích hoạt'}
                              </Menu.Item>

                              <Menu.Divider />

                              <Menu.Item
                                color='red'
                                leftSection={<IconTrash size={15} />}
                                onClick={() => handleDelete(item.id)}
                              >
                                Xóa mẫu
                              </Menu.Item>
                            </Menu.Dropdown>
                          </Menu>
                        </Group>
                      </Table.Td>
                    </Table.Tr>
                  );
                })}

                {filteredBanners.length === 0 && (
                  <Table.Tr>
                    <Table.Td colSpan={8}>
                      <Stack align='center' py={40} gap='sm'>
                        <IconPhoto size={32} color='gray' />

                        <Text size='sm' fw={600}>
                          Không có mẫu banner nào
                        </Text>

                        <Text size='xs' c='dimmed'>
                          {banners.length === 0
                            ? 'Chưa có mẫu banner nào được tạo.'
                            : 'Không tìm thấy mẫu banner phù hợp với bộ lọc hiện tại.'}
                        </Text>

                        {banners.length === 0 ? (
                          <Button variant='light' size='xs' onClick={handleCreate}>
                            Tạo mẫu mới
                          </Button>
                        ) : (
                          <Button variant='light' size='xs' onClick={handleResetFilters}>
                            Đặt lại bộ lọc
                          </Button>
                        )}
                      </Stack>
                    </Table.Td>
                  </Table.Tr>
                )}
              </Table.Tbody>
            </Table>
          </Box>
        </Paper>
      </Stack>
    </Box>
  );
}
