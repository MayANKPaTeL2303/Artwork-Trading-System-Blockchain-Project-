// Contract addresses and ABIs
// Update these addresses after deployment

export const CONTRACTS = {
    ArtworkNFT: {
        address: "0xb2aA91Eeb5D0157Be4430D6a97b87d5DcDE6C61C",
        abi: [
            "function name() view returns (string)",
            "function symbol() view returns (string)",
            "function totalSupply() view returns (uint256)",
            "function ownerOf(uint256 tokenId) view returns (address)",
            "function getArtworkMetadata(uint256 tokenId) view returns (tuple(string title, string artist, string description, string imageURI, address originalCreator, uint256 mintedAt, bool exists))",
            "function getOriginalCreator(uint256 tokenId) view returns (address)",
            "function mintArtwork(address to, string title, string artist, string description, string imageURI) returns (uint256)",
            "function approve(address to, uint256 tokenId)",
            "function setApprovalForAll(address operator, bool approved)",
            "function isApprovedForAll(address owner, address operator) view returns (bool)",
            "event ArtworkMinted(uint256 indexed tokenId, address indexed owner, address indexed originalCreator, string title, string artist)",
            "event Transfer(address indexed from, address indexed to, uint256 indexed tokenId)"
        ]
    },
    ArtworkMarketplace: {
        address: "0xfF441224DF57b08C65E44A4B0e79843CC44adf58",
        abi: [
            "function registrationFee() view returns (uint256)",
            "function commissionRate() view returns (uint256)",
            "function totalCommission() view returns (uint256)",
            "function registerForDirectSale(uint256 tokenId, uint256 minPrice) payable",
            "function registerForAuction(uint256 tokenId, uint256 minBid, uint256 startTime, uint256 endTime) payable",
            "function purchaseArtwork(uint256 listingId) payable",
            "function placeBid(uint256 listingId, bytes32 sealedBid) payable",
            "function revealBid(uint256 listingId, uint256 bidAmount, bytes32 secret)",
            "function finalizeAuction(uint256 listingId)",
            "function cancelListing(uint256 listingId)",
            "function withdrawCommission()",
            "function setRegistrationFee(uint256 newFee)",
            "function setCommissionRate(uint256 newRate)",
            "function getListing(uint256 listingId) view returns (tuple(uint256 tokenId, address seller, uint256 minPrice, uint8 saleType, uint8 status, uint256 registrationTime, bool exists))",
            "function getAuction(uint256 listingId) view returns (tuple(uint256 startTime, uint256 endTime, uint256 minBid, address highestBidder, uint256 highestBid, bool finalized, bool exists))",
            "function getBidderCount(uint256 listingId) view returns (uint256)",
            "event ArtworkRegistered(uint256 indexed listingId, uint256 indexed tokenId, address indexed seller, uint256 minPrice, uint8 saleType)",
            "event ArtworkPurchased(uint256 indexed listingId, uint256 indexed tokenId, address indexed buyer, address seller, uint256 price)",
            "event AuctionCreated(uint256 indexed listingId, uint256 startTime, uint256 endTime, uint256 minBid)",
            "event BidPlaced(uint256 indexed listingId, address indexed bidder, bytes32 sealedBid, uint256 deposit)",
            "event CommissionWithdrawn(address indexed recipient, uint256 amount)"
        ]
    }
};

export const NETWORK = {
    chainId: "0x77EDA", // 491002 in hex
    chainName: "IIT Bhilai Blockchain",
    rpcUrls: ["http://10.10.0.60:8550", "http://10.10.0.61:8550", "http://10.10.0.62:8550"],
    nativeCurrency: {
        name: "iitbhCoin",
        symbol: "IITBH",
        decimals: 18
    }
};