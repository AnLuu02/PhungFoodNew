'use client';

import { Badge, Box, Group, Highlight, Table, Text } from '@mantine/core';
import { useSearchParams } from 'next/navigation';
import { useEffect } from 'react';
import { DeleteSubCategoryButton, UpdateSubCategoryButton } from '~/app/admin/category/components/button';
import CustomPagination from '~/components/common/pagination';
import PageSizeSelector from '~/components/common/per-page';
import { ImageIncludeAction } from '~/components/image/image-include-action';
import { CommonSkeleton } from '~/components/loading/loading-skeleton';
import { formatDateViVN } from '~/lib/utils/format';
import { EntityType, ImageType, StatusImageAction, SubCategorySafe } from '~/shared';
import { api } from '~/trpc/react';

export default function TableSubCategory() {
  const searchParams = useSearchParams();
  const s = searchParams.get('s') ?? undefined;
  const status = (searchParams?.get('status') as 'active' | 'inactive') ?? undefined;
  const categoryKey = searchParams?.get('category') ?? undefined;
  const page = searchParams.get('page') || '1';
  const limit = searchParams.get('limit') || '5';
  const { data, isLoading } = api.SubCategory.list.useQuery({
    page: +page,
    limit: +limit,
    search: s,
    filters: { status, categoryKey },
    sort: [],
    view: 'safe'
  });
  const currentItems = (data?.items || []) as SubCategorySafe[];

  const utils = api.useUtils();
  useEffect(() => {
    if (data?.pagination?.hasNext) {
      void utils.SubCategory.list.prefetch({
        page: +page + 1,
        limit: +limit,
        search: s,
        filters: { status, categoryKey },
        sort: [],
        view: 'safe'
      });
    }
  }, [page]);

  return (
    <>
      <Box className={`tableAdmin w-full overflow-x-auto`}>
        <Table striped highlightOnHover withTableBorder withColumnBorders>
          <Table.Thead>
            <Table.Tr>
              <Table.Th>Tên</Table.Th>
              <Table.Th>Ảnh</Table.Th>
              <Table.Th>Thuộc loại</Table.Th>
              <Table.Th>Mô tả</Table.Th>
              <Table.Th>Trạng thái</Table.Th>
              <Table.Th>Ngày tạo</Table.Th>
              <Table.Th>Thao tác</Table.Th>
            </Table.Tr>
          </Table.Thead>

          <Table.Tbody>
            {isLoading ? (
              <Table.Tr>
                <Table.Td colSpan={7}>
                  <CommonSkeleton.Table count={5} />
                </Table.Td>
              </Table.Tr>
            ) : currentItems.length > 0 ? (
              currentItems.map(item => (
                <Table.Tr key={item.id}>
                  <Table.Td className='text-sm'>
                    <Highlight size='sm' highlight={s ?? ''}>
                      {item.name}
                    </Highlight>
                  </Table.Td>
                  <Table.Td className='text-sm'>
                    <ImageIncludeAction
                      key={item.id + item?.image?.id}
                      onSuccess={() => {
                        utils.SubCategory.list.invalidate();
                      }}
                      init={{
                        id: item?.image?.id,
                        type: ImageType.THUMBNAIL,
                        entityType: EntityType.CATEGORY,
                        entityId: item.id,
                        status: StatusImageAction.EXISTING,
                        altText: item?.imageAltText || item?.image?.altText || 'Ảnh mô tả danh mục ' + item?.name,
                        image: {
                          url: item?.image?.url ?? '',
                          publicId: item?.image?.publicId ?? '',
                          status: StatusImageAction.EXISTING
                        }
                      }}
                    />
                  </Table.Td>
                  <Table.Td className='text-sm'>
                    <Highlight size='sm' highlight={s ?? ''}>
                      {item.category?.name}
                    </Highlight>
                  </Table.Td>
                  <Table.Td className='text-sm'>
                    <Highlight size='sm' highlight={s ?? ''}>
                      {item.description || 'Đang cập nhật.'}
                    </Highlight>
                  </Table.Td>
                  <Table.Td className='text-sm'>
                    <Badge p='sm' color={item.isActive ? '#195EFE' : 'red'}>
                      {item.isActive ? 'Hoạt động' : 'Bị cấm'}
                    </Badge>
                  </Table.Td>
                  <Table.Td className='text-sm'>
                    <Text size='sm'> {formatDateViVN(item.createdAt)} </Text>
                  </Table.Td>
                  <Table.Td className='text-sm'>
                    <Group>
                      <UpdateSubCategoryButton subCategory={item} />
                      <DeleteSubCategoryButton id={item.id} />
                    </Group>
                  </Table.Td>
                </Table.Tr>
              ))
            ) : (
              <Table.Tr>
                <Table.Td colSpan={7} className='bg-gray-100 text-center dark:bg-dark-card'>
                  <Text size='md' c='dimmed'>
                    Không có bản ghi phù hợp.
                  </Text>
                </Table.Td>
              </Table.Tr>
            )}
          </Table.Tbody>
        </Table>
      </Box>

      <Group justify='space-between' align='center' my={'md'}>
        <PageSizeSelector />
        <CustomPagination totalPages={data?.pagination?.totalPages || 1} />
      </Group>
    </>
  );
}
