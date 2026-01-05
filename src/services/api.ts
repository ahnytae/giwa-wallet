import axios from 'axios';
import type {
  Balance,
  Transaction,
  BlockscoutAddressInfo,
  BlockscoutTransactionsResponse,
  BlockscoutTransaction,
  BlockscoutTokensResponse,
  BlockscoutAddressToken,
  Token,
  TokenTransfer,
  BlockscoutTokenTransfersResponse,
  BlockscoutTokenTransfer
} from '../types';

const GIWA_API_BASE_URL = 'https://sepolia-explorer.giwa.io/api/v2';

const apiClient = axios.create({
  baseURL: GIWA_API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 10000,
});

class APIError extends Error {
  status?: number;
  response?: any;

  constructor(
    message: string,
    status?: number,
    response?: any
  ) {
    super(message);
    this.name = 'APIError';
    this.status = status;
    this.response = response;
  }
}

function handleAPIError(error: any): never {
  if (axios.isAxiosError(error)) {
    if (error.response) {
      throw new APIError(
        error.response.data?.message || `API 요청 실패: ${error.response.statusText}`,
        error.response.status,
        error.response.data
      );
    } else if (error.request) {
      throw new APIError('네트워크 오류: 서버에 연결할 수 없습니다.');
    }
  }
  throw new APIError('알 수 없는 오류가 발생했습니다.');
}

function transformTransaction(tx: BlockscoutTransaction): Transaction {
  return {
    hash: tx.hash,
    from: tx.from.hash,
    to: tx.to?.hash || '',
    value: (parseInt(tx.value) / 1e18).toFixed(4),
    timestamp: new Date(tx.timestamp).getTime() / 1000,
    blockNumber: tx.block,
    status: tx.status === 'ok' ? 'success' : 'failed',
  };
}

function transformToken(item: BlockscoutAddressToken): Token {
  const decimals = parseInt(item.token.decimals);
  const balance = (parseInt(item.value) / Math.pow(10, decimals)).toFixed(4);

  return {
    address: item.token.address,
    name: item.token.name,
    symbol: item.token.symbol,
    decimals,
    balance,
    type: item.token.type,
  };
}

function transformTokenTransfer(transfer: BlockscoutTokenTransfer): TokenTransfer {
  return {
    hash: transfer.tx_hash,
    from: transfer.from.hash,
    to: transfer.to.hash,
    value: transfer.total.value,
    token: {
      address: transfer.token.address,
      name: transfer.token.name,
      symbol: transfer.token.symbol,
    },
    timestamp: transfer.timestamp,
  };
}

export const giwaApi = {
  getAddressInfo: async (address: string): Promise<BlockscoutAddressInfo> => {
    try {
      const response = await apiClient.get(`/addresses/${address}`);
      return response.data;
    } catch (error) {
      handleAPIError(error);
    }
  },

  getBalance: async (address: string): Promise<Balance> => {
    try {
      const addressInfo = await giwaApi.getAddressInfo(address);
      const balanceInEther = (parseInt(addressInfo.coin_balance) / 1e18).toFixed(4);

      return {
        balance: balanceInEther,
        formattedBalance: `${balanceInEther} ETH`,
      };
    } catch (error) {
      handleAPIError(error);
    }
  },

  getTransactions: async (address: string, limit = 10): Promise<Transaction[]> => {
    try {
      const response = await apiClient.get<BlockscoutTransactionsResponse>(
        `/addresses/${address}/transactions`
      );

      return response.data.items
        .slice(0, limit)
        .map(transformTransaction);
    } catch (error) {
      handleAPIError(error);
    }
  },

  getTransaction: async (txHash: string): Promise<Transaction> => {
    try {
      const response = await apiClient.get<BlockscoutTransaction>(`/transactions/${txHash}`);
      return transformTransaction(response.data);
    } catch (error) {
      handleAPIError(error);
    }
  },

  getTransactionStatus: async (txHash: string): Promise<'success' | 'failed' | 'pending'> => {
    try {
      const tx = await giwaApi.getTransaction(txHash);
      return tx.status;
    } catch (error) {
      return 'pending';
    }
  },

  getTokens: async (address: string): Promise<Token[]> => {
    try {
      const response = await apiClient.get<BlockscoutTokensResponse>(
        `/addresses/${address}/tokens`,
        {
          params: { type: 'ERC-20' }
        }
      );

      return response.data.items
        .filter(item => item.token.type === 'ERC-20')
        .map(transformToken);
    } catch (error) {
      console.error('Failed to fetch tokens:', error);
      return [];
    }
  },

  getTokensWithNative: async (address: string): Promise<Token[]> => {
    try {
      const [addressInfo, tokens] = await Promise.all([
        giwaApi.getAddressInfo(address),
        giwaApi.getTokens(address),
      ]);

      const nativeToken: Token = {
        address: 'native',
        name: 'Ether',
        symbol: 'ETH',
        decimals: 18,
        balance: (parseInt(addressInfo.coin_balance) / 1e18).toFixed(4),
        type: 'NATIVE',
      };

      return [nativeToken, ...tokens];
    } catch (error) {
      handleAPIError(error);
    }
  },

  getTokenTransfers: async (address: string, tokenAddress?: string): Promise<TokenTransfer[]> => {
    try {
      const response = await apiClient.get<BlockscoutTokenTransfersResponse>(
        `/addresses/${address}/token-transfers`
      );

      const filtered = tokenAddress
        ? response.data.items.filter(tx => tx.token.address.toLowerCase() === tokenAddress.toLowerCase())
        : response.data.items;

      return filtered.map(transformTokenTransfer);
    } catch (error) {
      console.error('Failed to fetch token transfers:', error);
      return [];
    }
  },
};
