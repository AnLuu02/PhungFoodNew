'use client';

import { useSession } from 'next-auth/react';
import { useEffect } from 'react';
import { FavouriteFoodSafe, ListPaginationResult } from '~/shared';
import { useFavoriteStore } from '~/stores/favorite.store';
import { api } from '~/trpc/react';

export function FavoriteProvider({ favourites }: { favourites?: ListPaginationResult<FavouriteFoodSafe> }) {
  const { data: session } = useSession();

  const userId = session?.user?.id;

  const hydrate = useFavoriteStore(state => state.hydrate);

  const queryInput = {
    keys: userId ? [userId] : [],
    isAll: true,
    view: 'safe' as const,
    sort: []
  };

  const { data } = api.FavouriteFood.list.useQuery(queryInput, {
    enabled: !!userId,
    ...(favourites ? { initialData: favourites } : {})
  });

  const utils = api.useUtils();

  useEffect(() => {
    if (!userId) return;
    if (!data) return;

    const ff = (data?.items ?? []) as FavouriteFoodSafe[];

    hydrate(ff.map(item => item.product?.id));

    void utils.FavouriteFood.list.prefetch(queryInput);
  }, [data, userId]);

  return null;
}
