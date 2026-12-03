'use client';
import { Box } from '@mantine/core';
import { useEffect } from 'react';
import HeaderMenu from '~/app/(web)/thuc-don/components/header-menu';
import { MenuList } from '~/app/(web)/thuc-don/components/menu-list';
import { useProductSearchParams } from '~/components/hooks/use-product-filter';
import { ListPaginationResult, ProductSafe } from '~/shared';
import { api } from '~/trpc/react';

export default function MenuSection() {
  const queryParams = useProductSearchParams();
  const { data, isLoading } = api.Product.list.useQuery(queryParams);

  const utils = api.useUtils();
  useEffect(() => {
    if (data?.pagination?.hasNext) {
      void utils.Product.list.prefetch({ ...queryParams, page: Number(queryParams?.page || 1) + 1 });
    }
  }, [queryParams.page]);

  return (
    <Box pos={'relative'}>
      <HeaderMenu totalProducts={data?.pagination?.totalFilter || 0} isLoading={isLoading} />
      <MenuList responseData={data as ListPaginationResult<ProductSafe>} isLoading={isLoading} />
    </Box>
  );
}
