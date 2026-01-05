export interface GiwaNetworkConfig {
  chainId: string; // hex
  chainIdDecimal: number;
  chainName: string;
  nativeCurrency: {
    name: string;
    symbol: string;
    decimals: number;
  };
  rpcUrls: string[];
  blockExplorerUrls: string[];
}

export interface WalletState {
  address: string | null;
  chainId: string | null;
  isConnected: boolean;
  isCorrectNetwork: boolean;
}

export interface ConnectionStatus {
  isConnected: boolean;
  account: string | null;
  chainId: number | null;
  isCorrectNetwork: boolean;
}

// Blockscout API
export interface BlockscoutTransaction {
  hash: string;
  block: number;
  timestamp: string;
  from: {
    hash: string;
  };
  to: {
    hash: string;
  } | null;
  value: string;
  fee: {
    value: string;
  };
  gas_limit: string;
  gas_used: string;
  gas_price: string;
  status: 'ok' | 'error';
  method: string | null;
  confirmation_duration?: number[];
  confirmations?: number;
}

export interface BlockscoutAddressInfo {
  hash: string;
  implementation_address: string | null;
  is_contract: boolean;
  is_verified: boolean;
  name: string | null;
  private_tags: any[];
  public_tags: any[];
  watchlist_names: any[];
  creator_address_hash: string | null;
  creation_tx_hash: string | null;
  token: any | null;
  coin_balance: string;
  exchange_rate: string | null;
  implementation_name: string | null;
  block_number_balance_updated_at: number | null;
}

export interface BlockscoutTransactionsResponse {
  items: BlockscoutTransaction[];
  next_page_params: {
    block_number: number;
    index: number;
    items_count: number;
  } | null;
}

export interface Transaction {
  hash: string;
  from: string;
  to: string;
  value: string;
  timestamp: number;
  blockNumber: number;
  status: 'success' | 'pending' | 'failed';
}

export interface Balance {
  balance: string;
  formattedBalance: string;
}

export interface SendTransactionParams {
  to: string;
  amount: string;
  tokenAddress?: string; // ERC-20 토큰 주소 (없으면 네이티브 코인)
  tokenDecimals?: number; // ERC-20 토큰 decimals
}

export interface GasEstimate {
  gasEstimate: string;
  gasPrice: string;
  totalCost: string; // ETH
}

// Blockscout 토큰 타입
export interface BlockscoutToken {
  address: string;
  name: string;
  symbol: string;
  decimals: string;
  type: 'ERC-20' | 'ERC-721' | 'ERC-1155';
  exchange_rate: string | null;
  total_supply: string;
  circulating_market_cap: string | null;
}

// Blockscout 주소 토큰 정보
export interface BlockscoutAddressToken {
  token: BlockscoutToken;
  token_id: string | null;
  token_instance: any | null;
  value: string; // 보유량
}

export interface BlockscoutTokensResponse {
  items: BlockscoutAddressToken[];
  next_page_params: any | null;
}

// 앱에서 사용할 토큰 타입
export interface Token {
  address: string;
  name: string;
  symbol: string;
  decimals: number;
  balance: string;
  type: 'ERC-20' | 'ERC-721' | 'ERC-1155' | 'NATIVE';
}

// 토큰 전송 내역
export interface TokenTransfer {
  hash: string;
  from: string;
  to: string;
  value: string;
  token: {
    address: string;
    name: string;
    symbol: string;
  };
  timestamp: string;
}

// Blockscout 토큰 전송 응답
export interface BlockscoutTokenTransfer {
  tx_hash: string;
  from: {
    hash: string;
  };
  to: {
    hash: string;
  };
  total: {
    value: string;
  };
  token: {
    address: string;
    name: string;
    symbol: string;
  };
  timestamp: string;
}

export interface BlockscoutTokenTransfersResponse {
  items: BlockscoutTokenTransfer[];
  next_page_params: any | null;
}

// Window 타입 확장
declare global {
  interface Window {
    ethereum?: {
      isMetaMask?: boolean;
      request: (args: { method: string; params?: any[] }) => Promise<any>;
      on: (event: string, callback: (...args: any[]) => void) => void;
      removeListener: (event: string, callback: (...args: any[]) => void) => void;
    };
  }
}
