import { RecoilRoot } from 'recoil';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { WalletConnect } from './components/WalletConnect';
import { Balance } from './components/Balance';
import { SendToken } from './components/SendToken';
import { TransactionHistory } from './components/TransactionHistory';
import { useWallet } from './hooks/useWallet';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      retry: 1,
    },
  },
});

function WalletApp() {
  const { wallet } = useWallet();

  return (
    <div className="min-h-screen bg-city-gradient">
      <header className="border-b border-dark-city-border bg-dark-city-surface/80 backdrop-blur-sm sticky top-0 z-10">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-accent-gradient rounded-lg flex items-center justify-center shadow-neon">
                <span className="text-xl font-bold">G</span>
              </div>
              <div>
                <h1 className="text-2xl font-bold text-dark-city-text">GIWA Wallet</h1>
              </div>
            </div>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        <div className="max-w-6xl mx-auto">
          <div className="mb-6">
            <WalletConnect />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
            <Balance address={wallet.address} />

            <SendToken address={wallet.address} />
          </div>

          <TransactionHistory address={wallet.address} />
        </div>
      </main>

      <footer className="border-t border-dark-city-border bg-dark-city-surface/80 backdrop-blur-sm mt-12">
        <div className="container mx-auto px-4 py-6">
          <div className="text-center text-dark-city-textSecondary text-sm">
            <p>GIWA Wallet - Portfolio Project</p>
          </div>
        </div>
      </footer>
    </div>
  );
}

function App() {
  return (
    <RecoilRoot>
      <QueryClientProvider client={queryClient}>
        <WalletApp />
      </QueryClientProvider>
    </RecoilRoot>
  );
}

export default App;
