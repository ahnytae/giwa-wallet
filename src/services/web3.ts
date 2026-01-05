import Web3 from 'web3';
import type { SendTransactionParams, GasEstimate, GiwaNetworkConfig, ConnectionStatus } from '../types';

export const GIWA_NETWORK: GiwaNetworkConfig = {
  chainId: '0x164FE',
  chainIdDecimal: 91342,
  chainName: 'GIWA Sepolia',
  nativeCurrency: {
    name: 'ETH',
    symbol: 'ETH',
    decimals: 18
  },
  rpcUrls: ['https://sepolia-rpc.giwa.io'],
  blockExplorerUrls: ['https://sepolia-explorer.giwa.io']
};

export class Web3Service {
  private web3: Web3 | null = null;

  isMetaMaskInstalled(): boolean {
    return typeof window.ethereum !== 'undefined' && window.ethereum.isMetaMask === true;
  }

  async connect(): Promise<{ address: string; chainId: string }> {
    if (!this.isMetaMaskInstalled()) {
      throw new Error('MetaMask를 설치해주세요: https://metamask.io/');
    }

    try {
      const accounts = await window.ethereum!.request({
        method: 'eth_requestAccounts',
      });

      this.web3 = new Web3(window.ethereum!);

      const chainId = await this.web3.eth.getChainId();

      return {
        address: accounts[0],
        chainId: chainId.toString(),
      };
    } catch (error: any) {
      if (error.code === 4001) {
        throw new Error('사용자가 연결을 거부했습니다.');
      }
      throw new Error('MetaMask 연결에 실패했습니다.');
    }
  }

  async addGiwaNetwork(): Promise<void> {
    if (!this.isMetaMaskInstalled()) {
      throw new Error('MetaMask가 설치되어 있지 않습니다.');
    }

    try {
      await window.ethereum!.request({
        method: 'wallet_switchEthereumChain',
        params: [{ chainId: GIWA_NETWORK.chainId }],
      });
    } catch (error: any) {
      if (error.code === 4902) {
        await window.ethereum!.request({
          method: 'wallet_addEthereumChain',
          params: [{
            chainId: GIWA_NETWORK.chainId,
            chainName: GIWA_NETWORK.chainName,
            nativeCurrency: GIWA_NETWORK.nativeCurrency,
            rpcUrls: GIWA_NETWORK.rpcUrls,
            blockExplorerUrls: GIWA_NETWORK.blockExplorerUrls
          }]
        });
      } else {
        throw error;
      }
    }
  }

  async getConnectionStatus(): Promise<ConnectionStatus> {
    if (!this.isMetaMaskInstalled()) {
      return {
        isConnected: false,
        account: null,
        chainId: null,
        isCorrectNetwork: false
      };
    }

    this.web3 = new Web3(window.ethereum!);

    try {
      const accounts = await this.web3.eth.getAccounts();
      const chainId = await this.web3.eth.getChainId();

      return {
        isConnected: accounts.length > 0,
        account: accounts[0] || null,
        chainId: Number(chainId),
        isCorrectNetwork: Number(chainId) === GIWA_NETWORK.chainIdDecimal
      };
    } catch (error) {
      return {
        isConnected: false,
        account: null,
        chainId: null,
        isCorrectNetwork: false
      };
    }
  }

  disconnect(): void {
    this.web3 = null;
  }

  async switchAccount(): Promise<string> {
    if (!this.isMetaMaskInstalled()) {
      throw new Error('MetaMask가 설치되어 있지 않습니다.');
    }

    try {
      await window.ethereum!.request({
        method: 'wallet_requestPermissions',
        params: [{ eth_accounts: {} }],
      });

      const accounts = await window.ethereum!.request({
        method: 'eth_accounts',
      });

      if (accounts.length === 0) {
        throw new Error('선택된 계정이 없습니다.');
      }

      return accounts[0];
    } catch (error: any) {
      if (error.code === 4001) {
        throw new Error('사용자가 계정 변경을 취소했습니다.');
      }
      throw new Error('계정 변경에 실패했습니다.');
    }
  }

  getWeb3(): Web3 {
    if (!this.web3) {
      throw new Error('Web3가 초기화되지 않았습니다.');
    }
    return this.web3;
  }

  async getBalance(address: string): Promise<string> {
    if (!this.web3) {
      throw new Error('Web3가 초기화되지 않았습니다.');
    }

    const balance = await this.web3.eth.getBalance(address);
    return this.web3.utils.fromWei(balance, 'ether');
  }

  async estimateGas(to: string, value: string): Promise<GasEstimate> {
    if (!this.web3) {
      throw new Error('Web3가 초기화되지 않았습니다.');
    }

    const accounts = await this.web3.eth.getAccounts();
    const from = accounts[0];

    if (!from) {
      throw new Error('연결된 계정이 없습니다.');
    }

    const gasEstimate = await this.web3.eth.estimateGas({
      from: from,
      to: to,
      value: this.web3.utils.toWei(value, 'ether'),
    });

    const gasPrice = await this.web3.eth.getGasPrice();
    const cost = BigInt(gasEstimate.toString()) * BigInt(gasPrice.toString());

    return {
      gasEstimate: gasEstimate.toString(),
      gasPrice: gasPrice.toString(),
      totalCost: this.web3.utils.fromWei(cost.toString(), 'ether')
    };
  }

  isValidAddress(address: string): boolean {
    if (!this.web3) {
      this.web3 = new Web3();
    }
    return this.web3.utils.isAddress(address);
  }

  toWei(amount: string): string {
    if (!this.web3) {
      this.web3 = new Web3();
    }
    return this.web3.utils.toWei(amount, 'ether');
  }

  fromWei(amount: string): string {
    if (!this.web3) {
      this.web3 = new Web3();
    }
    return this.web3.utils.fromWei(amount, 'ether');
  }

  async sendTransaction(
    from: string,
    params: SendTransactionParams
  ): Promise<string> {
    if (!this.web3) {
      throw new Error('Web3가 초기화되지 않았습니다.');
    }

    try {
      const { to, amount, tokenAddress, tokenDecimals } = params;

      if (tokenAddress && tokenAddress !== 'native') {
        if (!tokenDecimals) {
          throw new Error('토큰 decimals 정보가 필요합니다.');
        }
        return await this.sendERC20Token(from, tokenAddress, to, amount, tokenDecimals);
      }

      const value = this.web3.utils.toWei(amount, 'ether');

      const txReceipt = await this.web3.eth.sendTransaction({
        from,
        to,
        value,
      });

      const hash = txReceipt.transactionHash;
      return typeof hash === 'string' ? hash : String(hash);
    } catch (error: any) {
      if (error.code === 4001) {
        throw new Error('사용자가 트랜잭션을 거부했습니다.');
      }

      if (error.code === -32003 || error.message?.includes('insufficient funds')) {
        throw new Error('가스비를 지불할 ETH가 부족합니다. 먼저 ETH를 받으세요.');
      }

      if (error.message?.includes('gas')) {
        throw new Error('가스 추정에 실패했습니다. 트랜잭션을 확인해주세요.');
      }

      if (error.message?.includes('nonce')) {
        throw new Error('이미 처리된 트랜잭션입니다.');
      }

      throw new Error(`트랜잭션 전송 실패: ${error.message || '알 수 없는 오류'}`);
    }
  }

  private async sendERC20Token(
    from: string,
    tokenAddress: string,
    to: string,
    amount: string,
    decimals: number
  ): Promise<string> {
    if (!this.web3) {
      throw new Error('Web3가 초기화되지 않았습니다.');
    }

    const erc20ABI = [
      {
        constant: false,
        inputs: [
          { name: '_to', type: 'address' },
          { name: '_value', type: 'uint256' }
        ],
        name: 'transfer',
        outputs: [{ name: '', type: 'bool' }],
        type: 'function'
      }
    ];

    const contract = new this.web3.eth.Contract(erc20ABI, tokenAddress);

    const amountInBaseUnits = parseFloat(amount) * Math.pow(10, decimals);
    const value = this.web3.utils.toBigInt(Math.floor(amountInBaseUnits));

    const txReceipt = await contract.methods
      .transfer(to, value)
      .send({ from });

    const hash = txReceipt.transactionHash;
    return typeof hash === 'string' ? hash : String(hash);
  }

  onAccountsChanged(callback: (accounts: string[]) => void): void {
    if (window.ethereum) {
      window.ethereum.on('accountsChanged', callback);
    }
  }

  onChainChanged(callback: (chainId: string) => void): void {
    if (window.ethereum) {
      window.ethereum.on('chainChanged', callback);
    }
  }

  removeAllListeners(): void {
  }
}

export const web3Service = new Web3Service();
