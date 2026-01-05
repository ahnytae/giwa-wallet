import { useState } from 'react';
import { useSendTransaction } from '../hooks/useSendTransaction';
import { useTokens } from '../hooks/useTokens';
import { web3Service } from '../services/web3';
import type { Token } from '../types';

interface SendTokenProps {
  address: string | null;
}

export const SendToken = ({ address }: SendTokenProps) => {
  const [toAddress, setToAddress] = useState('');
  const [amount, setAmount] = useState('');
  const [selectedToken, setSelectedToken] = useState<Token | null>(null);
  const [txHash, setTxHash] = useState<string | null>(null);
  const [addressError, setAddressError] = useState<string | null>(null);

  const { data: tokens, isLoading: tokensLoading } = useTokens(address, true);
  const { mutate: sendTransaction, isPending, error } = useSendTransaction(address);

  const handleAddressChange = (value: string) => {
    setToAddress(value);
    setAddressError(null);

    if (value && !web3Service.isValidAddress(value)) {
      setAddressError('유효하지 않은 주소입니다');
    }
  };

  if (tokens && tokens.length > 0 && !selectedToken) {
    setSelectedToken(tokens[0]);
  }

  const nativeToken = tokens?.find(t => t.address === 'native');
  const hasInsufficientGas = selectedToken?.address !== 'native' &&
                             (!nativeToken || parseFloat(nativeToken.balance) === 0);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setTxHash(null);

    if (!toAddress || !amount || !selectedToken) {
      return;
    }

    sendTransaction(
      {
        to: toAddress,
        amount,
        tokenAddress: selectedToken.address,
        tokenDecimals: selectedToken.decimals,
      },
      {
        onSuccess: (hash) => {
          setTxHash(hash);
          setToAddress('');
          setAmount('');
        },
      }
    );
  };

  if (!address) {
    return (
      <div className="card">
        <h2 className="text-xl font-bold mb-4">토큰 전송</h2>
        <div className="text-center text-dark-city-textSecondary py-8">
          지갑을 먼저 연결해주세요.
        </div>
      </div>
    );
  }

  return (
    <div className="card">
      <h2 className="text-xl font-bold mb-4">토큰 전송</h2>

      {tokensLoading ? (
        <div className="flex items-center justify-center py-8">
          <div className="animate-pulse text-dark-city-textSecondary">
            토큰 목록 불러오는 중...
          </div>
        </div>
      ) : (
        <>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-2 text-dark-city-textSecondary">
                토큰 선택
              </label>
              <select
                value={selectedToken?.address || ''}
                onChange={(e) => {
                  const token = tokens?.find(t => t.address === e.target.value);
                  setSelectedToken(token || null);
                }}
                className="input-field w-full"
                disabled={isPending || !tokens || tokens.length === 0}
              >
                {!tokens || tokens.length === 0 ? (
                  <option>토큰이 없습니다</option>
                ) : (
                  tokens.map((token) => (
                    <option key={token.address} value={token.address}>
                      {token.symbol} - 잔액: {token.balance}
                    </option>
                  ))
                )}
              </select>
              {selectedToken && (
                <div className="mt-2 text-xs text-dark-city-textSecondary">
                  보유량: <span className="text-dark-city-accent font-medium">{selectedToken.balance} {selectedToken.symbol}</span>
                </div>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium mb-2 text-dark-city-textSecondary">
                받는 주소
              </label>
              <input
                type="text"
                value={toAddress}
                onChange={(e) => handleAddressChange(e.target.value)}
                placeholder="0x..."
                className="input-field w-full"
                disabled={isPending}
              />
              {addressError && (
                <div className="mt-1 text-xs text-red-400">
                  {addressError}
                </div>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium mb-2 text-dark-city-textSecondary">
                금액 {selectedToken && `(${selectedToken.symbol})`}
              </label>
              <input
                type="number"
                step="0.0001"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="0.0"
                className="input-field w-full"
                disabled={isPending}
                max={selectedToken?.balance}
              />
              {selectedToken && amount && parseFloat(amount) > parseFloat(selectedToken.balance) && (
                <div className="mt-1 text-xs text-red-400">
                  잔액이 부족합니다.
                </div>
              )}
            </div>

            {hasInsufficientGas && (
              <div className="p-3 bg-yellow-500/10 border border-yellow-500 rounded-lg text-yellow-400 text-sm">
                <p className="font-medium mb-1">가스비 부족</p>
                <p className="text-xs">
                  ERC-20 토큰 전송에는 가스비를 지불할 ETH가 필요합니다.
                </p>
              </div>
            )}

            <button
              type="submit"
              disabled={
                isPending ||
                !toAddress ||
                !amount ||
                !selectedToken ||
                !!addressError ||
                parseFloat(amount) > parseFloat(selectedToken?.balance || '0') ||
                hasInsufficientGas
              }
              className="btn-primary w-full"
            >
              {isPending ? '전송 중...' : '전송'}
            </button>
          </form>

          {error && (
            <div className="mt-4 p-3 bg-red-500/10 border border-red-500 rounded-lg text-red-400 text-sm">
              {error.message}
            </div>
          )}

          {txHash && (
            <div className="mt-4 p-3 bg-green-500/10 border border-green-500 rounded-lg text-green-400 text-sm">
              <p className="font-medium mb-1">전송 성공</p>
              <p className="break-all text-xs">TX: {txHash}</p>
              <a
                href={`https://sepolia-explorer.giwa.io/tx/${txHash}`}
                target="_blank"
                rel="noopener noreferrer"
                className="text-dark-city-accent hover:underline text-xs mt-2 inline-block"
              >
                Explorer에서 확인 →
              </a>
            </div>
          )}
        </>
      )}
    </div>
  );
};
