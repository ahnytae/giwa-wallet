import { useState } from 'react';
import { useWallet } from '../hooks/useWallet';
import { GIWA_NETWORK } from '../services/web3';

export const WalletConnect = () => {
  const { wallet, connect, disconnect, switchAccount, addGiwaNetwork, isMetaMaskInstalled } = useWallet();
  const [isConnecting, setIsConnecting] = useState(false);
  const [isSwitching, setIsSwitching] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleConnect = async () => {
    if (!isMetaMaskInstalled()) {
      setError('MetaMask를 설치해주세요: https://metamask.io/');
      window.open('https://metamask.io/', '_blank');
      return;
    }

    setIsConnecting(true);
    setError(null);
    try {
      await connect();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsConnecting(false);
    }
  };

  const handleNetworkSwitch = async () => {
    setError(null);
    try {
      await addGiwaNetwork();
    } catch (err: any) {
      setError(err.message);
    }
  };

  const handleSwitchAccount = async () => {
    setIsSwitching(true);
    setError(null);
    try {
      await switchAccount();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsSwitching(false);
    }
  };

  const formatAddress = (address: string) => {
    return `${address.slice(0, 6)}...${address.slice(-4)}`;
  };

  return (
    <div className="card">
      <div className="flex items-center justify-between">
        <div className="flex-1">
          <h2 className="text-xl font-bold mb-2">지갑 연결</h2>
          {wallet.isConnected && wallet.address && (
            <div className="text-dark-city-textSecondary text-sm space-y-1">
              <p>주소: <span className="text-dark-city-accent">{formatAddress(wallet.address)}</span></p>
              <p>체인 ID: {wallet.chainId}</p>
              <p>
                네트워크:
                {wallet.isCorrectNetwork ? (
                  <span className="text-green-400 ml-2">✓ GIWA Sepolia</span>
                ) : (
                  <span className="text-yellow-400 ml-2">⚠ 잘못된 네트워크</span>
                )}
              </p>
            </div>
          )}
          {!isMetaMaskInstalled() && !wallet.isConnected && (
            <p className="text-yellow-400 text-sm mt-2">
              MetaMask가 설치되어 있지 않습니다
            </p>
          )}
        </div>
        <div className="flex flex-col gap-2">
          {!wallet.isConnected ? (
            <button
              onClick={handleConnect}
              disabled={isConnecting}
              className="btn-primary"
            >
              {isConnecting ? '연결 중...' : 'MetaMask 연결'}
            </button>
          ) : (
            <>
              {!wallet.isCorrectNetwork && (
                <button
                  onClick={handleNetworkSwitch}
                  className="btn-primary text-sm"
                >
                  GIWA Network 전환
                </button>
              )}
              <button
                onClick={handleSwitchAccount}
                disabled={isSwitching}
                className="btn-secondary text-sm"
              >
                {isSwitching ? '변경 중...' : '지갑 변경'}
              </button>
              <button onClick={disconnect} className="btn-secondary">
                연결 해제
              </button>
            </>
          )}
        </div>
      </div>
      {error && (
        <div className="mt-4 p-3 bg-red-500/10 border border-red-500 rounded-lg text-red-400 text-sm">
          {error}
        </div>
      )}
      {wallet.isConnected && !wallet.isCorrectNetwork && (
        <div className="mt-4 p-3 bg-yellow-500/10 border border-yellow-500 rounded-lg text-yellow-400 text-sm">
          <p className="font-medium mb-1">⚠ 네트워크 경고</p>
          <p className="text-xs">
            현재 {GIWA_NETWORK.chainName} 네트워크가 아닙니다.
            네트워크를 전환해주세요.
          </p>
        </div>
      )}
    </div>
  );
};
