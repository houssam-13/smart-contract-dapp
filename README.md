# Equipment Rental dApp — on-chain escrow for camera & drone rentals

Full-stack decentralized application built as my end-of-studies project (PFE): customers rent physical equipment (cameras, drones, lenses) and their deposit is held in **escrow by a Solidity smart contract** instead of the shop's pocket. The owner approves or rejects requests on-chain; when the equipment comes back, the contract splits the deposit automatically — rental fee to the owner, guarantee back to the renter.

## How the escrow works

1. **Request** — the renter picks equipment and calls `requestRental(materialId)`, sending the required deposit in ETH. The contract records it as `Pending` and splits it internally: 50% rental price, 50% refundable guarantee.
2. **Approve / Reject** — the owner calls `approveRental` (starts the rental clock) or `rejectRental` (renter is refunded 100%, on-chain).
3. **Return** — once the rental period ends, `confirmReturn` pays the rental fee to the owner and returns the guarantee to the renter.

Every step emits an event (`RentalRequested`, `RentalApproved`, `RentalReturned`, …) the UI reacts to.

## Architecture

```
React 18 + Vite + Tailwind        (frontend/)
 ├── MetaMask + ethers 6  ──►  RentalContract.sol   (Solidity 0.8.20, Hardhat)
 └── REST                 ──►  Express 5 + Mongoose (frontend/backend/)
                                 · JWT + bcrypt auth
                                 · equipment catalog (MongoDB)
IPFS via web3.storage — equipment images
```

Routed pages: Home · Catalog · My Rentals* · Add Equipment* · Admin dashboard* (owner-only) · Login — *protected routes.

## Running it locally

Prerequisites: Node 18+, MetaMask, MongoDB (local or Atlas URI).

```bash
# 1 — contracts: local chain + deploy (two terminals)
npm install
npx hardhat node                # terminal 1: chain on http://127.0.0.1:8545
npm run deploy:local            # terminal 2: deploys + seeds 3 test materials (1 ETH deposit)
#   → paste the printed address into CONTRACT_ADDRESS in frontend/src/utils/contract.js

# 2 — backend API (terminal 3)
cd frontend/backend
npm install
cp .env.example .env            # fill MONGO_URI + JWT_SECRET
npm start                       # → http://localhost:5000

# 3 — frontend (terminal 4)
cd frontend
npm install
npm run dev                     # → http://localhost:5173
```

In MetaMask: add the localhost network (chain id `31337`) and import one of the accounts printed by `hardhat node`.

## Contract surface (`contracts/RentalContract.sol`)

| Function | Access | Purpose |
|---|---|---|
| `setMaterialDeposit(id, wei)` | owner | list equipment + required deposit |
| `requestRental(id)` (payable) | anyone | lock deposit, create `Pending` rental |
| `approveRental(id)` / `rejectRental(id)` | owner | start rental / refund in full |
| `confirmReturn(id)` | owner | split payout: fee → owner, guarantee → renter |
| `withdrawFunds()` | owner | ⚠ see security notes below |

## Security notes — known vulnerabilities (self-audit)

I audited my own contract after submitting the project. It is **not production-safe**, and I'd rather document that than hide it:

1. **`withdrawFunds()` can drain renter escrow (critical).** It sweeps the full contract balance to the owner. There is no internal ledger separating owner earnings from renters' locked deposits, so an owner can take funds that belong to renters mid-rental. Planned fix: per-party accounting + pull-payment withdrawals.
2. **No renter exit path (high).** Every state transition after `requestRental` is owner-only — if the owner goes silent, a pending renter's deposit is stuck forever. Planned fix: renter cancel on `Pending` + timeout refund.
3. **`.transfer()` payouts (medium).** The 2300-gas stipend breaks payouts to smart-contract wallets (e.g. Safe). Planned fix: `call` with checks-effects-interactions.

## Roadmap

- Fix the three issues above, with a test for each
- Deploy to Sepolia — the legacy `deploy` script still targets the retired Mumbai testnet
- Contract address via `VITE_CONTRACT_ADDRESS` instead of a hardcoded constant
- Drop the 9 single-field getters — the frontend already uses the auto-generated `rentals(id)` getter

## Context

Solo build (PFE). Solidity · Hardhat · ethers 6 · React 18 · Vite · Tailwind · Express 5 · MongoDB/Mongoose · JWT · IPFS (web3.storage).
