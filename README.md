# 🎨 Decentralized Artwork Trading Platform

A complete blockchain-based NFT marketplace with direct sales and sealed-bid auctions, built on Ethereum-compatible networks.

## 🌟 Features

- **NFT Tokenization**: ERC-721 compliant artwork tokens with metadata
- **Direct Sales**: First-come-first-served marketplace
- **Sealed-Bid Auctions**: Privacy-preserving auction mechanism
- **Royalty System**: Automatic payments to original creators
- **Commission Management**: Platform fee collection and withdrawal
- **Multi-Actor System**: Seller, Buyer, and Company roles

## 📊 Project Status

✅ **Stage 0**: Environment Setup - COMPLETE  
✅ **Stage 1**: Smart Contracts - COMPLETE (68 tests passing)  
✅ **Stage 2**: Deployment Scripts - COMPLETE  
✅ **Stage 3**: CLI Tools - COMPLETE  
⚠️ **Stage 4**: Frontend - Basic (CLI recommended)

## 🚀 Quick Start

### Prerequisites
```bash
node --version  # v18+ required
npm --version
```

### Installation
```bash
git clone <repository>
cd artwork-trading-platform
npm install
```

### Configuration

1. Copy `.env.example` to `.env`
2. Add your private key to `.env`
3. Verify network settings in `hardhat.config.cjs`

### Deploy
```bash
# Local testing
npx hardhat run scripts/deploy/01-deploy-contracts.js --network hardhat

# IIT Bhilai Blockchain
npx hardhat run scripts/deploy/01-deploy-contracts.js --network iitbhilaiBlockchain
```

## 📚 Documentation

- [CLI Guide](docs/CLI-GUIDE.md) - Complete command-line usage
- [Architecture](docs/ARCHITECTURE.md) - System design (to be created)
- [API Reference](docs/API.md) - Contract functions (to be created)

## 🎯 Usage Examples

### Seller: List Artwork
```bash
npx hardhat run scripts/interaction/seller/mint-and-register.js --network iitbhilaiBlockchain
```

### Buyer: Browse & Purchase
```bash
# Browse available artworks
npx hardhat run scripts/interaction/buyer/list-artworks.js --network iitbhilaiBlockchain

# Purchase specific artwork
npx hardhat run scripts/interaction/buyer/purchase-specific.js --network iitbhilaiBlockchain
```

### Auction Flow
```bash
# 1. Create auction
npx hardhat run scripts/interaction/seller/create-auction.js --network iitbhilaiBlockchain

# 2. Place sealed bid
npx hardhat run scripts/interaction/auction/place-bid.js --network iitbhilaiBlockchain

# 3. Reveal bid (after auction ends)
npx hardhat run scripts/interaction/auction/reveal-bid.js --network iitbhilaiBlockchain

# 4. Finalize auction
npx hardhat run scripts/interaction/auction/finalize-auction.js --network iitbhilaiBlockchain
```

## 🧪 Testing
```bash
# Run all tests
npx hardhat test

# Run specific test suite
npx hardhat test test/unit/ArtworkNFT.test.js
npx hardhat test test/unit/ArtworkMarketplace.test.js
npx hardhat test test/integration/FullFlow.test.js

# Run demo
npx hardhat run scripts/demo/full-demo.js --network hardhat
```

### Test Results

- **ArtworkNFT**: 25/25 passing 
- **ArtworkMarketplace**: 36/36 passing 
- **Integration**: 7/7 passing 
- **Total**: 68/68 tests passing 

## 📦 Deployed Contracts (IIT Bhilai)
```
Network: IIT Bhilai Blockchain
Chain ID: 491002

ArtworkNFT:         0xb2aA91Eeb5D0157Be4430D6a97b87d5DcDE6C61C
ArtworkMarketplace: 0xfF441224DF57b08C65E44A4B0e79843CC44adf58
```

## 🏗️ Project Structure
```
artwork-trading-platform/
├── contracts/
│   └── core/
│       ├── ArtworkNFT.sol           # ERC-721 NFT contract
│       └── ArtworkMarketplace.sol   # Marketplace & auction logic
├── scripts/
│   ├── deploy/                      # Deployment scripts
│   ├── interaction/                 # CLI interaction scripts
│   │   ├── seller/                  # Seller operations
│   │   ├── buyer/                   # Buyer operations
│   │   ├── auction/                 # Auction operations
│   │   └── company/                 # Admin operations
│   ├── utils/                       # Helper utilities
│   └── demo/                        # Demo scripts
├── test/
│   ├── unit/                        # Unit tests
│   └── integration/                 # Integration tests
├── frontend/                        # Web interface (basic)
├── deployments/                     # Deployment artifacts
└── docs/                            # Documentation
```

## 🔧 Configuration

### Network: IIT Bhilai Blockchain
```javascript
{
  chainId: 491002,
  rpcUrls: [
    "http://10.10.0.60:8550",
    "http://10.10.0.61:8550",
    "http://10.10.0.62:8550"
  ],
  currency: "iitbhCoin"
}
```

### Platform Settings

- **Registration Fee**: 0.01 ETH
- **Commission Rate**: 5% (500 basis points)
- **Royalty Percentage**: 2% (200 basis points)
- **Max Auction Duration**: 30 days

## 🛡️ Security Features

- ✅ ReentrancyGuard on all payment functions
- ✅ Access control (Ownable)
- ✅ Input validation
- ✅ Sealed-bid auction (anti-sniping)
- ✅ Automatic payment distribution
- ✅ NFT escrow during sales

## 🤝 Contributing

This is an academic project for IIT Bhilai. For issues or improvements:

1. Test thoroughly on local network
2. Verify on IIT Bhilai testnet
3. Document changes clearly

## 📄 License

MIT License - See LICENSE file for details

## 🙏 Acknowledgments

- OpenZeppelin for secure contract libraries
- Hardhat for development framework
- IIT Bhilai for blockchain infrastructure

## 📞 Support

For issues:
1. Check `docs/CLI-GUIDE.md`
2. Run verification: `scripts/deploy/02-verify-deployment.js`
3. Check deployment artifacts in `deployments/`

---

**Built with ❤️ for decentralized art trading**