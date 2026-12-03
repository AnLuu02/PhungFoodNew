import { Box, Button, Group, SimpleGrid } from '@mantine/core';
import { IconArrowRight } from '@tabler/icons-react';
import Link from 'next/link';
import Reveal from '~/components/common/reveal';
import { SectionHeading } from '~/components/common/section-heading';
import { CardFeaturedOffer } from '~/components/web/cards/card-featured-offer';
import { toNumber } from '~/lib/utils/number';
import { ProductSafe } from '~/shared';

export const SectionMenuHighlights = ({ products }: { products: ProductSafe[] }) => {
  return (
    <Reveal z={40}>
      <Box>
        <Group justify='space-between' align='end' mb={32}>
          <SectionHeading
            index='05'
            title='Những món khiến khách nhớ đến'
            description='Một vài lựa chọn nổi bật giúp khách mới dễ bắt đầu và khách cũ luôn có lý do quay lại.'
          />

          <Button component={Link} href='/thuc-don' rightSection={<IconArrowRight size={17} />} visibleFrom='md'>
            Xem tất cả món
          </Button>
        </Group>

        <SimpleGrid cols={{ base: 1, md: 2 }} spacing='xl'>
          {products &&
            products.slice(0, 2).map(item => {
              const price = toNumber(item?.price, 0);
              const discount = toNumber(item?.discount, 0);
              return (
                <CardFeaturedOffer
                  key={item?.id}
                  bestDeal={{
                    id: item.id,
                    image: item.thumbnailUrl || '/images/jpg/empty-300x240.jpg',
                    name: item.name ?? 'Đang cập nhật',
                    price: price - discount,
                    oldPrice: price,
                    sold: item?.soldQuantity ?? 0,
                    tag: item?.tag ?? 'Đang cập nhật'
                  }}
                />
              );
            })}
        </SimpleGrid>
      </Box>
    </Reveal>
  );
};
