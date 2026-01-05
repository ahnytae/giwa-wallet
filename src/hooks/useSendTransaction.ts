import { useMutation, useQueryClient } from '@tanstack/react-query';
import { web3Service } from '../services/web3';
import type { SendTransactionParams } from '../types';

export const useSendTransaction = (address: string | null) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (params: SendTransactionParams) => {
      if (!address) {
        throw new Error('지갑이 연결되어 있지 않습니다.');
      }
      return await web3Service.sendTransaction(address, params);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['balance'] });
      queryClient.invalidateQueries({ queryKey: ['tokens'] });
      queryClient.invalidateQueries({ queryKey: ['transactions'] });
    },
  });
};
