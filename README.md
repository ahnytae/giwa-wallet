# GIWA Wallet

최소한의 기능만 포함된 GIWA Chain 기반 Wallet 프로젝트 입니다.

## 프로젝트 개요

**개요**: web3.js, GIWA API를 활용한 웹 월렛 개발

**네트워크**: GIWA Sepolia Testnet

## 핵심 구현 사항

### 1. Web3.js + MetaMask 연동
- **MetaMask 연동**: `window.ethereum` Provider 기반 지갑 연결
- **네트워크 관리**: `wallet_addEthereumChain` / `wallet_switchEthereumChain` 구현
- **계정/네트워크 변경 감지**: `accountsChanged`, `chainChanged` 이벤트 핸들링

### 2. API
- [**GIWA API Docs**](https://sepolia-explorer.giwa.io/api-docs): REST API를 통한 트랜잭션 히스토리, 토큰 잔액 조회

### 3. 프로젝트 주요 특징
- **상태 관리**: Recoil을 통한 지갑 상태 관리
- **Custom Hooks**: `useWallet`, `useBalance`, `useSendTransaction` 등 비즈니스 로직 분리
- **타입 안정성**: TypeScript 기반 타입 정의 및 Web3 Provider 타입 적용

## 기술 스택

| Category | Technology |
|----------|-----------|
| **Frontend** | React, TypeScript, Vite |
| **Blockchain Library** | Web3.js, MetaMask Provider |
| **State** | Recoil, React Query |
| **Styling** | Tailwind CSS |
| **API** | GIWA API |

## 주요 기능

- MetaMask 연결/해제
- GIWA 네트워크 자동 추가 및 전환
- 실시간 계정 및 네트워크 변경 감지
- 토큰 전송
- 가스 비용 자동 계산
- 보유 토큰 리스트 조회
- 트랜잭션 성공 시 Explorer 링크 연결
- 트랜잭션 히스토리 조회

**필수 사항**: MetaMask 브라우저 확장 프로그램 설치 필요

## 실행 방법

```bash
yarn install

# 개발 서버 (http://localhost:5173)
yarn dev
```

## 프로젝트 구조

```
src/
├── components/         # UI 컴포넌트
│   ├── WalletConnect.tsx
│   ├── Balance.tsx
│   ├── SendToken.tsx
│   └── TransactionHistory.tsx
├── hooks/             # 비즈니스 로직 Custom Hooks
├── services/          # Web3.js, GIWA API 서비스 레이어
├── state/             # Recoil Atoms
├── types/             # API Response, Type 정의
└── utils/             
```

## API 설정

**GIWA Sepolia Testnet**
- RPC: `https://sepolia-rpc.giwa.io`
- API: `https://sepolia-explorer.giwa.io/api/v2`
- Explorer: `https://sepolia-explorer.giwa.io`