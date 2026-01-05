import { useBalance } from '../hooks/useBalance';

interface BalanceProps {
  address: string | null;
}

export const Balance = ({ address }: BalanceProps) => {
  const { data: balance, isLoading, error } = useBalance(address);

  if (!address) {
    return null;
  }

  return (
    <div className="card">
      <h2 className="text-xl font-bold mb-4">잔액</h2>
      <div className="bg-gradient-to-r from-dark-city-accent/20 to-dark-city-accentDark/20 p-6 rounded-lg border border-dark-city-accent/30">
        {isLoading ? (
          <div className="flex items-center justify-center">
            <div className="animate-pulse text-dark-city-textSecondary">
              불러오는 중...
            </div>
          </div>
        ) : error ? (
          <div className="text-red-400 text-center">
            잔액을 불러오는데 실패했습니다.
          </div>
        ) : (
          <div className="text-center">
            <div className="text-4xl font-bold text-dark-city-accent mb-2">
              {balance?.balance || '0'}
            </div>
            <div className="text-dark-city-textSecondary">
              ETH
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
