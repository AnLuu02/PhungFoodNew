// import { defaultShouldDehydrateQuery, QueryClient } from '@tanstack/react-query';
// import SuperJSON from 'superjson';

// export const createQueryClient = () =>
//   new QueryClient({
//     defaultOptions: {
//       queries: {
//         refetchOnWindowFocus: false,
//         staleTime: 30 * 1000
//       },
//       dehydrate: {
//         serializeData: SuperJSON.serialize,
//         shouldDehydrateQuery: query => defaultShouldDehydrateQuery(query) || query.state.status === 'pending'
//       },
//       hydrate: {
//         deserializeData: SuperJSON.deserialize
//       }
//     }
//   });

import { defaultShouldDehydrateQuery, MutationCache, QueryCache, QueryClient } from '@tanstack/react-query';
import { TRPCClientError } from '@trpc/client';
import SuperJSON from 'superjson';

const isUnauthorizedError = (error: unknown): boolean => {
  return error instanceof TRPCClientError && error.data?.code === 'UNAUTHORIZED';
};

const handleAuthRedirect = (error: unknown) => {
  if (typeof window !== 'undefined' && isUnauthorizedError(error)) {
    if (window.location.pathname !== '/dang-nhap') {
      window.location.href = '/dang-nhap';
    }
  }
};

export const createQueryClient = () =>
  new QueryClient({
    queryCache: new QueryCache({
      onError: handleAuthRedirect
    }),
    mutationCache: new MutationCache({
      onError: handleAuthRedirect
    }),
    defaultOptions: {
      queries: {
        refetchOnWindowFocus: false,
        staleTime: 30 * 1000,
        retry: (failureCount, error) => {
          if (isUnauthorizedError(error)) return false;
          return failureCount < 3;
        }
      },
      dehydrate: {
        serializeData: SuperJSON.serialize,
        shouldDehydrateQuery: query => defaultShouldDehydrateQuery(query) || query.state.status === 'pending'
      },
      hydrate: {
        deserializeData: SuperJSON.deserialize
      }
    }
  });
