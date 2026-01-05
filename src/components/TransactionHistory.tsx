import { useTransactions } from '../hooks/useTransactions';

interface TransactionHistoryProps {
  address: string | null;
}

export const TransactionHistory = ({ address }: TransactionHistoryProps) => {
  const { data: transactions, isLoading, error } = useTransactions(address);

  if (!address) {
    return (
      <div className="card">
        <h2 className="text-xl font-bold mb-4">거래 내역</h2>
        <div className="text-center text-dark-city-textSecondary py-8">
          지갑을 먼저 연결해주세요.
        </div>
      </div>
    );
  }

  const formatAddress = (addr: string) => {
    return `${addr.slice(0, 6)}...${addr.slice(-4)}`;
  };

  const formatDate = (timestamp: number) => {
    return new Date(timestamp * 1000).toLocaleString('ko-KR');
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'success':
        return 'text-green-400';
      case 'pending':
        return 'text-yellow-400';
      case 'failed':
        return 'text-red-400';
      default:
        return 'text-dark-city-textSecondary';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'success':
        return '성공';
      case 'pending':
        return '대기중';
      case 'failed':
        return '실패';
      default:
        return status;
    }
  };

  return (
    <div className="card">
      <h2 className="text-xl font-bold mb-4">거래 내역</h2>

      {isLoading ? (
        <div className="flex items-center justify-center py-8">
          <div className="animate-pulse text-dark-city-textSecondary">
            불러오는 중...
          </div>
        </div>
      ) : error ? (
        <div className="text-red-400 text-center py-8">
          거래 내역을 불러오는데 실패했습니다.
        </div>
      ) : !transactions || transactions.length === 0 ? (
        <div className="text-center text-dark-city-textSecondary py-8">
          거래 내역이 없습니다.
        </div>
      ) : (
        <div className="space-y-3">
          {transactions.map((tx) => (
            <div
              key={tx.hash}
              className="bg-dark-city-bg/50 p-4 rounded-lg border border-dark-city-border hover:border-dark-city-accent/50 transition-colors"
            >
              <div className="flex items-start justify-between mb-2">
                <div className="flex-1">
                  <div className="text-sm text-dark-city-textSecondary mb-1">
                    {formatDate(tx.timestamp)}
                  </div>
                  <div className="text-xs text-dark-city-textSecondary space-y-1">
                    <div>
                      <span className="text-dark-city-text">From:</span>{' '}
                      <span className="text-dark-city-accent">{formatAddress(tx.from)}</span>
                    </div>
                    <div>
                      <span className="text-dark-city-text">To:</span>{' '}
                      <span className="text-dark-city-accent">{formatAddress(tx.to)}</span>
                    </div>
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-lg font-bold text-dark-city-text mb-1">
                    {tx.value} GIWA
                  </div>
                  <div className={`text-xs font-medium ${getStatusColor(tx.status)}`}>
                    {getStatusText(tx.status)}
                  </div>
                </div>
              </div>
              <div className="text-xs text-dark-city-textSecondary truncate">
                TX: {tx.hash}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
