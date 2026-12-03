'use client';
import { Button, Tooltip } from '@mantine/core';
import { IconHeart, IconHeartFilled } from '@tabler/icons-react';
import { useSession } from 'next-auth/react';
import { memo, useCallback, useMemo } from 'react';
import { useFavorite } from '~/components/hooks/use-favorite';
import { NotifyError } from '~/lib/helpers/ui/toast';
import { FavouriteFoodSafe, ProductSafe } from '~/shared';
import { useFavoriteStore } from '~/stores/favorite.store';
import { api } from '~/trpc/react';
const ButtonToggleLike = ({ product, isLiked }: { product: ProductSafe; isLiked?: boolean }) => {
  const { data: session } = useSession();
  const toggle = useFavoriteStore(state => state.toggle);
  const utils = api.useUtils();

  const userId = session?.user?.id;
  const productId = product?.id;

  const _isLiked = typeof isLiked !== 'undefined' ? isLiked : useFavorite(product?.id);

  const queryInput = useMemo(
    () => ({
      keys: userId ? [userId] : [],
      isAll: true,
      view: 'safe' as const,
      sort: []
    }),
    [userId]
  );

  const mutationToggleLike = api.FavouriteFood.toggle.useMutation({
    onMutate: async newState => {
      toggle(newState.productId);
      await utils.FavouriteFood.list.cancel(queryInput);

      utils.FavouriteFood.list.setData(queryInput, oldState => {
        const newProductLiked = { product } as FavouriteFoodSafe;

        if (!oldState) return { items: [newProductLiked] };

        const isExisted = oldState.items.some(({ product }) => product.id === newState.productId);

        return isExisted
          ? { items: oldState.items.filter(({ product }) => product.id !== newState.productId) }
          : { items: [...oldState.items, newProductLiked] };
      });

      return { queryInput, productId: newState.productId };
    },
    onError: (err, vars, context) => {
      if (context?.productId) {
        toggle(context.productId);
      }
    },
    onSettled: (data, error, variables, context) => {
      if (context?.queryInput) {
        utils.FavouriteFood.list.invalidate(context?.queryInput);
      }
    }
  });

  const handleToggleLike = useCallback(async () => {
    if (!userId) {
      NotifyError('Oops! ᓚᘏᗢ ', 'Đăng nhập để lưu trữ sản phẩm yêu thích.');
      return;
    }
    mutationToggleLike.mutateAsync({ productId, userId });
  }, [productId, userId, mutationToggleLike]);

  if (!productId) return;

  return (
    <Button
      className={`flex items-center justify-center rounded-full text-mainColor hover:text-subColor`}
      size='xs'
      variant='default'
      w={30}
      h={30}
    >
      {_isLiked ? (
        <Tooltip label='Xóa khỏi yêu thích'>
          <IconHeartFilled onClick={handleToggleLike} />
        </Tooltip>
      ) : (
        <Tooltip label='Thêm vào yêu thích'>
          <IconHeart onClick={handleToggleLike} />
        </Tooltip>
      )}
    </Button>
  );
};
export default memo(ButtonToggleLike);
