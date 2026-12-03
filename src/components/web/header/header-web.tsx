import { BreadcrumbsComponent } from '~/components/breadcrumbs/breadcrumbs';
import Header2 from '~/components/web/header/sections/header-second';
import Header3 from '~/components/web/header/sections/header-third';
import { api, HydrateClient } from '~/trpc/server';

const HeaderWeb = async () => {
  await Promise.all([
    api.SubCategory.list.prefetch({ isAll: true, sort: [], view: 'detail' }),
    api.Category.list.prefetch({ isAll: true, sort: [], view: 'detail' })
  ]);
  return (
    <HydrateClient>
      <Header2 />
      <Header3 />
      <BreadcrumbsComponent />
    </HydrateClient>
  );
};

export default HeaderWeb;
