import { useQuery } from '@tanstack/react-query';
import { giwaApi } from '../services/api';

export const useTokens = (address: string | null, includeNative = true) => {
  return useQuery({
    queryKey: ['tokens', address, includeNative],
    queryFn: async () => {
      if (!address) {
        throw new Error('주소가 없습니다.');
      }

      if (includeNative) {
        return await giwaApi.getTokensWithNative(address);
      } else {
        return await giwaApi.getTokens(address);
      }
    },
    enabled: !!address,
    refetchInterval: 15000,
    staleTime: 10000,
    retry: 1,
  });
};
