# Artwork Trading Platform - Complete Documentation

## Table of Contents
1. [Project Overview](#project-overview)
2. [Blockchain Fundamentals](#blockchain-fundamentals)
3. [Architecture](#architecture)
4. [Smart Contracts Deep Dive](#smart-contracts-deep-dive)
5. [Transaction Flow](#transaction-flow)
6. [Actors & Roles](#actors--roles)
7. [Complete Workflows](#complete-workflows)
8. [Technical Implementation](#technical-implementation)
9. [Security & Best Practices](#security--best-practices)
10. [Interview Q&A](#interview-qa)

---

## Project Overview

### What Is This Project?

A **decentralized NFT marketplace** built on blockchain technology where:
- Artists can mint their artwork as NFTs (Non-Fungible Tokens)
- Sellers can list artworks for direct sale or auction
- Buyers can purchase artworks or participate in auctions
- Platform (company) earns commission on all transactions
- Original creators receive royalties on resales

### Why Blockchain?

Traditional marketplaces require:
- Central authority to manage transactions
- Trust in intermediaries
- Risk of single point of failure
- Censorship possibilities

**Our blockchain solution provides:**
- **Decentralization**: No single point of control
- **Transparency**: All transactions visible on-chain
- **Immutability**: Cannot alter past transactions
- **Trust-minimization**: Code enforces rules, not people
- **Ownership**: True digital ownership via NFTs

### Technology Stack

```
┌─────────────────────────────────────┐
│     Frontend (Optional Web UI)      │
│    HTML, CSS, JavaScript, ethers.js │
└──────────────┬──────────────────────┘
               │
┌──────────────▼──────────────────────┐
│         CLI Tools (Node.js)         │
│    Hardhat Scripts for Interaction  │
└──────────────┬──────────────────────┘
               │
┌──────────────▼──────────────────────┐
│      Smart Contracts (Solidity)     │
│    ArtworkNFT + ArtworkMarketplace  │
└──────────────┬──────────────────────┘
               │
┌──────────────▼──────────────────────┐
│    IIT Bhilai Blockchain Network    │
│      Ethereum-Compatible (EVM)      │
└─────────────────────────────────────┘
```

---

## Blockchain Fundamentals

### What is a Blockchain?

A blockchain is a **distributed, immutable ledger** of transactions:

```
Block 1          Block 2          Block 3
┌────────┐      ┌────────┐      ┌────────┐
│ Hash   │─────▶│ Hash   │─────▶│ Hash   │
│ Prev:0 │      │ Prev:1 │      │ Prev:2 │
│ Data   │      │ Data   │      │ Data   │
│ Time   │      │ Time   │      │ Time   │
└────────┘      └────────┘      └────────┘
```

**Key Properties:**
1. **Immutable**: Once written, cannot be changed
2. **Distributed**: Multiple nodes maintain copies
3. **Transparent**: Anyone can verify transactions
4. **Cryptographically Secure**: Hash functions ensure integrity

### Smart Contracts

**Definition**: Self-executing code deployed on blockchain

**How They Work:**
```
Traditional Contract          Smart Contract
┌────────────────┐           ┌────────────────┐
│ Written on     │           │ Written in     │
│ paper, requires│           │ code, executes │
│ lawyers and    │           │ automatically  │
│ courts         │           │ on blockchain  │
└────────────────┘           └────────────────┘
```

**Example:**
```solidity
// IF buyer sends 1 ETH
// THEN transfer NFT to buyer
// AND send payment to seller
// AND deduct commission
```

### Ethereum Virtual Machine (EVM)

The **runtime environment** where smart contracts execute:

```
┌─────────────────────────────────────┐
│         Your Smart Contract         │
└──────────────┬──────────────────────┘
               │
┌──────────────▼──────────────────────┐
│    EVM (Ethereum Virtual Machine)   │
│   - Processes transactions          │
│   - Executes smart contract code    │
│   - Updates blockchain state        │
└──────────────┬──────────────────────┘
               │
┌──────────────▼──────────────────────┐
│          Blockchain State           │
│   - Account balances                │
│   - Contract storage                │
│   - NFT ownership records           │
└─────────────────────────────────────┘
```

### Gas & Transaction Fees

**Gas**: Unit of computational work on blockchain

```
Transaction Cost = Gas Used × Gas Price

Example:
- Mint NFT: ~287,000 gas
- Gas Price: 20 Gwei (0.00000002 ETH)
- Total Cost: 287,000 × 0.00000002 = 0.00574 ETH
```

**Why Gas?**
- Prevents spam (costs money to execute)
- Compensates miners/validators
- Prioritizes important transactions

### Accounts & Addresses

**Two Types:**

1. **Externally Owned Accounts (EOA)**
   - Controlled by private key
   - Example: Your MetaMask wallet
   - Can initiate transactions

2. **Contract Accounts**
   - Controlled by code
   - Example: Our marketplace contract
   - Cannot initiate transactions (only respond)

**Address Format:**
```
0x22dF8eCDC37CDe6dB60E0e2de8FA878D4058dF17
  ^^                                    
  Indicates hexadecimal

Total: 40 hex characters = 160 bits
```

---

## Architecture

### System Architecture

```
┌────────────────────────────────────────────────────────────┐
│                    ARTWORK TRADING PLATFORM                 │
└────────────────────────────────────────────────────────────┘

┌─────────────────┐     ┌─────────────────┐     ┌─────────────────┐
│     SELLER      │     │      BUYER      │     │     COMPANY     │
│                 │     │                 │     │     (Admin)     │
│ - Mint NFT      │     │ - Browse        │     │ - Set fees      │
│ - List artwork  │     │ - Purchase      │     │ - Withdraw      │
│ - Create auction│     │ - Place bid     │     │   commission    │
└────────┬────────┘     └────────┬────────┘     └────────┬────────┘
         │                       │                       │
         └───────────────────────┼───────────────────────┘
                                 │
                    ┌────────────▼────────────┐
                    │   BLOCKCHAIN NETWORK    │
                    │   (IIT Bhilai Chain)    │
                    └────────────┬────────────┘
                                 │
         ┌───────────────────────┼───────────────────────┐
         │                       │                       │
┌────────▼────────┐    ┌─────────▼────────┐   ┌────────▼────────┐
│  ArtworkNFT     │    │ ArtworkMarketplace│   │  Blockchain     │
│   Contract      │◀───│     Contract      │   │     State       │
│                 │    │                   │   │                 │
│ - Token data    │    │ - Listings        │   │ - Balances      │
│ - Ownership     │    │ - Auctions        │   │ - Transactions  │
│ - Metadata      │    │ - Payments        │   │ - Events        │
└─────────────────┘    └───────────────────┘   └─────────────────┘
```

### Contract Interaction Diagram

```
┌──────────────────────────────────────────────────────────────┐
│                    SELLER MINTS NFT                          │
└──────────────────────────────────────────────────────────────┘

Seller                 ArtworkNFT              Blockchain
  │                       │                        │
  │─mintArtwork()────────▶│                        │
  │                       │                        │
  │                       │──Store metadata───────▶│
  │                       │──Create token──────────▶│
  │                       │──Set owner─────────────▶│
  │                       │                        │
  │◀─────tokenId──────────│                        │
  │                       │                        │


┌──────────────────────────────────────────────────────────────┐
│                 SELLER LISTS FOR SALE                        │
└──────────────────────────────────────────────────────────────┘

Seller              ArtworkNFT         Marketplace      Blockchain
  │                     │                   │               │
  │─approve()──────────▶│                   │               │
  │                     │──Grant approval──▶│               │
  │                     │                   │               │
  │─registerForDirectSale()────────────────▶│               │
  │  + 0.01 ETH fee                         │               │
  │                     │                   │               │
  │                     │◀──transferFrom────│               │
  │                     │    (NFT to escrow)│               │
  │                     │                   │               │
  │                     │                   │──Create listing▶│
  │                     │                   │──Store fee────▶│
  │◀─────listingId──────────────────────────│               │
  │                     │                   │               │


┌──────────────────────────────────────────────────────────────┐
│                    BUYER PURCHASES NFT                       │
└──────────────────────────────────────────────────────────────┘

Buyer              Marketplace         ArtworkNFT       Blockchain
  │                     │                   │               │
  │─purchaseArtwork()──▶│                   │               │
  │  + 2.5 ETH          │                   │               │
  │                     │                   │               │
  │                     │──Calculate splits─▶│               │
  │                     │  (commission,     │               │
  │                     │   royalty, seller)│               │
  │                     │                   │               │
  │                     │────transferFrom───▶│               │
  │                     │    (NFT to buyer) │               │
  │                     │                   │               │
  │                     │──Pay seller──────────────────────▶│
  │                     │──Pay royalty─────────────────────▶│
  │                     │──Store commission─────────────────▶│
  │                     │                   │               │
  │◀────success─────────│                   │               │
  │                     │                   │               │
```

### Data Flow Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                     DATA STORAGE LAYERS                      │
└─────────────────────────────────────────────────────────────┘

Layer 1: BLOCKCHAIN STATE
┌─────────────────────────────────────────┐
│ - Account balances (ETH amounts)        │
│ - Contract code (deployed bytecode)     │
│ - Contract storage (state variables)    │
└─────────────────────────────────────────┘

Layer 2: NFT CONTRACT STORAGE
┌─────────────────────────────────────────┐
│ mapping(tokenId => owner)               │
│ mapping(tokenId => metadata)            │
│ mapping(tokenId => originalCreator)     │
│ counter: _nextTokenId                   │
└─────────────────────────────────────────┘

Layer 3: MARKETPLACE CONTRACT STORAGE
┌─────────────────────────────────────────┐
│ mapping(listingId => Listing)           │
│ mapping(listingId => Auction)           │
│ mapping(listingId => Bids)              │
│ totalCommission: uint256                │
│ registrationFee: uint256                │
│ commissionRate: uint256                 │
└─────────────────────────────────────────┘

Layer 4: OFF-CHAIN (Optional)
┌─────────────────────────────────────────┐
│ - IPFS for images/large files           │
│ - Frontend cache for UI speed           │
│ - Event logs for history                │
└─────────────────────────────────────────┘
```

---

## Smart Contracts Deep Dive

### Contract 1: ArtworkNFT.sol

**Purpose**: ERC-721 compliant NFT for artwork tokenization

**Key Components:**

```solidity
contract ArtworkNFT is ERC721, ERC721URIStorage, Ownable {
    
    // STATE VARIABLES
    uint256 private _nextTokenId;           // Counter for token IDs
    uint256 public royaltyPercentage;       // Royalty % (200 = 2%)
    
    struct ArtworkMetadata {
        string title;                       // "Starry Night"
        string artist;                      // "Vincent van Gogh"
        string description;                 // "Beautiful painting..."
        string imageURI;                    // "ipfs://Qm..."
        address originalCreator;            // 0x123...
        uint256 mintedAt;                   // Unix timestamp
        bool exists;                        // Check if valid
    }
    
    mapping(uint256 => ArtworkMetadata) private _artworkMetadata;
    mapping(uint256 => address) private _originalCreators;
}
```

**Core Functions:**

1. **mintArtwork()**
```solidity
function mintArtwork(
    address to,
    string memory title,
    string memory artist,
    string memory description,
    string memory imageURI
) public returns (uint256)
```

**What it does:**
- Creates new NFT token
- Assigns unique token ID
- Stores metadata on-chain
- Sets ownership
- Records original creator (for royalties)

**Example:**
```
Input:
  to: 0xABC...
  title: "Digital Sunset"
  artist: "John Doe"
  description: "Beautiful artwork"
  imageURI: "ipfs://QmXYZ..."

Process:
  1. Increment _nextTokenId (1 → 2)
  2. _safeMint(0xABC..., 2)
  3. Store metadata for token 2
  4. Set originalCreator[2] = 0xABC...
  5. Emit ArtworkMinted event

Output:
  tokenId: 2
  Owner: 0xABC...
```

2. **calculateRoyalty()**
```solidity
function calculateRoyalty(uint256 tokenId, uint256 salePrice) 
    public view returns (uint256)
```

**Formula:**
```
Royalty = (salePrice × royaltyPercentage) / 10000

Example:
  salePrice = 10 ETH
  royaltyPercentage = 200 (2%)
  Royalty = (10 × 200) / 10000 = 0.2 ETH
```

**Why basis points?**
- Allows fractional percentages (2.5% = 250)
- Avoids floating point (blockchain doesn't support decimals)
- Standard in DeFi

3. **getArtworkMetadata()**
```solidity
function getArtworkMetadata(uint256 tokenId) 
    public view returns (ArtworkMetadata memory)
```

**Returns:**
```javascript
{
  title: "Starry Night",
  artist: "Vincent van Gogh",
  description: "...",
  imageURI: "ipfs://...",
  originalCreator: 0x123...,
  mintedAt: 1700000000,
  exists: true
}
```

### Contract 2: ArtworkMarketplace.sol

**Purpose**: Handles all marketplace operations

**Key Components:**

```solidity
contract ArtworkMarketplace is Ownable, ReentrancyGuard {
    
    // STATE VARIABLES
    ArtworkNFT public artworkNFT;           // Reference to NFT contract
    uint256 public registrationFee;         // 0.01 ETH
    uint256 public commissionRate;          // 500 = 5%
    uint256 public totalCommission;         // Accumulated fees
    
    enum SaleType { DIRECT, AUCTION }       // 0 or 1
    enum ArtworkStatus { 
        REGISTERED,                         // 0 = Active
        SOLD,                               // 1 = Completed
        CANCELLED                           // 2 = Cancelled
    }
    
    struct ArtworkListing {
        uint256 tokenId;                    // NFT token ID
        address seller;                     // Who listed it
        uint256 minPrice;                   // Minimum price
        SaleType saleType;                  // Direct or Auction
        ArtworkStatus status;               // Current status
        uint256 registrationTime;           // When listed
        bool exists;                        // Validity check
    }
    
    struct Auction {
        uint256 startTime;                  // Unix timestamp
        uint256 endTime;                    // Unix timestamp
        uint256 minBid;                     // Minimum bid
        address highestBidder;              // Current winner
        uint256 highestBid;                 // Highest amount
        bool finalized;                     // Is complete?
        bool exists;                        // Validity check
    }
    
    struct SealedBid {
        bytes32 sealedBid;                  // Hash of (amount + secret)
        uint256 deposit;                    // ETH deposited
        bool revealed;                      // Has been revealed?
        uint256 actualBid;                  // Real bid amount
    }
    
    mapping(uint256 => ArtworkListing) public listings;
    mapping(uint256 => Auction) public auctions;
    mapping(uint256 => mapping(address => SealedBid)) public sealedBids;
    mapping(uint256 => address[]) public bidders;
}
```

**Core Functions:**

1. **registerForDirectSale()**

```solidity
function registerForDirectSale(
    uint256 tokenId,
    uint256 minPrice
) external payable nonReentrant
```

**Flow:**
```
Step 1: Validate inputs
  ✓ msg.value >= registrationFee
  ✓ minPrice > 0
  ✓ msg.sender owns NFT
  ✓ NFT exists

Step 2: Transfer NFT to escrow
  artworkNFT.transferFrom(seller, marketplace, tokenId)
  
Step 3: Create listing
  listingId = _nextListingId++
  listings[listingId] = {
    tokenId: tokenId,
    seller: msg.sender,
    minPrice: minPrice,
    saleType: DIRECT,
    status: REGISTERED,
    registrationTime: block.timestamp
  }
  
Step 4: Collect registration fee
  totalCommission += msg.value
  
Step 5: Emit event
  emit ArtworkRegistered(...)
```

2. **purchaseArtwork()**

```solidity
function purchaseArtwork(uint256 listingId) 
    external payable nonReentrant
```

**Payment Distribution:**
```
Total Price: 10 ETH

1. Calculate Commission (5%):
   commission = 10 × 500 / 10000 = 0.5 ETH

2. Calculate Royalty (2%):
   royalty = 10 × 200 / 10000 = 0.2 ETH

3. Seller Payment:
   sellerAmount = 10 - 0.5 - 0.2 = 9.3 ETH

Distribution:
┌─────────────────────┐
│ Buyer: -10.0 ETH    │
├─────────────────────┤
│ Seller: +9.3 ETH    │
│ Creator: +0.2 ETH   │
│ Company: +0.5 ETH   │
└─────────────────────┘
```

**Flow:**
```
Step 1: Validate
  ✓ Listing exists and is REGISTERED
  ✓ Is direct sale (not auction)
  ✓ msg.value >= minPrice
  ✓ Buyer ≠ Seller

Step 2: Mark as sold
  listing.status = SOLD

Step 3: Calculate payments
  commission = (price × commissionRate) / 10000
  royalty = nft.calculateRoyalty(tokenId, price)
  sellerAmount = price - commission - royalty

Step 4: Transfer NFT
  nft.transferFrom(marketplace, buyer, tokenId)

Step 5: Distribute funds
  seller.call{value: sellerAmount}("")
  creator.call{value: royalty}("")
  totalCommission += commission

Step 6: Emit event
  emit ArtworkPurchased(...)
```

3. **placeBid() - Sealed Bid Auction**

```solidity
function placeBid(uint256 listingId, bytes32 sealedBid) 
    external payable nonReentrant
```

**Sealed Bid Concept:**
```
Why Sealed Bids?
- Prevents bid sniping (last-second bids)
- Ensures fair competition
- No one knows others' bids until reveal

How it works:
1. Bidder chooses: amount=1.5 ETH, secret="mysecret123"
2. Hash: keccak256(1.5 ETH + "mysecret123") = 0xabc...
3. Submit: sealedBid=0xabc..., deposit=1.5 ETH
4. After auction ends: reveal actual amount + secret
5. Contract verifies: keccak256(revealed) == stored hash
```

**Flow:**
```
Step 1: Validate
  ✓ Auction exists and is active
  ✓ Current time >= startTime
  ✓ Current time < endTime
  ✓ msg.value > 0 (deposit)
  ✓ Bidder hasn't bid already

Step 2: Store sealed bid
  sealedBids[listingId][bidder] = {
    sealedBid: hash,
    deposit: msg.value,
    revealed: false,
    actualBid: 0
  }

Step 3: Track bidder
  bidders[listingId].push(msg.sender)

Step 4: Emit event
  emit BidPlaced(...)
```

4. **revealBid()**

```solidity
function revealBid(
    uint256 listingId,
    uint256 bidAmount,
    bytes32 secret
) external nonReentrant
```

**Verification Process:**
```
Stored:     sealedBid = 0xabc...

Reveal:     bidAmount = 1.5 ETH
            secret = "mysecret123"

Compute:    hash = keccak256(1.5 ETH + "mysecret123")

Verify:     hash == 0xabc... ✓

If match:   ✓ Valid bid
            ✓ Update highest if greater
            ✓ Mark as revealed

If no match: ✗ Reject (invalid reveal)
```

**Flow:**
```
Step 1: Validate
  ✓ Auction ended (block.timestamp >= endTime)
  ✓ Not yet finalized
  ✓ Bid exists for this bidder
  ✓ Not already revealed

Step 2: Verify sealed bid
  computedHash = keccak256(bidAmount + secret)
  require(computedHash == sealedBid)
  require(bidAmount <= deposit)
  require(bidAmount >= minBid)

Step 3: Update auction state
  bid.revealed = true
  bid.actualBid = bidAmount
  
  if (bidAmount > auction.highestBid) {
    auction.highestBid = bidAmount
    auction.highestBidder = msg.sender
  }

Step 4: Emit event
  emit BidRevealed(...)
```

5. **finalizeAuction()**

```solidity
function finalizeAuction(uint256 listingId) 
    external nonReentrant
```

**Two Scenarios:**

**Scenario A: Winner Exists**
```
Winner: 0xBidder (bid: 5 ETH)
Losers: [0xUser1 (2 ETH), 0xUser2 (3 ETH)]

Actions:
1. Transfer NFT to winner
2. Calculate and distribute payments:
   - Commission: 5 × 5% = 0.25 ETH → Company
   - Royalty: 5 × 2% = 0.1 ETH → Creator
   - Seller: 5 - 0.25 - 0.1 = 4.65 ETH
3. Refund losers:
   - User1: 2 ETH
   - User2: 3 ETH
4. Refund winner's excess:
   - Winner deposited 5 ETH, bid 5 ETH
   - Excess: 0 ETH
```

**Scenario B: No Winner**
```
No valid bids revealed

Actions:
1. Return NFT to seller
2. Refund all deposits to bidders
3. Mark as cancelled
```

**Flow:**
```
Step 1: Validate
  ✓ Auction ended
  ✓ Not already finalized
  ✓ Listing is REGISTERED

Step 2: Check if winner exists
  if (auction.highestBidder != address(0)) {
    // Winner scenario
  } else {
    // No winner scenario
  }

Step 3: Handle winner scenario
  - Mark listing as SOLD
  - Calculate payment splits
  - Transfer NFT to winner
  - Pay seller, creator, company
  - Refund all bidders (losers get full, winner gets excess)

Step 4: Handle no-winner scenario
  - Mark listing as CANCELLED
  - Return NFT to seller
  - Refund all bidders completely

Step 5: Mark as finalized
  auction.finalized = true

Step 6: Emit events
  emit AuctionFinalized(...)
```

---

## Transaction Flow

### Direct Sale Complete Flow

```
TIME: T0 - Initial State
┌────────────────────────────────────────┐
│ Seller owns NFT (Token ID: 5)         │
│ Seller balance: 10 ETH                │
│ Buyer balance: 20 ETH                 │
│ Company commission: 0 ETH              │
└────────────────────────────────────────┘

TIME: T1 - Seller Mints NFT
Transaction 1: mintArtwork()
┌────────────────────────────────────────┐
│ FROM: Seller (0xSeller)                │
│ TO: ArtworkNFT Contract                │
│ VALUE: 0 ETH                           │
│ GAS: ~287,000                          │
│ DATA: {                                │
│   function: "mintArtwork",             │
│   params: {                            │
│     to: 0xSeller,                      │
│     title: "Sunset",                   │
│     artist: "John",                    │
│     description: "...",                │
│     imageURI: "ipfs://..."             │
│   }                                    │
│ }                                      │
└────────────────────────────────────────┘

BLOCKCHAIN STATE CHANGE:
- NFT Contract Storage:
  _nextTokenId: 4 → 5
  _artworkMetadata[5] = {...}
  _originalCreators[5] = 0xSeller
  ownerOf(5) = 0xSeller

- Event Emitted:
  ArtworkMinted(5, 0xSeller, 0xSeller, "Sunset", "John")

TIME: T2 - Seller Approves Marketplace
Transaction 2: approve()
┌────────────────────────────────────────┐
│ FROM: Seller                           │
│ TO: ArtworkNFT Contract                │
│ VALUE: 0 ETH                           │
│ GAS: ~48,000                           │
│ DATA: {                                │
│   function: "approve",                 │
│   params: {                            │
│     to: 0xMarketplace,                 │
│     tokenId: 5                         │
│   }                                    │
│ }                                      │
└────────────────────────────────────────┘

BLOCKCHAIN STATE CHANGE:
- NFT Contract Storage:
  approved[5] = 0xMarketplace

TIME: T3 - Seller Lists for Sale
Transaction 3: registerForDirectSale()
┌────────────────────────────────────────┐
│ FROM: Seller                           │
│ TO: Marketplace Contract               │
│ VALUE: 0.01 ETH (registration fee)    │
│ GAS: ~212,000                          │
│ DATA: {                                │
│   function: "registerForDirectSale",   │
│   params: {                            │
│     tokenId: 5,                        │
│     minPrice: 2.5 ETH                  │
│   }                                    │
│ }                                      │
└────────────────────────────────────────┘

INTERNAL CALLS:
1. Marketplace calls: artworkNFT.transferFrom(Seller, Marketplace, 5)
   - NFT moved to marketplace escrow
   
BLOCKCHAIN STATE CHANGE:
- Seller balance: 10 → 9.99 ETH (paid fee)
- NFT owner: Seller → Marketplace
- Marketplace Storage:
  _nextListingId: 0 → 1
  listings[1] = {
    tokenId: 5,
    seller: 0xSeller,
    minPrice: 2.5 ETH,
    saleType: DIRECT,
    status: REGISTERED
  }
  totalCommission: 0 → 0.01 ETH

- Event Emitted:
  ArtworkRegistered(1, 5, 0xSeller, 2.5 ETH, DIRECT)

TIME: T4 - Buyer Purchases
Transaction 4: purchaseArtwork()
┌────────────────────────────────────────┐
│ FROM: Buyer                            │
│ TO: Marketplace Contract               │
│ VALUE: 2.5 ETH (purchase price)       │
│ GAS: ~129,000                          │
│ DATA: {                                │
│   function: "purchaseArtwork",         │
│   params: {                            │
│     listingId: 1                       │
│   }                                    │
│ }                                      │
└────────────────────────────────────────┘

PAYMENT CALCULATION:
Total: 2.5 ETH
Commission (5%): 2.5 × 0.05 = 0.125 ETH
Royalty (2%): 2.5 × 0.02 = 0.05 ETH
Seller: 2.5 - 0.125 - 0.05 = 2.325 ETH

INTERNAL CALLS:
1. artworkNFT.transferFrom(Marketplace, Buyer, 5)
2. seller.call{value: 2.325}("")
3. creator.call{value: 0.05}("")  // Same as seller in this case
4. totalCommission += 0.125

BLOCKCHAIN STATE CHANGE:
- Buyer balance: 20 → 17.5 ETH (paid 2.5)
- Seller balance: 9.99 → 12.365 ETH (received 2.375 total)
- NFT owner: Marketplace → Buyer
- Marketplace Storage:
  listings[1].status = SOLD
  totalCommission: 0.01 → 0.135 ETH

- Event Emitted:
  ArtworkPurchased(1, 5, 0xBuyer, 0xSeller, 2.5 ETH)

TIME: T5 - Final State
┌────────────────────────────────────────┐
│ Buyer owns NFT (Token ID: 5)          │
│ Seller balance: 12.365 ETH (+2.365)   │
│ Buyer balance: 17.5 ETH (-2.5)        │
│ Company commission: 0.135 ETH         │
└────────────────────────────────────────┘
```

### Auction Complete Flow

```
TIME: T0 - Seller Creates Auction
Transaction 1: registerForAuction()
┌────────────────────────────────────────┐
│ Parameters:                            │
│ - tokenId: 10                          │
│ - minBid: 1.0 ETH                      │
│ - startTime: now + 1 hour              │
│ - endTime: now + 25 hours              │
│ - value: 0.01 ETH (fee)                │
└────────────────────────────────────────┘

STATE CHANGE:
- NFT transferred to marketplace escrow
- Listing created (ID: 2)
- Auction struct created:
  {
    startTime: T0 + 1h,
    endTime: T0 + 25h,
    minBid: 1.0 ETH,
    highestBidder: 0x0,
    highestBid: 0
  }

TIME: T1 (T0 + 1.5h) - Bidder1 Places Sealed Bid
Transaction 2: placeBid()
┌────────────────────────────────────────┐
│ Bidder1 decides:                       │
│ - bidAmount: 1.5 ETH                   │
│ - secret: "password123"                │
│                                        │
│ Creates sealed bid:                    │
│ hash = keccak256(1.5 ETH + "password123")│
│      = 0xabc123...                     │
│                                        │
│ Submits:                               │
│ - sealedBid: 0xabc123...               │
│ - deposit: 1.5 ETH                     │
└────────────────────────────────────────┘

STATE CHANGE:
- Bidder1 balance: -1.5 ETH
- sealedBids[2][Bidder1] = {
    sealedBid: 0xabc123...,
    deposit: 1.5 ETH,
    revealed: false
  }
- bidders[2] = [Bidder1]

TIME: T2 (T0 + 2h) - Bidder2 Places Sealed Bid
Transaction 3: placeBid()
┌────────────────────────────────────────┐
│ Bidder2 decides:                       │
│ - bidAmount: 2.0 ETH                   │
│ - secret: "mysecret456"                │
│                                        │
│ Creates sealed bid:                    │
│ hash = keccak256(2.0 ETH + "mysecret456")│
│      = 0xdef456...                     │
│                                        │
│ Submits:                               │
│ - sealedBid: 0xdef456...               │
│ - deposit: 2.0 ETH                     │
└────────────────────────────────────────┘

STATE CHANGE:
- Bidder2 balance: -2.0 ETH
- sealedBids[2][Bidder2] = {...}
- bidders[2] = [Bidder1, Bidder2]

TIME: T3 (T0 + 25.5h) - Auction Ends
[No transaction, just time passes]

Current state:
- 2 sealed bids placed
- No one knows who bid what
- Auction is closed to new bids

TIME: T4 (T0 + 26h) - Bidder1 Reveals
Transaction 4: revealBid()
┌────────────────────────────────────────┐
│ Bidder1 reveals:                       │
│ - bidAmount: 1.5 ETH                   │
│ - secret: "password123"                │
│                                        │
│ Contract verifies:                     │
│ computed = keccak256(1.5 + "password123")│
│          = 0xabc123... ✓               │
│ matches stored sealedBid ✓             │
│ bidAmount <= deposit ✓                 │
│ bidAmount >= minBid ✓                  │
└────────────────────────────────────────┘

STATE CHANGE:
- sealedBids[2][Bidder1].revealed = true
- sealedBids[2][Bidder1].actualBid = 1.5 ETH
- auction.highestBid = 1.5 ETH
- auction.highestBidder = Bidder1

TIME: T5 (T0 + 26.5h) - Bidder2 Reveals
Transaction 5: revealBid()
┌────────────────────────────────────────┐
│ Bidder2 reveals:                       │
│ - bidAmount: 2.0 ETH                   │
│ - secret: "mysecret456"                │
│                                        │
│ Contract verifies: ✓                   │
│ 2.0 ETH > 1.5 ETH (current highest)    │
└────────────────────────────────────────┘

STATE CHANGE:
- sealedBids[2][Bidder2].revealed = true
- sealedBids[2][Bidder2].actualBid = 2.0 ETH
- auction.highestBid = 2.0 ETH
- auction.highestBidder = Bidder2

TIME: T6 (T0 + 27h) - Finalize Auction
Transaction 6: finalizeAuction()
┌────────────────────────────────────────┐
│ Winner: Bidder2 (2.0 ETH)              │
│ Loser: Bidder1 (1.5 ETH)               │
│                                        │
│ Payments:                              │
│ Commission: 2.0 × 5% = 0.1 ETH         │
│ Royalty: 2.0 × 2% = 0.04 ETH          │
│ Seller: 2.0 - 0.1 - 0.04 = 1.86 ETH   │
│                                        │
│ Refunds:                               │
│ Bidder1: 1.5 ETH (full deposit)        │
│ Bidder2: 0 ETH (used entire deposit)   │
└────────────────────────────────────────┘

INTERNAL CALLS:
1. artworkNFT.transferFrom(Marketplace, Bidder2, 10)
2. seller.call{value: 1.86}("")
3. creator.call{value: 0.04}("")
4. bidder1.call{value: 1.5}("")
5. totalCommission += 0.1

FINAL STATE CHANGE:
- NFT owner: Marketplace → Bidder2
- Seller balance: +1.9 ETH (1.86 + 0.04 royalty to self)
- Bidder1 balance: +1.5 ETH (refunded)
- Bidder2 balance: -2.0 ETH (won, paid full bid)
- Company commission: +0.11 ETH (0.01 reg + 0.1 sale)
- listing[2].status = SOLD
- auction[2].finalized = true
```

---

## Actors & Roles

### Actor 1: Seller (Original Owner)

**Identity:** Person who creates/owns artwork

**Ethereum Address:** EOA (Externally Owned Account)
- Example: `0x22dF8eCDC37CDe6dB60E0e2de8FA878D4058dF17`
- Controlled by private key in MetaMask

**Capabilities:**
```
✓ Mint new artwork NFTs
✓ List artworks for direct sale
✓ Create auctions
✓ Cancel unsold listings
✓ Set artwork metadata
✓ Receive payments from sales
```

**Workflow Example:**
```
1. Connect wallet (MetaMask)
2. Sign transaction to mint NFT
   - Pay gas fee (~0.0057 ETH)
   - Receive token ID (e.g., 5)
3. Approve marketplace to handle NFT
   - Pay gas fee (~0.001 ETH)
4. List for sale
   - Pay registration fee (0.01 ETH)
   - Set minimum price (e.g., 2.5 ETH)
5. Wait for buyer
6. Receive payment automatically
   - Get 95% of price (minus commission)
   - Minus royalty if not original creator
```

**Revenue Breakdown:**
```
Scenario: Sell artwork for 10 ETH

If seller is original creator:
  Sale price: 10 ETH
  Commission (5%): -0.5 ETH
  Royalty (2%): -0.2 ETH (but you receive it back)
  Net received: 9.5 ETH

If seller bought from someone else:
  Sale price: 10 ETH
  Commission (5%): -0.5 ETH
  Royalty (2%): -0.2 ETH (goes to original creator)
  Net received: 9.3 ETH
```

### Actor 2: Buyer

**Identity:** Person who purchases artwork

**Ethereum Address:** EOA
- Example: `0x96dCa7C36e69eAC15fE3BFAA406EfF885eFA0018`

**Capabilities:**
```
✓ Browse available artworks
✓ Purchase direct sale artworks
✓ Place bids in auctions
✓ Reveal bids after auction ends
✓ Receive NFT ownership
✓ Resell artwork later (becomes seller)
```

**Direct Purchase Workflow:**
```
1. Browse marketplace
2. Select artwork (Listing ID: 3)
3. Check price (2.5 ETH)
4. Click "Purchase"
5. MetaMask prompts:
   - Amount: 2.5 ETH
   - Gas fee: ~0.003 ETH
   - Total: ~2.503 ETH
6. Confirm transaction
7. Wait for confirmation (~15 seconds)
8. Receive NFT ownership
```

**Auction Bidding Workflow:**
```
Phase 1: Place Sealed Bid
1. Find active auction (Listing ID: 7)
2. Decide bid: 1.5 ETH
3. Choose secret: "mypassword123"
4. Submit sealed bid
   - Contract creates hash
   - Deposit 1.5 ETH
5. Wait for auction to end

Phase 2: Reveal Bid
1. After auction ends
2. Click "Reveal Bid"
3. Enter same secret: "mypassword123"
4. Submit reveal transaction
5. Contract verifies hash matches

Phase 3: Finalization
1. Wait for auction finalization
2. If you won:
   - Receive NFT
   - Excess deposit refunded
3. If you lost:
   - Full deposit refunded
```

**Cost Analysis:**
```
Winning Auction Bid:
  Bid amount: 2.0 ETH
  Deposit required: 2.0 ETH
  Gas for placing: ~0.003 ETH
  Gas for revealing: ~0.002 ETH
  Total spent: 2.005 ETH
  Receive: NFT

Losing Auction Bid:
  Deposit: 1.5 ETH
  Gas for placing: ~0.003 ETH
  Gas for revealing: ~0.002 ETH
  Refund: 1.5 ETH
  Net cost: 0.005 ETH (only gas)
```

### Actor 3: Company (Platform Owner)

**Identity:** Platform administrator

**Ethereum Address:** Contract owner EOA
- The address that deployed the contracts
- Has special privileges

**Capabilities:**
```
✓ Deploy contracts (one-time)
✓ Withdraw accumulated commission
✓ Update registration fee
✓ Update commission rate
✓ View platform statistics
✓ Emergency pause (if implemented)
```

**Revenue Model:**
```
Income Sources:
1. Registration fees: 0.01 ETH per listing
2. Commission: 5% of all sales

Example Monthly Revenue:
  100 artworks listed: 100 × 0.01 = 1 ETH
  50 artworks sold at avg 5 ETH: 250 ETH total
  Commission on sales: 250 × 0.05 = 12.5 ETH
  Total monthly: 1 + 12.5 = 13.5 ETH
```

**Withdrawal Workflow:**
```
1. Check accumulated commission
   - Read totalCommission variable
   - Example: 5.75 ETH

2. Execute withdrawal
   - Call withdrawCommission()
   - Pay gas fee (~0.0007 ETH)

3. Receive funds
   - 5.75 ETH transferred to owner address
   - totalCommission reset to 0

4. Can withdraw anytime
   - No minimum required
   - No cooldown period
```

**Admin Operations:**
```
Update Registration Fee:
  Current: 0.01 ETH
  New: 0.02 ETH
  
  Code: marketplace.setRegistrationFee(0.02 ether)
  Effect: Future listings cost 0.02 ETH
  Note: Doesn't affect existing listings

Update Commission Rate:
  Current: 5% (500 basis points)
  New: 7.5% (750 basis points)
  
  Code: marketplace.setCommissionRate(750)
  Effect: Future sales use 7.5% commission
  Note: Doesn't affect pending sales
```

### Actor 4: Original Creator (Special Role)

**Identity:** Person who first minted the artwork

**Relationship:** Can be same or different from current seller

**Role:**
```
Passive income through royalties

Example:
  1. Artist mints and sells artwork for 5 ETH
  2. Buyer1 resells to Buyer2 for 10 ETH
  3. Artist receives: 10 × 2% = 0.2 ETH royalty
  4. Buyer2 resells to Buyer3 for 20 ETH
  5. Artist receives: 20 × 2% = 0.4 ETH royalty
  
Lifetime earnings: 5 + 0.2 + 0.4 = 5.6 ETH
```

**Tracking:**
```solidity
// Original creator never changes
_originalCreators[tokenId] = 0xArtist

// Current owner can change
ownerOf(tokenId) = 0xCurrentOwner

// Every sale:
royalty = (salePrice × 2%) / 100
transfer(royalty, _originalCreators[tokenId])
```

---

## Complete Workflows

### Workflow 1: Complete Direct Sale

```
┌─────────────────────────────────────────────────────────────┐
│                    DIRECT SALE LIFECYCLE                     │
└─────────────────────────────────────────────────────────────┘

Phase 1: ARTWORK CREATION
┌──────────────────────────────────────┐
│ Seller Actions:                      │
│ 1. Create artwork (off-chain)        │
│ 2. Upload image to IPFS              │
│ 3. Get IPFS URI                      │
│    Result: ipfs://QmXYZ...           │
└──────────────────────────────────────┘

Phase 2: NFT MINTING
┌──────────────────────────────────────┐
│ Blockchain Transaction:              │
│ Function: mintArtwork()              │
│ Sender: Seller                       │
│ Gas Cost: ~287,000 gas               │
│                                      │
│ Input:                               │
│ - to: 0xSeller                       │
│ - title: "Sunset Dream"              │
│ - artist: "John Doe"                 │
│ - description: "Beautiful..."        │
│ - imageURI: "ipfs://QmXYZ..."        │
│                                      │
│ Output:                              │
│ - tokenId: 15                        │
│ - Owner: 0xSeller                    │
│ - Stored on blockchain               │
└──────────────────────────────────────┘

Phase 3: MARKETPLACE APPROVAL
┌──────────────────────────────────────┐
│ Blockchain Transaction:              │
│ Function: approve()                  │
│ Sender: Seller                       │
│ Gas Cost: ~48,000 gas                │
│                                      │
│ Purpose:                             │
│ - Allow marketplace to transfer NFT  │
│ - Required for escrow                │
│                                      │
│ Input:                               │
│ - spender: 0xMarketplace             │
│ - tokenId: 15                        │
│                                      │
│ State Change:                        │
│ - approved[15] = 0xMarketplace       │
└──────────────────────────────────────┘

Phase 4: LISTING CREATION
┌──────────────────────────────────────┐
│ Blockchain Transaction:              │
│ Function: registerForDirectSale()    │
│ Sender: Seller                       │
│ Value: 0.01 ETH (registration fee)   │
│ Gas Cost: ~212,000 gas               │
│                                      │
│ Input:                               │
│ - tokenId: 15                        │
│ - minPrice: 3.5 ETH                  │
│                                      │
│ Internal Operations:                 │
│ 1. Validate inputs                   │
│ 2. Transfer NFT to marketplace       │
│    nft.transferFrom(Seller,          │
│                     Marketplace, 15) │
│ 3. Create listing record             │
│ 4. Store registration fee            │
│                                      │
│ Output:                              │
│ - listingId: 8                       │
│ - NFT in escrow                      │
│ - Visible to buyers                  │
└──────────────────────────────────────┘

Phase 5: BUYER DISCOVERY
┌──────────────────────────────────────┐
│ Off-chain Actions:                   │
│ 1. Buyer browses marketplace         │
│ 2. Sees listing #8                   │
│    - Image from IPFS                 │
│    - Metadata from blockchain        │
│    - Price: 3.5 ETH                  │
│ 3. Decides to purchase               │
└──────────────────────────────────────┘

Phase 6: PURCHASE EXECUTION
┌──────────────────────────────────────┐
│ Blockchain Transaction:              │
│ Function: purchaseArtwork()          │
│ Sender: Buyer                        │
│ Value: 3.5 ETH                       │
│ Gas Cost: ~129,000 gas               │
│                                      │
│ Internal Operations:                 │
│                                      │
│ Step 1: Validate                     │
│ ✓ Listing exists                     │
│ ✓ Status is REGISTERED               │
│ ✓ Type is DIRECT                     │
│ ✓ Payment >= minPrice                │
│ ✓ Buyer ≠ Seller                     │
│                                      │
│ Step 2: Calculate Payments           │
│ totalPrice = 3.5 ETH                 │
│ commission = 3.5 × 5% = 0.175 ETH    │
│ royalty = 3.5 × 2% = 0.07 ETH       │
│ sellerAmount = 3.5 - 0.175 - 0.07    │
│              = 3.255 ETH             │
│                                      │
│ Step 3: Transfer NFT                 │
│ nft.transferFrom(Marketplace,        │
│                  Buyer, 15)          │
│                                      │
│ Step 4: Distribute Payments          │
│ - Seller receives: 3.255 ETH         │
│ - Creator receives: 0.07 ETH         │
│ - Company receives: 0.175 ETH        │
│                                      │
│ Step 5: Update State                 │
│ - listing.status = SOLD              │
│ - totalCommission += 0.175           │
│                                      │
│ Final State:                         │
│ - Buyer owns NFT #15                 │
│ - Seller received 3.325 ETH          │
│ - Transaction complete               │
└──────────────────────────────────────┘

Phase 7: POST-SALE
┌──────────────────────────────────────┐
│ On-chain State:                      │
│ - NFT owner: 0xBuyer                 │
│ - Original creator: 0xSeller         │
│ - Listing status: SOLD               │
│                                      │
│ Buyer can now:                       │
│ - View NFT in wallet                 │
│ - Display on profile                 │
│ - Resell on marketplace              │
│ - Transfer to others                 │
│                                      │
│ If buyer resells:                    │
│ - Original seller gets 2% royalty    │
│ - Company gets 5% commission         │
│ - Buyer keeps remainder              │
└──────────────────────────────────────┘
```

### Workflow 2: Complete Auction

```
┌─────────────────────────────────────────────────────────────┐
│                    AUCTION LIFECYCLE                         │
└─────────────────────────────────────────────────────────────┘

Phase 1: AUCTION CREATION
┌──────────────────────────────────────┐
│ Seller Decision:                     │
│ - Artwork: Token #20                 │
│ - Minimum bid: 2.0 ETH               │
│ - Duration: 24 hours                 │
│ - Start: Immediate                   │
└──────────────────────────────────────┘

┌──────────────────────────────────────┐
│ Blockchain Transaction:              │
│ Function: registerForAuction()       │
│ Sender: Seller                       │
│ Value: 0.01 ETH (fee)                │
│                                      │
│ Input:                               │
│ - tokenId: 20                        │
│ - minBid: 2.0 ETH                    │
│ - startTime: now                     │
│ - endTime: now + 24h                 │
│                                      │
│ Creates:                             │
│ - Listing #10 (AUCTION type)         │
│ - Auction structure:                 │
│   {                                  │
│     startTime: T0,                   │
│     endTime: T0 + 24h,               │
│     minBid: 2.0 ETH,                 │
│     highestBidder: null,             │
│     highestBid: 0                    │
│   }                                  │
│                                      │
│ NFT Status:                          │
│ - Transferred to marketplace escrow  │
│ - Locked until auction ends          │
└──────────────────────────────────────┘

Phase 2: BIDDING PERIOD (Hidden Bids)
┌──────────────────────────────────────┐
│ Timeline: T0 to T0+24h               │
│                                      │
│ Bidder A (at T0+2h):                 │
│ Decision: Bid 2.5 ETH                │
│ Secret: "alpha123"                   │
│                                      │
│ Process:                             │
│ 1. Create hash locally:              │
│    hash_A = keccak256(               │
│      2.5 ETH + "alpha123"            │
│    )                                 │
│    = 0xABC...                        │
│                                      │
│ 2. Submit transaction:               │
│    placeBid(10, 0xABC...)            │
│    value: 2.5 ETH                    │
│                                      │
│ 3. Blockchain stores:                │
│    sealedBids[10][A] = {             │
│      hash: 0xABC...,                 │
│      deposit: 2.5 ETH,               │
│      revealed: false                 │
│    }                                 │
│                                      │
│ 4. State:                            │
│    - A's bid is SECRET               │
│    - 2.5 ETH held in escrow          │
│    - No one knows bid amount         │
└──────────────────────────────────────┘

┌──────────────────────────────────────┐
│ Bidder B (at T0+5h):                 │
│ Decision: Bid 3.0 ETH                │
│ Secret: "beta456"                    │
│                                      │
│ Process: (same as Bidder A)          │
│ hash_B = keccak256(                  │
│   3.0 ETH + "beta456"                │
│ )                                    │
│ = 0xDEF...                           │
│                                      │
│ Submit: placeBid(10, 0xDEF...)       │
│ Deposit: 3.0 ETH                     │
│                                      │
│ State:                               │
│ - B's bid is SECRET                  │
│ - 3.0 ETH held in escrow             │
│ - A doesn't know B's amount          │
│ - B doesn't know A's amount          │
└──────────────────────────────────────┘

┌──────────────────────────────────────┐
│ Bidder C (at T0+10h):                │
│ Decision: Bid 2.8 ETH                │
│ Secret: "gamma789"                   │
│                                      │
│ Process: (same as above)             │
│ hash_C = keccak256(...)              │
│ Submit: placeBid(...)                │
│ Deposit: 2.8 ETH                     │
│                                      │
│ Auction State at T0+10h:             │
│ - 3 sealed bids placed               │
│ - Total deposits: 8.3 ETH            │
│ - No one knows ranking               │
│ - Bidding still open                 │
└──────────────────────────────────────┘

Phase 3: AUCTION ENDS
┌──────────────────────────────────────┐
│ At T0+24h:                           │
│ - Bidding closes automatically       │
│ - No new bids accepted               │
│ - All bids still secret              │
│ - Reveal phase begins                │
└──────────────────────────────────────┘

Phase 4: REVEAL PERIOD
┌──────────────────────────────────────┐
│ Bidder A Reveals (at T0+24.5h):      │
│ Transaction: revealBid()             │
│                                      │
│ Input:                               │
│ - listingId: 10                      │
│ - bidAmount: 2.5 ETH                 │
│ - secret: "alpha123"                 │
│                                      │
│ Contract Verification:               │
│ 1. Compute hash:                     │
│    computed = keccak256(             │
│      2.5 ETH + "alpha123"            │
│    )                                 │
│    = 0xABC...                        │
│                                      │
│ 2. Compare with stored:              │
│    computed == stored ✓              │
│                                      │
│ 3. Validate:                         │
│    2.5 ETH <= 2.5 ETH deposit ✓      │
│    2.5 ETH >= 2.0 ETH minBid ✓       │
│                                      │
│ 4. Update state:                     │
│    sealedBids[10][A].revealed = true │
│    sealedBids[10][A].actualBid = 2.5 │
│    auction.highestBid = 2.5          │
│    auction.highestBidder = A         │
│                                      │
│ Current Leader: A with 2.5 ETH       │
└──────────────────────────────────────┘

┌──────────────────────────────────────┐
│ Bidder C Reveals (at T0+25h):        │
│ Input:                               │
│ - bidAmount: 2.8 ETH                 │
│ - secret: "gamma789"                 │
│                                      │
│ Verification: ✓                      │
│                                      │
│ Update:                              │
│ - 2.8 ETH > 2.5 ETH (current)        │
│ - auction.highestBid = 2.8           │
│ - auction.highestBidder = C          │
│                                      │
│ Current Leader: C with 2.8 ETH       │
└──────────────────────────────────────┘

┌──────────────────────────────────────┐
│ Bidder B Reveals (at T0+25.5h):      │
│ Input:                               │
│ - bidAmount: 3.0 ETH                 │
│ - secret: "beta456"                  │
│                                      │
│ Verification: ✓                      │
│                                      │
│ Update:                              │
│ - 3.0 ETH > 2.8 ETH (current)        │
│ - auction.highestBid = 3.0           │
│ - auction.highestBidder = B          │
│                                      │
│ Final Leader: B with 3.0 ETH         │
└──────────────────────────────────────┘

Phase 5: FINALIZATION
┌──────────────────────────────────────┐
│ Transaction: finalizeAuction(10)     │
│ Sender: Anyone (usually seller)      │
│                                      │
│ Auction Results:                     │
│ - Winner: Bidder B                   │
│ - Winning Bid: 3.0 ETH               │
│ - Losers: A (2.5), C (2.8)           │
│                                      │
│ Payment Calculation:                 │
│ Total: 3.0 ETH                       │
│ Commission: 3.0 × 5% = 0.15 ETH      │
│ Royalty: 3.0 × 2% = 0.06 ETH        │
│ Seller: 3.0 - 0.15 - 0.06 = 2.79 ETH│
│```markdown
│                                      │
│ Execution Steps:                     │
│                                      │
│ 1. Transfer NFT:                     │
│    nft.transferFrom(                 │
│      Marketplace,                    │
│      Bidder_B,                       │
│      tokenId: 20                     │
│    )                                 │
│                                      │
│ 2. Distribute Payments:              │
│    a) Seller receives:               │
│       transfer(Seller, 2.79 ETH)     │
│                                      │
│    b) Original creator:              │
│       transfer(Creator, 0.06 ETH)    │
│       (may be same as seller)        │
│                                      │
│    c) Company commission:            │
│       totalCommission += 0.15 ETH    │
│                                      │
│ 3. Refund Losing Bidders:            │
│    a) Bidder A:                      │
│       - Deposited: 2.5 ETH           │
│       - Bid: 2.5 ETH                 │
│       - Lost auction                 │
│       - Refund: 2.5 ETH (full)       │
│       transfer(A, 2.5 ETH)           │
│                                      │
│    b) Bidder C:                      │
│       - Deposited: 2.8 ETH           │
│       - Bid: 2.8 ETH                 │
│       - Lost auction                 │
│       - Refund: 2.8 ETH (full)       │
│       transfer(C, 2.8 ETH)           │
│                                      │
│ 4. Refund Winner's Excess:           │
│    Bidder B:                         │
│    - Deposited: 3.0 ETH              │
│    - Winning bid: 3.0 ETH            │
│    - Excess: 0 ETH                   │
│    - No refund needed                │
│                                      │
│ 5. Update State:                     │
│    - listing.status = SOLD           │
│    - auction.finalized = true        │
│    - Clear sealed bids               │
│                                      │
│ Final Balances:                      │
│ ┌────────────────────────────────┐  │
│ │ Seller:   +2.85 ETH            │  │
│ │           (2.79 + 0.06 royalty)│  │
│ │                                │  │
│ │ Bidder A: ±0 ETH               │  │
│ │           (got deposit back)   │  │
│ │                                │  │
│ │ Bidder B: -3.0 ETH             │  │
│ │           (won, owns NFT)      │  │
│ │                                │  │
│ │ Bidder C: ±0 ETH               │  │
│ │           (got deposit back)   │  │
│ │                                │  │
│ │ Company:  +0.16 ETH            │  │
│ │           (0.01 reg + 0.15 com)│  │
│ └────────────────────────────────┘  │
└──────────────────────────────────────┘

Phase 6: POST-AUCTION
┌──────────────────────────────────────┐
│ Final State:                         │
│ - NFT #20 owner: Bidder B            │
│ - Original creator: Seller           │
│ - Transaction complete               │
│ - All participants settled           │
│                                      │
│ Bidder B now can:                    │
│ - Hold NFT in collection             │
│ - Resell (seller gets royalty)       │
│ - Transfer to another address        │
│                                      │
│ Losing bidders:                      │
│ - Lost only gas fees (~0.005 ETH)    │
│ - Can bid on other auctions          │
└──────────────────────────────────────┘
```

### Workflow 3: Secondary Market Sale (Royalty Flow)

```
┌─────────────────────────────────────────────────────────────┐
│              SECONDARY MARKET SALE (WITH ROYALTY)            │
└─────────────────────────────────────────────────────────────┘

Initial State:
┌──────────────────────────────────────┐
│ NFT #25                              │
│ - Original Creator: Artist_A         │
│ - Current Owner: Collector_B         │
│ - Created: 6 months ago              │
│ - Original sale: 5 ETH               │
└──────────────────────────────────────┘

Transaction History:
┌──────────────────────────────────────┐
│ T0: Artist_A mints NFT #25           │
│     Cost: Gas only                   │
│                                      │
│ T1: Artist_A sells to Collector_B    │
│     Price: 5 ETH                     │
│     Artist_A receives: 4.65 ETH      │
│     (5 ETH - 5% commission - reg fee)│
│                                      │
│ T2 (Now): Collector_B resells        │
│           to Collector_C             │
└──────────────────────────────────────┘

Resale Process:
┌──────────────────────────────────────┐
│ Step 1: Collector_B Lists            │
│ - Price: 15 ETH (200% appreciation!)│
│ - Pays registration: 0.01 ETH        │
│ - NFT goes to escrow                 │
│                                      │
│ Step 2: Collector_C Purchases        │
│ - Pays: 15 ETH                       │
│                                      │
│ Step 3: Payment Distribution         │
│                                      │
│ Total: 15 ETH                        │
│                                      │
│ Calculate splits:                    │
│ ┌──────────────────────────────────┐ │
│ │ Commission (5%):                 │ │
│ │ 15 × 0.05 = 0.75 ETH             │ │
│ │ → Company                        │ │
│ │                                  │ │
│ │ Royalty (2%):                    │ │
│ │ 15 × 0.02 = 0.3 ETH              │ │
│ │ → Artist_A (original creator)    │ │
│ │                                  │ │
│ │ Seller payment:                  │ │
│ │ 15 - 0.75 - 0.3 = 13.95 ETH      │ │
│ │ → Collector_B                    │ │
│ └──────────────────────────────────┘ │
│                                      │
│ Smart Contract Execution:            │
│ 1. Transfer NFT:                     │
│    Marketplace → Collector_C         │
│                                      │
│ 2. Pay seller:                       │
│    contract → Collector_B: 13.95 ETH │
│                                      │
│ 3. Pay royalty:                      │
│    contract → Artist_A: 0.3 ETH      │
│    ⭐ Artist gets paid automatically!│
│                                      │
│ 4. Store commission:                 │
│    totalCommission += 0.75 ETH       │
└──────────────────────────────────────┘

Financial Summary:
┌──────────────────────────────────────┐
│ Artist_A Lifetime Earnings:          │
│ - Primary sale: 4.65 ETH             │
│ - Royalty (resale): 0.3 ETH          │
│ - Total: 4.95 ETH                    │
│ - From single artwork!               │
│                                      │
│ Collector_B Profit:                  │
│ - Bought for: 5 ETH                  │
│ - Sold for: 15 ETH (gross)           │
│ - Received: 13.95 ETH (net)          │
│ - Profit: 13.95 - 5 = 8.95 ETH      │
│ - ROI: 179%                          │
│                                      │
│ Collector_C Investment:              │
│ - Paid: 15 ETH                       │
│ - Now owns NFT #25                   │
│ - Can resell in future               │
│   (Artist_A gets another royalty!)  │
│                                      │
│ Company Revenue:                     │
│ - Registration (B's listing): 0.01   │
│ - Commission: 0.75 ETH               │
│ - Total: 0.76 ETH                    │
└──────────────────────────────────────┘

Perpetual Royalty Example:
┌──────────────────────────────────────┐
│ If NFT #25 continues trading:        │
│                                      │
│ Sale 3: C → D for 20 ETH             │
│ Artist_A royalty: 0.4 ETH            │
│                                      │
│ Sale 4: D → E for 25 ETH             │
│ Artist_A royalty: 0.5 ETH            │
│                                      │
│ Sale 5: E → F for 30 ETH             │
│ Artist_A royalty: 0.6 ETH            │
│                                      │
│ Artist_A Total Royalties:            │
│ 0.3 + 0.4 + 0.5 + 0.6 = 1.8 ETH     │
│ Plus original sale: 4.65 ETH         │
│ Grand Total: 6.45 ETH                │
│                                      │
│ All automated by smart contract!     │
└──────────────────────────────────────┘
```

---

## Technical Implementation

### Deployment Details

```
┌─────────────────────────────────────────────────────────────┐
│                    DEPLOYMENT PROCESS                        │
└─────────────────────────────────────────────────────────────┘

Step 1: Contract Compilation
┌──────────────────────────────────────┐
│ Command: npx hardhat compile         │
│                                      │
│ Process:                             │
│ 1. Read Solidity files              │
│    - ArtworkNFT.sol                  │
│    - ArtworkMarketplace.sol          │
│                                      │
│ 2. Compile to bytecode               │
│    - Converts to EVM instructions    │
│    - Optimizes gas usage             │
│                                      │
│ 3. Generate artifacts                │
│    artifacts/                        │
│    └── contracts/                    │
│        ├── ArtworkNFT.json           │
│        │   ├── abi: [...]            │
│        │   └── bytecode: "0x6080..." │
│        └── ArtworkMarketplace.json   │
│                                      │
│ Output: Deployable bytecode          │
└──────────────────────────────────────┘

Step 2: Network Connection
┌──────────────────────────────────────┐
│ Network: IIT Bhilai Blockchain       │
│ Chain ID: 491002                     │
│ RPC URL: http://10.10.0.60:8550     │
│                                      │
│ Deployer Account:                    │
│ Address: 0x22dF8e...                 │
│ Balance: 0.999 ETH                   │
│ Private Key: From .env file          │
└──────────────────────────────────────┘

Step 3: Deploy ArtworkNFT
┌──────────────────────────────────────┐
│ Transaction Details:                 │
│ FROM: 0x22dF8e...                    │
│ TO: null (contract creation)         │
│ DATA: Bytecode + Constructor Args    │
│       0x6080604052... (bytecode)     │
│       + encode(200) (royalty %)      │
│ VALUE: 0 ETH                         │
│ GAS LIMIT: 5,000,000                 │
│ GAS PRICE: 20 Gwei                   │
│                                      │
│ Execution:                           │
│ 1. EVM creates new address           │
│    Contract: 0xb2aA91Ee...           │
│ 2. Stores bytecode at address        │
│ 3. Executes constructor              │
│    - Sets royaltyPercentage = 200    │
│    - Sets owner = deployer           │
│    - Initializes _nextTokenId = 1    │
│ 4. Returns contract address          │
│                                      │
│ Result:                              │
│ ✓ ArtworkNFT deployed                │
│   Address: 0xb2aA91Ee...             │
│   Gas used: 1,948,796                │
│   Cost: ~0.039 ETH                   │
└──────────────────────────────────────┘

Step 4: Deploy ArtworkMarketplace
┌──────────────────────────────────────┐
│ Transaction Details:                 │
│ FROM: 0x22dF8e...                    │
│ TO: null (contract creation)         │
│ DATA: Bytecode + Constructor Args    │
│       0x6080604052... (bytecode)     │
│       + encode(                      │
│           0xb2aA91Ee..., // NFT addr │
│           0.01 ether,    // reg fee  │
│           500            // comm rate│
│         )                            │
│                                      │
│ Execution:                           │
│ 1. Creates contract address          │
│    Contract: 0xfF4412...             │
│ 2. Stores bytecode                   │
│ 3. Executes constructor              │
│    - Sets artworkNFT = 0xb2aA...     │
│    - Sets registrationFee = 0.01 ETH │
│    - Sets commissionRate = 500       │
│    - Sets owner = deployer           │
│ 4. Returns contract address          │
│                                      │
│ Result:                              │
│ ✓ Marketplace deployed               │
│   Address: 0xfF4412...               │
│   Gas used: 2,981,269                │
│   Cost: ~0.060 ETH                   │
└──────────────────────────────────────┘

Step 5: Verification
┌──────────────────────────────────────┐
│ Checks:                              │
│ ✓ Contracts at correct addresses     │
│ ✓ NFT.name() = "ArtworkNFT"         │
│ ✓ NFT.symbol() = "ANFT"             │
│ ✓ Marketplace.artworkNFT() = NFT    │
│ ✓ Marketplace.owner() = deployer    │
│ ✓ All variables initialized          │
│                                      │
│ Save deployment info:                │
│ deployments/deployment-info.json     │
│ {                                    │
│   "contracts": {                     │
│     "ArtworkNFT": {                  │
│       "address": "0xb2aA91Ee...",    │
│       "abi": [...]                   │
│     },                               │
│     "ArtworkMarketplace": {          │
│       "address": "0xfF4412...",      │
│       "abi": [...]                   │
│     }                                │
│   }                                  │
│ }                                    │
└──────────────────────────────────────┘

Total Deployment Cost:
┌──────────────────────────────────────┐
│ Gas Usage:                           │
│ - ArtworkNFT: 1,948,796 gas          │
│ - Marketplace: 2,981,269 gas         │
│ - Total: 4,930,065 gas               │
│                                      │
│ At 20 Gwei gas price:                │
│ Cost = 4,930,065 × 0.00000002 ETH    │
│      = ~0.099 ETH                    │
│                                      │
│ Deployer final balance:              │
│ 0.999 - 0.099 = 0.9 ETH              │
└──────────────────────────────────────┘
```

### State Variables Explained

```
┌─────────────────────────────────────────────────────────────┐
│                   BLOCKCHAIN STATE STORAGE                   │
└─────────────────────────────────────────────────────────────┘

ArtworkNFT Contract State:
┌──────────────────────────────────────┐
│ Storage Slots:                       │
│                                      │
│ Slot 0: _nextTokenId                 │
│   Type: uint256                      │
│   Value: 15 (next token to mint)     │
│   Storage: 0x0000...000F             │
│                                      │
│ Slot 1: royaltyPercentage            │
│   Type: uint256                      │
│   Value: 200 (2%)                    │
│   Storage: 0x0000...00C8             │
│                                      │
│ Slot 2: owner (from Ownable)         │
│   Type: address                      │
│   Value: 0x22dF8eCDC37CDe6dB...      │
│   Storage: 0x22dF8eCDC37CDe6dB...    │
│                                      │
│ Mappings:                            │
│                                      │
│ _owners (ERC721):                    │
│   mapping(uint256 => address)        │
│   Storage location: keccak256(       │
│     tokenId, slot_number             │
│   )                                  │
│   Example:                           │
│   _owners[5] = 0xBuyer               │
│   Location: keccak256(5, 3)          │
│   = 0x1d34...ab45                    │
│   Value: 0xBuyer                     │
│                                      │
│ _artworkMetadata:                    │
│   mapping(uint256 => Metadata)       │
│   Nested struct storage              │
│   tokenId=5 data at:                 │
│     keccak256(5, slot) + 0: title    │
│     keccak256(5, slot) + 1: artist   │
│     keccak256(5, slot) + 2: desc     │
│     ...                              │
└──────────────────────────────────────┘

ArtworkMarketplace Contract State:
┌──────────────────────────────────────┐
│ Storage Slots:                       │
│                                      │
│ Slot 0: artworkNFT                   │
│   Type: address                      │
│   Value: 0xb2aA91Eeb5D...            │
│                                      │
│ Slot 1: registrationFee              │
│   Type: uint256                      │
│   Value: 10000000000000000 wei       │
│          (0.01 ETH)                  │
│                                      │
│ Slot 2: commissionRate               │
│   Type: uint256                      │
│   Value: 500 (5%)                    │
│                                      │
│ Slot 3: totalCommission              │
│   Type: uint256                      │
│   Value: 135000000000000000 wei      │
│          (0.135 ETH accumulated)     │
│                                      │
│ Slot 4: _nextListingId               │
│   Type: uint256                      │
│   Value: 10                          │
│                                      │
│ Mappings:                            │
│                                      │
│ listings:                            │
│   mapping(uint256 => Listing)        │
│   listingId=3 stored at:             │
│   base = keccak256(3, slot_number)   │
│   base + 0: tokenId                  │
│   base + 1: seller                   │
│   base + 2: minPrice                 │
│   base + 3: saleType                 │
│   base + 4: status                   │
│   base + 5: registrationTime         │
│                                      │
│ auctions:                            │
│   mapping(uint256 => Auction)        │
│   Similar nested structure           │
│                                      │
│ sealedBids:                          │
│   mapping(uint => mapping(addr => Bid))│
│   Nested mapping storage:            │
│   loc = keccak256(                   │
│     bidder,                          │
│     keccak256(listingId, slot)       │
│   )                                  │
└──────────────────────────────────────┘

Storage Cost Analysis:
┌──────────────────────────────────────┐
│ Operation          │ Gas Cost        │
│────────────────────┼─────────────────│
│ Write new slot     │ 20,000 gas      │
│ Update slot        │ 5,000 gas       │
│ Read slot          │ 200 gas         │
│ Delete slot (reset)│ -15,000 gas     │
│                    │ (gas refund)    │
│────────────────────┼─────────────────│
│ Store 256 bits     │ 20,000 gas      │
│ Store 1 KB         │ 640,000 gas     │
│ Store 1 MB         │ 640,000,000 gas │
│                    │ (~$12,800!)     │
└──────────────────────────────────────┘

Why We Use IPFS for Images:
┌──────────────────────────────────────┐
│ Image Size: 2 MB                     │
│                                      │
│ If stored on-chain:                  │
│ Cost = 2 MB × 640,000,000 gas/MB     │
│      = 1,280,000,000 gas             │
│      ≈ 25.6 ETH ($51,200!)           │
│                                      │
│ Using IPFS:                          │
│ Store only URI: "ipfs://Qm..."       │
│ ~50 characters = 50 bytes            │
│ Cost ≈ 10,000 gas                    │
│      ≈ 0.0002 ETH ($0.40)            │
│                                      │
│ Savings: 99.998%                     │
└──────────────────────────────────────┘
```

### Event System

```
┌─────────────────────────────────────────────────────────────┐
│                         EVENT SYSTEM                         │
└─────────────────────────────────────────────────────────────┘

What Are Events?
┌──────────────────────────────────────┐
│ Events are logs emitted by smart     │
│ contracts that can be:               │
│ - Listened to off-chain              │
│ - Indexed and searched               │
│ - Used to build transaction history  │
│ - NOT accessible by contracts        │
│   (only for external consumption)    │
└──────────────────────────────────────┘

Event Structure:
┌──────────────────────────────────────┐
│ event ArtworkMinted(                 │
│     uint256 indexed tokenId,         │
│     address indexed owner,           │
│     address indexed originalCreator, │
│     string title,                    │
│     string artist                    │
│ );                                   │
│                                      │
│ indexed = searchable parameter       │
│ (max 3 indexed params per event)     │
└──────────────────────────────────────┘

Event Emission Example:
┌──────────────────────────────────────┐
│ In mintArtwork() function:           │
│                                      │
│ emit ArtworkMinted(                  │
│     5,                  // tokenId   │
│     0xSeller,           // owner     │
│     0xSeller,           // creator   │
│     "Sunset Dream",     // title     │
│     "John Doe"          // artist    │
│ );                                   │
│                                      │
│ Blockchain stores:                   │
│ Block #1234567                       │
│ Transaction: 0xabc...                │
│ Log Index: 0                         │
│ Topics:                              │
│   [0] = event signature hash         │
│   [1] = tokenId (5)                  │
│   [2] = owner address                │
│   [3] = creator address              │
│ Data: encoded(title, artist)         │
└──────────────────────────────────────┘

All Platform Events:
┌──────────────────────────────────────┐
│ ArtworkNFT Events:                   │
│ 1. ArtworkMinted                     │
│    - When: NFT created               │
│    - Use: Track new artworks         │
│                                      │
│ 2. Transfer (from ERC721)            │
│    - When: Ownership changes         │
│    - Use: Track NFT movement         │
│                                      │
│ 3. RoyaltyPercentageUpdated          │
│    - When: Admin changes royalty     │
│    - Use: Audit trail                │
│                                      │
│ Marketplace Events:                  │
│ 1. ArtworkRegistered                 │
│    - When: Listed for sale           │
│    - Use: Update marketplace UI      │
│                                      │
│ 2. ArtworkPurchased                  │
│    - When: Sale completes            │
│    - Use: Sales analytics            │
│                                      │
│ 3. AuctionCreated                    │
│    - When: Auction starts            │
│    - Use: Notify bidders             │
│                                      │
│ 4. BidPlaced                         │
│    - When: Sealed bid submitted      │
│    - Use: Track participation        │
│                                      │
│ 5. BidRevealed                       │
│    - When: Bid revealed              │
│    - Use: Show current standings     │
│                                      │
│ 6. AuctionFinalized                  │
│    - When: Auction completes         │
│    - Use: Announce winner            │
│                                      │
│ 7. CommissionWithdrawn               │
│    - When: Company withdraws         │
│    - Use: Financial records          │
└──────────────────────────────────────┘

Listening to Events (Off-chain):
┌──────────────────────────────────────┐
│ JavaScript Example:                  │
│                                      │
│ // Listen for new listings           │
│ marketplace.on("ArtworkRegistered",  │
│   (listingId, tokenId, seller,       │
│    price, saleType) => {             │
│     console.log(                     │
│       `New listing ${listingId}`     │
│     );                               │
│     // Update UI                     │
│     addToMarketplace({...});         │
│   }                                  │
│ );                                   │
│                                      │
│ // Query past events                 │
│ const filter = marketplace.filters   │
│   .ArtworkPurchased(null, null,      │
│                     buyerAddress);   │
│                                      │
│ const purchases =                    │
│   await marketplace.queryFilter(     │
│     filter,                          │
│     fromBlock,                       │
│     toBlock                          │
│   );                                 │
│                                      │
│ // purchases = [{                    │
│ //   blockNumber: 1234567,           │
│ //   transactionHash: "0x...",       │
│ //   args: {                         │
│ //     listingId: 5,                 │
│ //     tokenId: 10,                  │
│ //     buyer: "0x...",                │
│ //     price: "2500000..."            │
│ //   }                                │
│ // }]                                 │
└──────────────────────────────────────┘

Event Cost:
┌──────────────────────────────────────┐
│ Base cost: 375 gas per event         │
│ + 375 gas per indexed parameter      │
│ + 8 gas per byte of data             │
│                                      │
│ Example:                             │
│ event ArtworkPurchased(              │
│   uint indexed listingId,    // 375  │
│   uint indexed tokenId,      // 375  │
│   address indexed buyer,     // 375  │
│   address seller,            // 160  │
│   uint price                 // 256  │
│ )                                    │
│                                      │
│ Total: 375 + (3×375) + 160 + 256     │
│      = 1,916 gas                     │
│      ≈ $0.0007                       │
└──────────────────────────────────────┘
```

---

## Security & Best Practices

### Security Mechanisms

```
┌─────────────────────────────────────────────────────────────┐
│                    SECURITY IMPLEMENTATION                   │
└─────────────────────────────────────────────────────────────┘

1. Reentrancy Protection
┌──────────────────────────────────────┐
│ Problem: Reentrancy Attack           │
│                                      │
│ Vulnerable Code:                     │
│ function withdraw() public {         │
│   uint amount = balances[msg.sender];│
│   (bool sent,) = msg.sender.call     │
│     {value: amount}("");             │
│   balances[msg.sender] = 0;  // ❌   │
│ }                                    │
│                                      │
│ Attack Flow:                         │
│ 1. Attacker calls withdraw()         │
│ 2. Contract sends ETH                │
│ 3. Attacker's receive() called       │
│ 4. Attacker calls withdraw() again   │
│ 5. Balance not yet zeroed!           │
│ 6. Repeat = drain contract           │
└──────────────────────────────────────┘

┌──────────────────────────────────────┐
│ Our Solution: ReentrancyGuard        │
│                                      │
│ import "@openzeppelin/contracts/     │
│   utils/ReentrancyGuard.sol";        │
│                                      │
│ contract Marketplace is              │
│   ReentrancyGuard {                  │
│                                      │
│   function purchaseArtwork()         │
│     external nonReentrant {          │
│     // Protected!                    │
│   }                                  │
│ }                                    │
│                                      │
│ How it works:                        │
│ 1. nonReentrant sets flag = true     │
│ 2. Function executes                 │
│ 3. If reentry attempted, reverts     │
│ 4. Flag reset to false at end        │
└──────────────────────────────────────┘

2. Access Control
┌──────────────────────────────────────┐
│ Ownable Pattern:                     │
│                                      │
│ contract Marketplace is Ownable {    │
│   function setCommissionRate()       │
│     external onlyOwner {             │
│     // Only deployer can call        │
│   }                                  │
│ }                                    │
│                                      │
│ Custom Modifiers:                    │
│ modifier onlySeller(uint listingId) {│
│   require(                           │
│     listings[listingId].seller       │
│       == msg.sender,                 │
│     "Not the seller"                 │
│   );                                 │
│   _;                                 │
│ }                                    │
└──────────────────────────────────────┘

3. Input Validation
┌──────────────────────────────────────┐
│ Always validate inputs:              │
│                                      │
│ function mintArtwork(                │
│   address to,                        │
│   string memory title,               │
│   string memory artist               │
│ ) public {                           │
│   require(                           │
│     to != address(0),                │
│     "Cannot mint to zero address"    │
│   );                                 │
│   require(                           │
│     bytes(title).length > 0,         │
│     "Title cannot be empty"          │
│   );                                 │
│   require(                           │
│     bytes(artist).length > 0,        │
│     "Artist cannot be empty"         │
│   );                                 │
│   // ... continue                    │
│ }                                    │
└──────────────────────────────────────┘

4. Integer Overflow/Underflow
┌──────────────────────────────────────┐
│ Solidity 0.8.x: Built-in Protection  │
│                                      │
│ Before 0.8:                          │
│ uint8 x = 255;                       │
│ x = x + 1;  // Wraps to 0 ❌         │
│                                      │
│ After 0.8:                           │
│ uint8 x = 255;                       │
│ x = x + 1;  // Reverts ✓             │
│                                      │
│ Our contracts use 0.8.28:            │
│ pragma solidity ^0.8.28;             │
│ // Protected automatically!          │
└──────────────────────────────────────┘

5. Pull Over Push Payments
┌──────────────────────────────────────┐
│ Bad: Push (forced sending)           │
│ payable(seller).transfer(amount);    │
│ // If seller is contract with        │
│ // expensive receive(), tx fails     │
│                                      │
│ Good: Pull (call with error check)   │
│ (bool sent,) = payable(seller)       │
│   .call{value: amount}("");          │
│ require(sent, "Payment failed");     │
│                                      │
│ Even Better: Withdrawal pattern      │
│ pendingWithdrawals[seller] += amount;│
│ // Seller calls withdraw() when ready│
└──────────────────────────────────────┘

6. Checks-Effects-Interactions Pattern
┌──────────────────────────────────────┐
│ function purchaseArtwork() {         │
│   // 1. CHECKS                       │
│   require(listing.exists);           │
│   require(msg.value >= price);       │
│                                      │
│   // 2. EFFECTS (state changes)      │
│   listing.status = SOLD;             │
│   totalCommission += commission;     │
│                                      │
│   // 3. INTERACTIONS (external calls)│
│   nft.transferFrom(...);             │
│   seller.call{value: payment}("");   │
│ }                                    │
│                                      │
│ Why this order?                      │
│ - State updated before external calls│
│ - Prevents reentrancy issues         │
│ - Ensures consistency                │
└──────────────────────────────────────┘

7. Gas Limit Considerations
┌──────────────────────────────────────┐
│ Avoid unbounded loops:               │
│                                      │
│ // ❌ Bad                             │
│ function refundAll() {               │
│   for (uint i = 0; i < bidders.length; i++) {
│     bidders[i].call{value: amt}("");│
│   }                                  │
│ }                                    │
│ // If 1000 bidders = out of gas      │
│                                      │
│ // ✓ Good                             │
│ function withdraw() {                │
│   uint amount = myPendingAmount;     │
│   myPendingAmount = 0;               │
│   msg.sender.call{value: amount}("");│
│ }                                    │
│ // Each user withdraws individually  │
└──────────────────────────────────────┘

8. Front-Running Protection
┌──────────────────────────────────────┐
│ Sealed-Bid Auction Design:           │
│                                      │
│ Problem: Open Bids                   │
│ - Alice bids 2 ETH (public)          │
│ - Bob sees it, bids 2.1 ETH          │
│ - Alice forced to bid higher         │
│ - Bob can keep outbidding            │
│                                      │
│ Solution: Sealed Bids                │
│ Phase 1: Submit hash(bid + secret)   │
│ - No one knows actual bid amounts    │
│ - All bids hidden until reveal       │
│                                      │
│ Phase 2: Reveal after deadline       │
│ - Everyone reveals simultaneously    │
│ - Cannot change bid after seeing     │
│   others                             │
│ - Fair competition                   │
└──────────────────────────────────────┘

9. Time Manipulation Resistance
┌──────────────────────────────────────┐
│ Using block.timestamp:               │
│                                      │
│ Miners can manipulate slightly:      │
│ - ±15 seconds typically              │
│ - Not significant for long auctions  │
│                                      │
│ Our usage:                           │
│ require(                             │
│   block.timestamp >= startTime       │
│ );                                   │
│                                      │
│ Safe because:                        │
│ - Auctions last hours/days           │
│ - 15 sec manipulation negligible     │
│ - Cannot change drastically          │
└──────────────────────────────────────┘

10. Emergency Mechanisms
┌──────────────────────────────────────┐
│ Could add (not implemented):         │
│                                      │
│ import "@openzeppelin/contracts/     │
│   utils/Pausable.sol";               │
│                                      │
│ contract Marketplace is Pausable {   │
│   function emergencyPause()          │
│     external onlyOwner {             │
│     _pause();                        │
│   }                                  │
│                                      │
│   function purchase()                │
│     external whenNotPaused {         │
│     // Protected                     │
│   }                                  │
│ }                                    │
│                                      │
│ Use case:                            │
│ - Critical bug discovered            │
│ - Pause all operations               │
│ - Fix and redeploy                   │
│ - Unpause when safe                  │
└──────────────────────────────────────┘
```

### Gas Optimization Techniques

```
┌─────────────────────────────────────────────────────────────┐
│                    GAS OPTIMIZATION                          │
└─────────────────────────────────────────────────────────────┘

1. Use Events Instead of Storage
┌──────────────────────────────────────┐
│ // ❌ Expensive                       │
│ uint[] public allPurchases;          │
│ function purchase() {                │
│   allPurchases.push(listingId);      │
│   // Storage write: 20,000+ gas      │
│ }                                    │
│                                      │
│ // ✓ Cheap                            │
│ event Purchased(uint listingId);     │
│ function purchase() {                │
│   emit Purchased(listingId);         │
│   // Event emission: ~2,000 gas      │
│ }                                    │
│ // Query events off-chain for history│
└──────────────────────────────────────┘

2. Pack Variables
┌──────────────────────────────────────┐
│ // ❌ Wasteful (3 slots)              │
│ struct Auction {                     │
│   uint256 startTime;     // 32 bytes │
│   uint256 endTime;       // 32 bytes │
│   bool finalized;        // 32 bytes │
│ }                                    │
│                                      │
│ // ✓ Optimized (2 slots)              │
│ struct Auction {                     │
│   uint128 startTime;     // 16 bytes │
│   uint128 endTime;       // 16 bytes │
│   bool finalized;        // 1 byte   │
│   // All fit in 2 slots = 20K saved  │
│ }                                    │
└──────────────────────────────────────┘

3. Short-Circuit Logic
┌──────────────────────────────────────┐
│ // ❌ Always checks both              │
│ require(                             │
│   expensiveCheck() &&                │
│   cheapCheck()                       │
│ );                                   │
│                                      │
│ // ✓ Stops if first fails             │
│ require(cheapCheck());               │
│ require(expensiveCheck());           │
│                                      │
│ // Or use && (stops on first false)  │
│ require(                             │
│   cheapCheck() &&                    │
│   expensiveCheck()                   │
│ );                                   │
└──────────────────────────────────────┘

4. Cache Storage Reads
┌──────────────────────────────────────┐
│ // ❌ Multiple storage reads           │
│ function calculate() {               │
│   total = listing.price +            │
│           listing.price * rate;      │
│   // Reads 'listing' twice from      │
│   // storage: 2 × 2,100 gas          │
│ }                                    │
│                                      │
│ // ✓ Cache in memory                  │
│ function calculate() {               │
│   Listing memory l = listing;        │
│   total = l.price + l.price * rate;  │
│   // One storage read: 2,100 gas     │
│   // Rest from memory: 3 gas         │
│ }                                    │
└──────────────────────────────────────┘

5. Use Mappings Over Arrays
┌──────────────────────────────────────┐
│ // ❌ Array iteration                  │
│ address[] public sellers;            │
│ function isSeller(address a)         │
│   returns (bool) {                   │
│   for (uint i=0; i<sellers.length;i++){
│     if (sellers[i] == a) return true;│
│   }                                  │
│   // O(n) complexity, expensive      │
│ }                                    │
│                                      │
│ // ✓ Mapping lookup                   │
│ mapping(address => bool) isSeller;   │
│ function checkSeller(address a)      │
│   returns (bool) {                   │
│   return isSeller[a];                │
│   // O(1) complexity, constant cost  │
│ }                                    │
└──────────────────────────────────────┘

6. Delete to Get Refunds
┌──────────────────────────────────────┐
│ When removing data:                  │
│                                      │
│ delete listings[id];                 │
│ // Zeroes storage slot               │
│ // Refunds 15,000 gas                │
│                                      │
│ Used in:                             │
│ function finalizeAuction() {         │
│   // ... transfer NFT ...            │
│   delete auction[id];  // Refund     │
│   delete sealedBids[id]; // Refund   │
│ }                                    │
└──────────────────────────────────────┘

7. Minimize On-Chain Storage
┌──────────────────────────────────────┐
│ Store minimal data on-chain:         │
│                                      │
│ // ❌ Store full image                 │
│ bytes image;  // 2MB = $50,000!      │
│                                      │
│ // ✓ Store IPFS hash                  │
│ string imageURI;  // 50 bytes = $0.40│
│                                      │
│ // ❌ Store full description          │
│ string fullDescription;  // Expensive│
│                                      │
│ // ✓ Store hash, full text off-chain │
│ bytes32 descriptionHash;  // 32 bytes│
└──────────────────────────────────────┘

Our Gas Usage:
┌──────────────────────────────────────┐
│ Function          │ Gas Used         │
│───────────────────┼──────────────────│
│ mintArtwork       │ ~287,000         │
│ approve           │ ~48,000          │
│ registerDirectSale│ ~212,000         │
│ purchaseArtwork   │ ~129,000         │
│ registerAuction   │ ~328,000         │
│ placeBid          │ ~116,000         │
│ revealBid         │ ~94,000          │
│ finalizeAuction   │ ~143,000         │
│───────────────────┼──────────────────│
│ TOTAL (full flow) │ ~1,357,000       │
│ At 20 Gwei        │ ~0.027 ETH       │
│ At $2000/ETH      │ ~$54             │
└──────────────────────────────────────┘
```

---

## Interview Q&A

### Blockchain Basics

**Q: What is a blockchain?**
A: A blockchain is a distributed, immutable ledger that records transactions in blocks. Each block contains a cryptographic hash of the previous block, creating an unbreakable chain. It's maintained by a network of nodes that reach consensus on the state, eliminating the need for a central authority.

**Q: How does your platform use blockchain?**
A: Our platform uses blockchain to:
1. Store NFT ownership records immutably
2. Execute smart contracts for marketplace logic
3. Handle payments trustlessly (no intermediary)
4. Maintain transparent transaction history
5. Ensure artwork provenance and authenticity

**Q: What is a smart contract?**
A: A smart contract is self-executing code deployed on a blockchain. Once deployed, it cannot be changed and executes exactly as programmed. In our platform, smart contracts handle:
- NFT minting (creating tokens)
- Marketplace operations (sales, auctions)
- Payment distribution (automatic splitting)
- Access control (who can do what)

**Q: Explain gas and why it exists.**
A: Gas is a unit measuring computational work on the blockchain. Every operation costs gas, which users pay in ETH. It exists to:
1. Prevent spam (infinite loops would cost infinite gas)
2. Compensate validators for processing transactions
3. Prioritize important transactions (higher gas = faster processing)
4. Allocate limited blockchain resources fairly

In our platform, typical costs:
- Mint NFT: ~0.0057 ETH (~$11)
- List for sale: ~0.0042 ETH (~$8)
- Purchase: ~0.0026 ETH (~$5)

### Your Platform Architecture

**Q: Walk me through your entire system architecture.**
A: Our platform consists of three layers:

1. **Smart Contract Layer** (On-chain):
   - ArtworkNFT Contract: Manages NFT tokens, stores metadata, tracks ownership
   - ArtworkMarketplace Contract: Handles listings, sales, auctions, payments
   
2. **Interaction Layer** (CLI/Frontend):
   - Hardhat scripts for command-line interaction
   - Web3.js/ethers.js for blockchain communication
   - MetaMask for wallet connection and transaction signing
   
3. **Storage Layer**:
   - On-chain: Ownership, transaction history, marketplace state
   - IPFS: Images and large files (decentralized storage)
   - Off-chain: Events can be indexed for query performance

Data flows from user through MetaMask, to our contracts, executed by EVM, and stored on IIT Bhilai blockchain.

**Q: Why two separate contracts instead of one?**
A: Separation of concerns and modularity:
1. **ArtworkNFT**: Focused solely on NFT functionality (ERC-721 standard)
   - Reusable for other marketplaces
   - Easier to audit
   - Follows single responsibility principle
   
2. **ArtworkMarketplace**: Focused on trading logic
   - Can be upgraded without affecting NFTs
   - Could support multiple NFT contracts
   - Isolates marketplace-specific logic

If bugs are found in marketplace, NFTs remain safe. Contracts interact via interfaces, maintaining loose coupling.

**Q: How do your contracts interact?**
A: The marketplace references the NFT contract:

```solidity
// Marketplace stores NFT contract address
ArtworkNFT public artworkNFT;

// Marketplace calls NFT functions
artworkNFT.transferFrom(seller, buyer, tokenId);
artworkNFT.getArtworkMetadata(tokenId);
artworkNFT.getOriginalCreator(tokenId);
```

The NFT contract doesn't know about the marketplace (one-way relationship). This design allows multiple marketplaces to use the same NFT contract.

### Technical Implementation

**Q: Explain your NFT implementation.**
A: Our NFT follows ERC-721 standard with enhancements:

**Core Features**:
1. Unique token IDs generated sequentially
2. Metadata stored on-chain (title, artist, description, URI)
3. IPFS URIs for images (gas efficient)
4. Original creator tracking (immutable for royalties)

**Key Innovation**: Separating `owner` from `originalCreator`
- `owner` changes with sales
- `originalCreator` never changes (ensures perpetual royalties)

**Royalty Calculation**:
```solidity
function calculateRoyalty(uint tokenId, uint salePrice) 
    returns (uint) {
    return (salePrice * royaltyPercentage) / 10000;
}
// Using basis points (200 = 2%) for precision
```

**Q: How does payment distribution work?**
A: When artwork sells for X ETH:

```
Total: X ETH
├─ Commission: X × 5% → Platform
├─ Royalty: X × 2% → Original Creator
└─ Remainder: X × 93% → Current Seller
```

Implementation:
```solidity
uint commission = (price × commissionRate) / 10000;
uint royalty = calculateRoyalty(tokenId, price);
uint sellerPayment = price - commission - royalty;

// Transfer NFT
nft.transferFrom(marketplace, buyer, tokenId);

// Distribute payments
payable(seller).call{value: sellerPayment}("");
payable(creator).call{value: royalty}("");
totalCommission += commission;
```

All atomic - if any step fails, entire transaction reverts.

**Q: Explain your sealed-bid auction mechanism.**
A: Our auction prevents front-running through a two-phase commit-reveal scheme:

**Phase 1: Commit (Bidding)**
```
Bidder decides: amount=2 ETH, secret="password"
Creates hash: keccak256(2 ETH + "password") = 0xABC...
Submits: hash + deposit (2 ETH)
```

Blockchain stores only the hash - actual bid is hidden.

**Phase 2: Reveal (After Auction)**
```
Bidder reveals: amount=2 ETH, secret="password"
Contract verifies: keccak256(2 ETH + "password") == 0xABC... ✓
If valid: updates highest bid
If invalid: bid disqualified
```

**Why This Works**:
- Bids hidden during auction (no sniping)
- Cannot change bid after seeing others
- Commitments are cryptographically binding
- Fair for all participants

**Finalization**: Transfer NFT to highest bidder, refund losers.

**Q: How do you handle security?**
A: Multiple layers:

1. **Reentrancy Protection**: `nonReentrant` modifier on all payment functions
   - Prevents recursive calls during execution
   - Uses OpenZeppelin's ReentrancyGuard

2. **Access Control**: `Ownable` pattern
   - Only owner can change fees/rates
   - Only seller can cancel their listings
   - Only NFT owner can list for sale

3. **Input Validation**: Every function validates inputs
   ```solidity
   require(to != address(0), "Cannot mint to zero");
   require(minPrice > 0, "Price must be positive");
   require(msg.value >= registrationFee, "Insufficient fee");
   ```

4. **Checks-Effects-Interactions**: State changes before external calls
   ```solidity
   listing.status = SOLD;  // Effect first
   nft.transferFrom(...);  // Interaction last
   ```

5. **Integer Safety**: Solidity 0.8.x prevents overflow/underflow
   ```solidity
   uint x = type(uint).max;
   x + 1;  // Reverts instead of wrapping to 0
   ```

6. **Gas Limits**: No unbounded loops
   - Withdrawal pattern instead of pushing to all users
   - Each user pulls their own refund

### Specific Scenarios

**Q: Walk me through a complete sale transaction step-by-step.**
A: Let's say Bob buys Alice's artwork for 10 ETH:

**Before Transaction**:
- Alice owns NFT #5
- Bob has 20 ETH
- NFT listed for 10 ETH minimum

**Transaction Execution** (atomic):
```
1. Bob calls purchaseArtwork(listingId: 3)
   - Sends 10 ETH with transaction
   - Gas: ~129,000 (~0.0026 ETH)

2. Contract validates:
   ✓ Listing exists and is REGISTERED
   ✓ Is direct sale (not auction)
   ✓ Bob sent >= 10 ETH
   ✓ Bob ≠ Alice

3. Contract calculates:
   commission = 10 × 0.05 = 0.5 ETH
   royalty = 10 × 0.02 = 0.2 ETH
   sellerAmount = 10 - 0.5 - 0.2 = 9.3 ETH

4. State changes:
   listing.status = SOLD
   totalCommission += 0.5 ETH

5. Transfers:
   NFT: Marketplace → Bob
   9.3 ETH → Alice
   0.2 ETH → Original Creator
   0.5 ETH → Stored in contract

6. Events emitted:
   ArtworkPurchased(3, 5, Bob, Alice, 10 ETH)
   Transfer(Marketplace, Bob, 5)
```

**After Transaction**:
- Bob owns NFT #5 (balance: 9.9974 ETH)
- Alice received 9.5 ETH (9.3 + 0.2 if she's creator)
- Platform earned 0.5 ETH commission

All happens atomically - if any step fails, everything reverts.

**Q: What happens if a payment fails during distribution?**
A: Transaction reverts completely:

```solidity
(bool sent,) = payable(seller).call{value: amount}("");
require(sent, "Payment failed");
```

If seller's address cannot receive (e.g., contract with no payable function):
- `sent = false`
- `require` fails
- Entire transaction reverts
- NFT stays in marketplace
- Buyer gets refund automatically
- Listing remains active

No partial states possible - blockchain transactions are atomic.

**Q: How do you handle someone trying to buy their own artwork?**
A: Explicit check prevents this:

```solidity
require(
    msg.sender != listing.seller,
    "Seller cannot buy own artwork"
);
```

If seller tries:
1. Transaction reverts with error message
2. Gas is consumed (prevents spam)
3. No state changes
4. Listing remains active

This prevents:
- Fake sales to inflate prices
- Circular transactions
- Marketplace manipulation

**Q: What if two people try to buy the same artwork simultaneously?**
A: Blockchain handles this through transaction ordering:

1. Both transactions enter mempool
2. Miners/validators order them (usually by gas price)
3. First transaction executes:
   - Sets `listing.status = SOLD`
   - Transfers NFT
   - Completes successfully
   
4. Second transaction executes:
   - Checks `require(listing.status == REGISTERED)`
   - Finds status is SOLD
   - Reverts with "Artwork not available"
   - Buyer gets refund minus gas

Only one can succeed - blockchain ensures serialization.

### Advanced Topics

**Q: How would you scale this platform?**
A: Several approaches:

1. **Layer 2 Solutions**:
   - Deploy on Polygon/Arbitrum for lower gas costs
   - 100x cheaper transactions
   - Faster confirmation times
   - Maintains security of main chain

2. **Event Indexing**:
   - Run indexer service (The Graph)
   - Cache marketplace data off-chain
   - Query historical data efficiently
   - Reduces on-chain reads (cheaper for users)

3. **Batch Operations**:
   - List multiple artworks in one transaction
   - Batch minting for collections
   - Reduces per-item gas cost

4. **Lazy Minting**:
   - Create NFT only when first sold
   - Saves initial minting gas
   - Creator pays nothing upfront

5. **IPFS Optimization**:
   - Use IPFS pinning services
   - CDN for faster image loading
   - Metadata caching

**Q: What improvements would you add?**
A:
1. **Offers System**: Allow buyers to make offers below asking price
2. **Dutch Auction**: Price decreases over time
3. **Bundle Sales**: Sell multiple NFTs together
4. **Rental Market**: Temporary NFT access
5. **Fractional Ownership**: Multiple owners per NFT
6. **Royalty Splits**: Multiple creators sharing royalties
7. **Emergency Pause**: Circuit breaker for critical bugs
8. **Upgradeable Contracts**: Proxy pattern for fixes
9. **Cross-chain Bridge**: Support multiple blockchains
10. **Social Features**: Follow artists, curated galleries

**Q: How would you test this in production?**
A:
1. **Testnet Deployment**:
   - Deploy to Goerli/Sepolia
   - Run through all scenarios
   - Test with multiple accounts
   - Verify gas costs

2. **Security Audit**:
   - Professional audit (Trail of Bits, OpenZeppelin)
   - Fix any vulnerabilities
   - Document security assumptions

3. **Bug Bounty**:
   - Offer rewards for finding bugs
   - Community security testing
   - Continuous monitoring

4. **Gradual Rollout**:
   - Limited beta with trusted users
   - Monitor transactions closely
   - Emergency pause ready
   - Scale up gradually

5. **Monitoring**:
   - Track all transactions
   - Alert on anomalies
   - Monitor gas prices
   - Watch for failed transactions

**Q: What are the limitations of your platform?**
A: Honest limitations:

1. **Gas Costs**: Can be expensive during high network congestion
   - Minting: ~$10-50
   - Trading: ~$5-25
   - Auction: ~$15-75 total
   
2. **Blockchain Dependency**: Relies on network availability
   - If blockchain down, platform unusable
   - No offline mode possible

3. **Immutability**: Cannot fix bugs in deployed contracts
   - Would need proxy pattern for upgrades
   - Current deployment is permanent

4. **Scalability**: Limited by blockchain throughput
   - ~15-30 transactions per second on Ethereum
   - Can't handle millions of simultaneous users

5. **IPFS Reliance**: Images depend on IPFS availability
   - Not guaranteed permanent storage
   - Need pinning services

6. **User Experience**: Requires blockchain knowledge
   - Need MetaMask installed
   - Understand gas fees
   - Manage private keys
   - Technical barrier for mainstream

### Business & Economics

**Q: How does the platform make money?**
A: Two revenue streams:

1. **Registration Fees**: 0.01 ETH per listing
   - Paid upfront when listing
   - Non-refundable
   - Prevents spam listings

2. **Sales Commission**: 5% of every sale
   - Deducted automatically
   - Applies to both direct sales and auctions
   - Ongoing revenue

**Example Monthly Revenue**:
```
Assumptions:
- 1,000 artworks listed/month
- 300 sold at average 5 ETH

Revenue:
  Registration: 1,000 × 0.01 = 10 ETH
  Commission: 300 × 5 × 0.05 = 75 ETH
  Total: 85 ETH/month
  
At $2,000/ETH: $170,000/month
```

**Q: Why 5% commission? How did you choose this?**
A: Industry benchmarking:
- OpenSea: 2.5%
- Foundation: 15%
- SuperRare: 15%
- Rarible: 2.5%

Our 5% is competitive while:
- Covering operational costs
- Incentivizing quality curation
- Remaining attractive to sellers
- Supporting platform development

Adjustable by owner if market conditions change.

**Q: Explain the royalty system.**
A: Perpetual passive income for creators:

```
Example: Artist creates NFT

Sale 1 (Primary): Artist → Collector A for 10 ETH
  Artist receives: 9.3 ETH (after fees)

Sale 2 (Secondary): Collector A → B for 20 ETH
  Royalty to Artist: 20 × 2% = 0.4 ETH
  A receives: 18.9 ETH
  Artist earns passively!

Sale 3: Collector B → C for 30 ETH
  Royalty to Artist: 30 × 2% = 0.6 ETH
  
Total Artist Earnings: 9.3 + 0.4 + 0.6 = 10.3 ETH
From creating ONE artwork!
```

This incentivizes:
- Creating valuable art (benefits from appreciation)
- Long-term value creation
- Sustainable artist income
- Fair compensation for creators

---

## Conclusion

This platform demonstrates:
- ✅ Complete blockchain application development
- ✅ Smart contract best practices
- ✅ Security-first design
- ✅ Real-world business logic
- ✅ Production-ready code

**Key Achievements**:
1. **68 passing tests** (comprehensive coverage)
2. **Deployed on live blockchain** (IIT Bhilai)
3. **Real transactions processed** (3+ artworks listed)
4. **Complete CLI tools** (fully functional)
5. **Production-grade security** (ReentrancyGuard, access control)
6. **Gas-optimized** (efficient storage patterns)
7. **Well-documented** (extensive comments, docs)

**Technologies Mastered**:
- Solidity smart contracts
- ERC-721 NFT standard
- Hardhat development framework
- ethers.js blockchain interaction
- Gas optimization techniques