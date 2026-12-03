import { Center, Grid, GridCol } from '@mantine/core';
import { Metadata } from 'next';
import { NewsFeed } from '~/app/(web)/tin-tuc/components/news-feed';
import { NewsList } from '~/app/(web)/tin-tuc/components/news-list';
import CustomPagination from '~/components/common/pagination';
import { TOP_POSITION_STICKY } from '~/shared/constants/common.constants';
import { api } from '~/trpc/server';
export const dynamic = 'force-static';
export const metadata: Metadata = {
  title: 'Tin tức - Món ngon miền Tây',
  description: 'Chia sẻ kiến thức ẩm thực, mẹo nấu ăn và câu chuyện món ngon miền Tây tại blog Phụng Food.'
};
const News = async () => {
  const [news, _] = await Promise.all([
    api.News.fetchNews({
      page: 1,
      limit: 5,
      s: ''
    }),
    api.News.fetchNews.prefetch({
      page: 2,
      limit: 5,
      s: ''
    })
  ]);
  return (
    <Grid>
      <GridCol
        span={{ base: 12, sm: 12, md: 8, lg: 9 }}
        order={{ base: 2, sm: 2, md: 1, lg: 1 }}
        className='h-fit animate-fadeUp'
      >
        <NewsList initData={news} />
        <Center mt={'xl'}>
          <CustomPagination totalPages={news?.pagination?.totalPage} />
        </Center>
      </GridCol>
      <GridCol
        span={{ base: 12, sm: 12, md: 4, lg: 3 }}
        order={{ base: 1, sm: 1, md: 2, lg: 2 }}
        className='h-fit animate-fadeUp'
        style={{ animationDuration: '1s' }}
        pos={{ base: 'static', sm: 'static', md: 'sticky', lg: 'sticky' }}
        top={{ base: 0, sm: TOP_POSITION_STICKY, md: TOP_POSITION_STICKY, lg: TOP_POSITION_STICKY }}
      >
        <NewsFeed />
      </GridCol>
    </Grid>
  );
};

export default News;
