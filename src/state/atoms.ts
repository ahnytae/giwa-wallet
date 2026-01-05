import { atom } from 'recoil';
import type { WalletState } from '../types';

export const walletState = atom<WalletState>({
  key: 'walletState',
  default: {
    address: null,
    chainId: null,
    isConnected: false,
    isCorrectNetwork: false,
  },
});
