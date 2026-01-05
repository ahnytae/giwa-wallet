import { useCallback, useEffect } from 'react';
import { useRecoilState } from 'recoil';
import { walletState } from '../state/atoms';
import { web3Service, GIWA_NETWORK } from '../services/web3';

export const useWallet = () => {
  const [wallet, setWallet] = useRecoilState(walletState);

  const isMetaMaskInstalled = useCallback(() => {
    return web3Service.isMetaMaskInstalled();
  }, []);

  const connect = useCallback(async () => {
    try {
      if (!web3Service.isMetaMaskInstalled()) {
        throw new Error('MetaMask를 설치해주세요: https://metamask.io/');
      }

      const { address, chainId } = await web3Service.connect();
      const isCorrectNetwork = parseInt(chainId) === GIWA_NETWORK.chainIdDecimal;

      setWallet({
        address,
        chainId,
        isConnected: true,
        isCorrectNetwork,
      });

      if (!isCorrectNetwork) {
        await addGiwaNetwork();
      }

      return { address, chainId };
    } catch (error: any) {
      console.error('Wallet connection error:', error);
      throw error;
    }
  }, [setWallet]);

  const addGiwaNetwork = useCallback(async () => {
    try {
      await web3Service.addGiwaNetwork();
      const status = await web3Service.getConnectionStatus();
      setWallet({
        address: status.account,
        chainId: status.chainId?.toString() || null,
        isConnected: status.isConnected,
        isCorrectNetwork: status.isCorrectNetwork,
      });
    } catch (error: any) {
      console.error('Network addition error:', error);
      throw error;
    }
  }, [setWallet]);

  const checkConnection = useCallback(async () => {
    try {
      const status = await web3Service.getConnectionStatus();
      setWallet({
        address: status.account,
        chainId: status.chainId?.toString() || null,
        isConnected: status.isConnected,
        isCorrectNetwork: status.isCorrectNetwork,
      });
      return status;
    } catch (error: any) {
      console.error('Connection check error:', error);
      return {
        isConnected: false,
        account: null,
        chainId: null,
        isCorrectNetwork: false,
      };
    }
  }, [setWallet]);

  const disconnect = useCallback(() => {
    web3Service.disconnect();
    setWallet({
      address: null,
      chainId: null,
      isConnected: false,
      isCorrectNetwork: false,
    });
  }, [setWallet]);

  const switchAccount = useCallback(async () => {
    try {
      const newAddress = await web3Service.switchAccount();
      setWallet((prev) => ({
        ...prev,
        address: newAddress,
      }));
      return newAddress;
    } catch (error: any) {
      console.error('Account switch error:', error);
      throw error;
    }
  }, [setWallet]);

  useEffect(() => {
    const handleAccountsChanged = (accounts: string[]) => {
      if (accounts.length === 0) {
        disconnect();
      } else {
        setWallet((prev) => ({
          ...prev,
          address: accounts[0],
        }));
      }
    };

    const handleChainChanged = (chainId: string) => {
      const decimalChainId = parseInt(chainId, 16);
      const isCorrectNetwork = decimalChainId === GIWA_NETWORK.chainIdDecimal;

      if (!isCorrectNetwork) {
        alert('GIWA Chain 네트워크로 전환해주세요');
      }

      setWallet((prev) => ({
        ...prev,
        chainId: decimalChainId.toString(),
        isCorrectNetwork,
      }));

      window.location.reload();
    };

    web3Service.onAccountsChanged(handleAccountsChanged);
    web3Service.onChainChanged(handleChainChanged);

    return () => {
      web3Service.removeAllListeners();
    };
  }, [setWallet, disconnect]);

  useEffect(() => {
    checkConnection();
  }, [checkConnection]);

  return {
    wallet,
    connect,
    disconnect,
    switchAccount,
    addGiwaNetwork,
    checkConnection,
    isMetaMaskInstalled,
  };
};
