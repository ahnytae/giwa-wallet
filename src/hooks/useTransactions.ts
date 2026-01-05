import { useQuery } from '@tanstack/react-query';
import { giwaApi } from '../services/api';

export const useTransactions = (address: string | null, limit = 10) => {
  return useQuery({
    queryKey: ['transactions', address, limit],
    queryFn: async () => {
      if (!address) {
        throw new Error('주소가 없습니다.');
      }
      return await giwaApi.getTransactions(address, limit);
    },
    enabled: !!address,
    refetchInterval: 15000,
    staleTime: 10000,
    retry: 1,
  });
};
