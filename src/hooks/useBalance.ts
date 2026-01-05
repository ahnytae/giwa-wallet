import { useQuery } from '@tanstack/react-query';
import { giwaApi } from '../services/api';

export const useBalance = (address: string | null) => {
  return useQuery({
    queryKey: ['balance', address],
    queryFn: async () => {
      if (!address) {
        throw new Error('주소가 없습니다.');
      }

      return await giwaApi.getBalance(address);
    },
    enabled: !!address,
    refetchInterval: 10000,
    staleTime: 5000,
    retry: 1,
  });
};
