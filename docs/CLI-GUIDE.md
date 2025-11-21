# CLI Usage Guide

Complete guide for using the Artwork Trading Platform via command-line scripts.

## Prerequisites

- Node.js v18+
- Hardhat installed
- Deployed contracts on IIT Bhilai blockchain
- MetaMask account with ETH

## Network Configuration

Contracts deployed on:
- **Network**: IIT Bhilai Blockchain
- **Chain ID**: 491002
- **RPC URLs**: 
  - http://10.10.0.60:8550
  - http://10.10.0.61:8550
  - http://10.10.0.62:8550

## Deployed Contracts
```
ArtworkNFT:         0xb2aA91Eeb5D0157Be4430D6a97b87d5DcDE6C61C
ArtworkMarketplace: 0xfF441224DF57b08C65E44A4B0e79843CC44adf58
```

## Available Scripts

### 1. Deployment
```bash
# Deploy contracts
npx hardhat run scripts/deploy/01-deploy-contracts.js --network iitbhilaiBlockchain

# Verify deployment
npx hardhat run scripts/deploy/02-verify-deployment.js --network iitbhilaiBlockchain
````

### 2. Seller Operations

**Mint and Register Artwork:**
```bash
npx hardhat run scripts/interaction/seller/mint-and-register.js --network iitbhilaiBlockchain
```

**Create Auction:**
```bash
npx hardhat run scripts/interaction/seller/create-auction.js --network iitbhilaiBlockchain
```

### 3. Buyer Operations

**Browse Available Artworks:**
```bash
npx hardhat run scripts/interaction/buyer/list-artworks.js --network iitbhilaiBlockchain
```

**Purchase Artwork:**
```bash
# Interactive purchase (prompts for listing ID)
npx hardhat run scripts/interaction/buyer/purchase-specific.js --network iitbhilaiBlockchain
```

### 4. Auction Operations

**Place Bid:**
```bash
npx hardhat run scripts/interaction/auction/place-bid.js --network iitbhilaiBlockchain
```

**Reveal Bid:**
```bash
npx hardhat run scripts/interaction/auction/reveal-bid.js --network iitbhilaiBlockchain
```

**Finalize Auction:**
```bash
npx hardhat run scripts/interaction/auction/finalize-auction.js --network iitbhilaiBlockchain
```

### 5. Company Administration

**Withdraw Commission:**
```bash
npx hardhat run scripts/interaction/company/withdraw-commission.js --network iitbhilaiBlockchain
```

## Complete Workflow Examples

### Example 1: Direct Sale
```bash
# Step 1: Seller creates and lists artwork
npx hardhat run scripts/interaction/seller/mint-and-register.js --network iitbhilaiBlockchain

# Step 2: Buyer browses available artworks
npx hardhat run scripts/interaction/buyer/list-artworks.js --network iitbhilaiBlockchain

# Step 3: Buyer purchases artwork
npx hardhat run scripts/interaction/buyer/purchase-specific.js --network iitbhilaiBlockchain
# Enter listing ID when prompted

# Step 4: Company withdraws commission
npx hardhat run scripts/interaction/company/withdraw-commission.js --network iitbhilaiBlockchain
```

### Example 2: Auction
```bash
# Step 1: Seller creates auction
npx hardhat run scripts/interaction/seller/create-auction.js --network iitbhilaiBlockchain

# Step 2: Multiple bidders place sealed bids
npx hardhat run scripts/interaction/auction/place-bid.js --network iitbhilaiBlockchain
# Enter auction listing ID and bid details

# Step 3: After auction ends, reveal bids
npx hardhat run scripts/interaction/auction/reveal-bid.js --network iitbhilaiBlockchain

# Step 4: Finalize auction
npx hardhat run scripts/interaction/auction/finalize-auction.js --network iitbhilaiBlockchain
```

## Tips

1. **Multiple Accounts**: Use different MetaMask accounts for seller, buyer, and bidder roles
2. **Gas Fees**: Ensure sufficient balance for gas fees (>0.1 ETH recommended)
3. **Saved Data**: Scripts save interaction data in `deployments/` folder
4. **Secrets**: Auction bid secrets are saved locally - don't lose them!
5. **Network**: Always specify `--network iitbhilaiBlockchain`

## Troubleshooting

**"Deployment info not found"**
- Run deployment scripts first

**"Insufficient balance"**
- Add more ETH to your account

**"Auction not started"**
- Wait for auction start time

**"Invalid reveal"**
- Check your secret matches the one used when placing bid

## Support

For issues or questions, check:
- Contract verification: `scripts/deploy/02-verify-deployment.js`
- Platform stats: Check `deployments/deployment-info.json`
- Transaction hashes on blockchain explorer