# Local testing

How to run the whole thing locally and check each task against a real chain, the API, and a wallet.

Tasks covered: FE-11 / BE-12 / SC-13 (Group 1) and FE-21 / BE-22 / SC-23 (Group 2).

## Prereqs

Node 18+, Foundry (`forge`, `cast`, `anvil`), `jq`, and a browser wallet (MetaMask or Rabby).

## Run the stack

Four terminals.

**1. Chain**

```bash
anvil --chain-id 31337
```

**2. Deploy**

```bash
RPC=http://localhost:8545
KEY=0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80   # anvil account #0
DEP=0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266

PRESALE=$(forge create contracts/VaultXPresale.sol:VaultXPresale --rpc-url $RPC --private-key $KEY --broadcast --json | jq -r .deployedTo)
TOKEN=$(forge create contracts/VaultXToken.sol:VaultXToken --rpc-url $RPC --private-key $KEY --broadcast --json \
  --constructor-args $PRESALE $DEP $DEP $DEP $DEP $DEP $DEP $DEP | jq -r .deployedTo)

NOW=$(cast block latest --field timestamp --rpc-url $RPC)
cast send $PRESALE "initialize(address,uint256,uint256,uint256,uint256,uint256,uint256,uint256)" \
  $TOKEN 2000000000000000000000000 50000000000000000 5000000000000000000 50000000000000000000 100000000000000000000 \
  $((NOW + 30)) $((NOW + 2592000)) --rpc-url $RPC --private-key $KEY
cast rpc evm_increaseTime 60 --rpc-url $RPC && cast rpc evm_mine --rpc-url $RPC   # move the sale into ACTIVE

forge create contracts/VaultXTreasuryLedger.sol:VaultXTreasuryLedger --rpc-url $RPC --private-key $KEY --broadcast
forge create contracts/VaultXDocumentAnchor.sol:VaultXDocumentAnchor --rpc-url $RPC --private-key $KEY --broadcast
```

Addresses are deterministic on a fresh Anvil (account #0, in the order above):

| Contract | Address |
| --- | --- |
| VaultXPresale | `0x5FbDB2315678afecb367f032d93F642f64180aa3` |
| VaultXToken (VTX) | `0xe7f1725E7734CE288F8367e1Bb143E90bb3F0512` |
| VaultXTreasuryLedger | `0xCf7Ed3AccA5a467e9e704C703E8D87F634fB0Fc9` |
| VaultXDocumentAnchor | `0xDc64a140Aa3E981100a9becA4E685f962f0cF6C9` |

**3. API**

```bash
cd server && npm install && npm start   # http://localhost:4000
```

**4. Frontend**

```bash
npm install

# point it at the local deployment
cat > .env <<'EOF'
VITE_PUBLIC_VAULTX_ADDRESS=0xBb569C738f56348B21a84D520f679fe41Fd01cc5
VITE_TOKEN_ADDRESS_31337=0xe7f1725E7734CE288F8367e1Bb143E90bb3F0512
VITE_PRESALE_ADDRESS_31337=0x5FbDB2315678afecb367f032d93F642f64180aa3
EOF

npm run dev                              # http://localhost:5173
```

## Wallet

Add the chain to MetaMask: RPC `http://localhost:8545`, Chain ID `31337`, symbol `ETH`. The Chain ID has to be 31337, that's where the contracts live; anything else and the presale console will (correctly) say it's not configured for that chain.

Import Anvil account #0 to have funds: private key `0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80` (`0xf39F...2266`, 10k test ETH). Local dev key, don't reuse it anywhere real.

## Checklist

### Group 1

**FE-11 — asset detail drawer** (`/gallery`)

- [ ] "View Asset" opens the right-side drawer
- [ ] shows id, name, type, location, target APY, occupancy, funding, min participation, risk level, memo, status
- [ ] actions: View details / Request access / Go to presale
- [ ] no wallet: Request access is disabled and a "connect wallet required" message shows
- [ ] the hero card ("View investor details") opens the same drawer

**BE-12 — status API**

- [ ] `curl localhost:4000/api/status` returns `success` + `data` (service, environment, publicVaultAddress, the *Ready flags, lastUpdated, uptimeSeconds, version)
- [ ] still returns with no contract env set (no RPC dependency)

**SC-13 — treasury ledger**

```bash
L=0xCf7Ed3AccA5a467e9e704C703E8D87F634fB0Fc9; R=http://localhost:8545
K=0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80
cast send $L "createAllocationRecord(string,uint256,string,bytes32)" "Staking" 1000 "ipfs://x" $(cast keccak "d") --rpc-url $R --private-key $K
cast call $L "getAllocationRecordCount()(uint256)" --rpc-url $R
cast call $L "getAllocationRecord(uint256)((string,uint256,string,bytes32,uint256,bool))" 0 --rpc-url $R
cast send $L "updateAllocationStatus(uint256,bool)" 0 false --rpc-url $R --private-key $K
```

- [ ] create works, count goes up, get returns the record, status toggles to false
- [ ] `forge test` green (owner-only, empty category, amount 0, non-existent id all revert)

### Group 2

**FE-21 — compliance page** (`/compliance`)

- [ ] renders and matches the rest of the site
- [ ] public VaultX address + status label, 5 investor-access steps, Reg D / Reg S notices, the risk categories, and the document placeholders
- [ ] linked from both the header and footer

**BE-22 — documents API**

- [ ] `curl localhost:4000/api/documents` returns 3 assets
- [ ] `curl localhost:4000/api/documents/VX-MIA-001` returns 5 docs across the 5 categories, `url` null
- [ ] `curl localhost:4000/api/documents/NOPE` returns 404 with `DOCUMENTS_NOT_FOUND`

**SC-23 — document anchor**

```bash
A=0xDc64a140Aa3E981100a9becA4E685f962f0cF6C9
cast send $A "anchorDocument(string,string,string,bytes32)" "VX-1" "asset_memo" "ipfs://m" $(cast keccak "c") --rpc-url $R --private-key $K
cast call $A "getDocument(string,string,bytes32)((string,string,string,bytes32,uint256,bool))" "VX-1" "asset_memo" $(cast keccak "c") --rpc-url $R
cast send $A "anchorDocument(string,string,string,bytes32)" "VX-1" "asset_memo" "ipfs://m" $(cast keccak "c") --rpc-url $R --private-key $K   # same key -> reverts
cast send $A "deactivateDocument(string,string,bytes32)" "VX-1" "asset_memo" $(cast keccak "c") --rpc-url $R --private-key $K
```

- [ ] anchor / get / deactivate work, re-anchoring the same key reverts
- [ ] `forge test` green

### Presale end to end (wallet on 31337)

- [ ] `/presale` after connecting shows live state: round active, rate 2,000,000 VTX/ETH, hard cap 100 ETH, your position
- [ ] deposit 1 ETH -> 2,000,000 VTX allocated, total raised goes up
- [ ] deposit 0.01 ETH -> rejected (min is 0.05)
- [ ] claim and refund stay disabled while the sale is active

### Bonus

- [ ] `/about` team section
- [ ] browser tab shows the VaultX favicon

## Contracts

`forge test` runs the Foundry suite (26 tests: 12 treasury ledger, 14 document anchor). The Truffle migrations under `Truffle/migrations/` are kept for parity with the existing setup, but compilation and tests go through Foundry (Truffle is EOL).

## Notes

- The frontend gates every web3 action on wallet + network + contract address + on-chain state. With no `.env` or the wrong chain it shows a "not configured" panel instead of sending a transaction. That's intentional.
- The two new contracts (treasury ledger, document anchor) are standalone. Removing either one doesn't touch the token, presale, or the other.
