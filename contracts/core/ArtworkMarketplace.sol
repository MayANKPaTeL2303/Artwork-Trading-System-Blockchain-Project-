// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/utils/ReentrancyGuard.sol";
import "./ArtworkNFT.sol";

/**
 * @title ArtworkMarketplace
 * @dev Marketplace for trading artwork NFTs with direct sales and sealed-bid auctions
 */
contract ArtworkMarketplace is Ownable, ReentrancyGuard {
    
    // Reference to the ArtworkNFT contract
    ArtworkNFT public artworkNFT;
    
    // Registration fee for listing artwork (in wei)
    uint256 public registrationFee;
    
    // Commission rate in basis points (e.g., 500 = 5%)
    uint256 public commissionRate;
    
    // Maximum commission rate (20% = 2000 basis points)
    uint256 public constant MAX_COMMISSION_RATE = 2000;
    
    // Total commission collected by the company
    uint256 public totalCommission;
    
    // Sale types
    enum SaleType { DIRECT, AUCTION }
    
    // Artwork status
    enum ArtworkStatus { REGISTERED, SOLD, CANCELLED }
    
    // Artwork listing structure
    struct ArtworkListing {
        uint256 tokenId;
        address seller;
        uint256 minPrice;
        SaleType saleType;
        ArtworkStatus status;
        uint256 registrationTime;
        bool exists;
    }
    
    // Auction structure
    struct Auction {
        uint256 startTime;
        uint256 endTime;
        uint256 minBid;
        address highestBidder;
        uint256 highestBid;
        bool finalized;
        bool exists;
    }
    
    // Sealed bid structure
    struct SealedBid {
        bytes32 sealedBid;
        uint256 deposit;
        bool revealed;
        uint256 actualBid;
    }
    
    // Mapping from listing ID to artwork listing
    mapping(uint256 => ArtworkListing) public listings;
    
    // Mapping from listing ID to auction (if auction type)
    mapping(uint256 => Auction) public auctions;
    
    // Mapping from listing ID => bidder address => sealed bid
    mapping(uint256 => mapping(address => SealedBid)) public sealedBids;
    
    // Mapping from listing ID to array of bidders
    mapping(uint256 => address[]) public bidders;
    
    // Counter for listing IDs
    uint256 private _nextListingId;
    
    // Events
    event ArtworkRegistered(
        uint256 indexed listingId,
        uint256 indexed tokenId,
        address indexed seller,
        uint256 minPrice,
        SaleType saleType
    );
    
    event ArtworkPurchased(
        uint256 indexed listingId,
        uint256 indexed tokenId,
        address indexed buyer,
        address seller,
        uint256 price
    );
    
    event AuctionCreated(
        uint256 indexed listingId,
        uint256 startTime,
        uint256 endTime,
        uint256 minBid
    );
    
    event BidPlaced(
        uint256 indexed listingId,
        address indexed bidder,
        bytes32 sealedBid,
        uint256 deposit
    );
    
    event BidRevealed(
        uint256 indexed listingId,
        address indexed bidder,
        uint256 bidAmount
    );
    
    event AuctionFinalized(
        uint256 indexed listingId,
        address indexed winner,
        uint256 winningBid
    );
    
    event SaleCancelled(
        uint256 indexed listingId,
        uint256 indexed tokenId
    );
    
    event CommissionWithdrawn(
        address indexed recipient,
        uint256 amount
    );
    
    event RegistrationFeeUpdated(
        uint256 oldFee,
        uint256 newFee
    );
    
    event CommissionRateUpdated(
        uint256 oldRate,
        uint256 newRate
    );
    
    /**
     * @dev Constructor
     * @param _artworkNFT Address of the ArtworkNFT contract
     * @param _registrationFee Initial registration fee
     * @param _commissionRate Initial commission rate in basis points
     */
    constructor(
        address _artworkNFT,
        uint256 _registrationFee,
        uint256 _commissionRate
    ) Ownable(msg.sender) {
        require(_artworkNFT != address(0), "Invalid NFT contract address");
        require(_commissionRate <= MAX_COMMISSION_RATE, "Commission rate too high");
        
        artworkNFT = ArtworkNFT(_artworkNFT);
        registrationFee = _registrationFee;
        commissionRate = _commissionRate;
        _nextListingId = 1;
    }
    
    /**
     * @dev Register artwork for direct sale
     * @param tokenId Token ID of the artwork
     * @param minPrice Minimum price for the artwork
     */
    function registerForDirectSale(uint256 tokenId, uint256 minPrice) 
        external 
        payable 
        nonReentrant 
    {
        require(msg.value >= registrationFee, "Insufficient registration fee");
        require(minPrice > 0, "Minimum price must be greater than zero");
        require(artworkNFT.ownerOf(tokenId) == msg.sender, "Not the token owner");
        require(artworkNFT.exists(tokenId), "Token does not exist");
        
        // Transfer NFT to marketplace for escrow
        artworkNFT.transferFrom(msg.sender, address(this), tokenId);
        
        // Create listing
        uint256 listingId = _nextListingId++;
        listings[listingId] = ArtworkListing({
            tokenId: tokenId,
            seller: msg.sender,
            minPrice: minPrice,
            saleType: SaleType.DIRECT,
            status: ArtworkStatus.REGISTERED,
            registrationTime: block.timestamp,
            exists: true
        });
        
        // Add registration fee to commission
        totalCommission += msg.value;
        
        emit ArtworkRegistered(listingId, tokenId, msg.sender, minPrice, SaleType.DIRECT);
    }
    
    /**
     * @dev Register artwork for auction
     * @param tokenId Token ID of the artwork
     * @param minBid Minimum bid amount
     * @param startTime Auction start time (Unix timestamp)
     * @param endTime Auction end time (Unix timestamp)
     */
    function registerForAuction(
        uint256 tokenId,
        uint256 minBid,
        uint256 startTime,
        uint256 endTime
    ) external payable nonReentrant {
        require(msg.value >= registrationFee, "Insufficient registration fee");
        require(minBid > 0, "Minimum bid must be greater than zero");
        require(startTime >= block.timestamp, "Start time must be in the future");
        require(endTime > startTime, "End time must be after start time");
        require(endTime <= startTime + 30 days, "Auction too long");
        require(artworkNFT.ownerOf(tokenId) == msg.sender, "Not the token owner");
        require(artworkNFT.exists(tokenId), "Token does not exist");
        
        // Transfer NFT to marketplace for escrow
        artworkNFT.transferFrom(msg.sender, address(this), tokenId);
        
        // Create listing
        uint256 listingId = _nextListingId++;
        listings[listingId] = ArtworkListing({
            tokenId: tokenId,
            seller: msg.sender,
            minPrice: minBid,
            saleType: SaleType.AUCTION,
            status: ArtworkStatus.REGISTERED,
            registrationTime: block.timestamp,
            exists: true
        });
        
        // Create auction
        auctions[listingId] = Auction({
            startTime: startTime,
            endTime: endTime,
            minBid: minBid,
            highestBidder: address(0),
            highestBid: 0,
            finalized: false,
            exists: true
        });
        
        // Add registration fee to commission
        totalCommission += msg.value;
        
        emit ArtworkRegistered(listingId, tokenId, msg.sender, minBid, SaleType.AUCTION);
        emit AuctionCreated(listingId, startTime, endTime, minBid);
    }
    
    /**
     * @dev Purchase artwork directly (for direct sales)
     * @param listingId Listing ID
     */
    function purchaseArtwork(uint256 listingId) 
        external 
        payable 
        nonReentrant 
    {
        ArtworkListing storage listing = listings[listingId];
        
        require(listing.exists, "Listing does not exist");
        require(listing.status == ArtworkStatus.REGISTERED, "Artwork not available");
        require(listing.saleType == SaleType.DIRECT, "Not a direct sale");
        require(msg.value >= listing.minPrice, "Insufficient payment");
        require(msg.sender != listing.seller, "Seller cannot buy own artwork");
        
        // Mark as sold
        listing.status = ArtworkStatus.SOLD;
        
        // Calculate payment distribution
        uint256 totalPrice = msg.value;
        uint256 commission = (totalPrice * commissionRate) / 10000;
        uint256 royalty = artworkNFT.calculateRoyalty(listing.tokenId, totalPrice);
        uint256 sellerPayment = totalPrice - commission - royalty;
        
        // Update commission
        totalCommission += commission;
        
        // Transfer NFT to buyer
        artworkNFT.transferFrom(address(this), msg.sender, listing.tokenId);
        
        // Pay seller
        (bool sellerPaid, ) = payable(listing.seller).call{value: sellerPayment}("");
        require(sellerPaid, "Seller payment failed");
        
        // Pay royalty to original creator
        address originalCreator = artworkNFT.getOriginalCreator(listing.tokenId);
        if (royalty > 0 && originalCreator != listing.seller) {
            (bool royaltyPaid, ) = payable(originalCreator).call{value: royalty}("");
            require(royaltyPaid, "Royalty payment failed");
        } else {
            // If no separate royalty or seller is creator, add to seller payment
            (bool extraPaid, ) = payable(listing.seller).call{value: royalty}("");
            require(extraPaid, "Extra payment failed");
        }
        
        emit ArtworkPurchased(listingId, listing.tokenId, msg.sender, listing.seller, totalPrice);
    }
    
    /**
     * @dev Place a sealed bid on an auction
     * @param listingId Listing ID
     * @param sealedBid Hash of (bidAmount + secret)
     */
    function placeBid(uint256 listingId, bytes32 sealedBid) 
        external 
        payable 
        nonReentrant 
    {
        ArtworkListing storage listing = listings[listingId];
        Auction storage auction = auctions[listingId];
        
        require(listing.exists, "Listing does not exist");
        require(listing.status == ArtworkStatus.REGISTERED, "Auction not active");
        require(listing.saleType == SaleType.AUCTION, "Not an auction");
        require(auction.exists, "Auction does not exist");
        require(block.timestamp >= auction.startTime, "Auction not started");
        require(block.timestamp < auction.endTime, "Auction ended");
        require(msg.value > 0, "Must send deposit");
        require(msg.sender != listing.seller, "Seller cannot bid");
        require(sealedBids[listingId][msg.sender].sealedBid == bytes32(0), "Bid already placed");
        
        // Store sealed bid
        sealedBids[listingId][msg.sender] = SealedBid({
            sealedBid: sealedBid,
            deposit: msg.value,
            revealed: false,
            actualBid: 0
        });
        
        // Add to bidders list
        bidders[listingId].push(msg.sender);
        
        emit BidPlaced(listingId, msg.sender, sealedBid, msg.value);
    }
    
    /**
     * @dev Reveal a sealed bid
     * @param listingId Listing ID
     * @param bidAmount Actual bid amount
     * @param secret Secret used in hashing
     */
    function revealBid(uint256 listingId, uint256 bidAmount, bytes32 secret) 
        external 
        nonReentrant 
    {
        ArtworkListing storage listing = listings[listingId];
        Auction storage auction = auctions[listingId];
        SealedBid storage bid = sealedBids[listingId][msg.sender];
        
        require(listing.exists, "Listing does not exist");
        require(auction.exists, "Auction does not exist");
        require(block.timestamp >= auction.endTime, "Auction not ended");
        require(!auction.finalized, "Auction already finalized");
        require(bid.sealedBid != bytes32(0), "No bid placed");
        require(!bid.revealed, "Bid already revealed");
        
        // Verify sealed bid
        bytes32 computedHash = keccak256(abi.encodePacked(bidAmount, secret));
        require(computedHash == bid.sealedBid, "Invalid reveal");
        require(bidAmount <= bid.deposit, "Bid exceeds deposit");
        require(bidAmount >= auction.minBid, "Bid below minimum");
        
        // Mark as revealed
        bid.revealed = true;
        bid.actualBid = bidAmount;
        
        // Update highest bid if necessary
        if (bidAmount > auction.highestBid) {
            auction.highestBid = bidAmount;
            auction.highestBidder = msg.sender;
        }
        
        emit BidRevealed(listingId, msg.sender, bidAmount);
    }
    
    /**
     * @dev Finalize auction and transfer artwork to winner
     * @param listingId Listing ID
     */
    function finalizeAuction(uint256 listingId) 
        external 
        nonReentrant 
    {
        ArtworkListing storage listing = listings[listingId];
        Auction storage auction = auctions[listingId];
        
        require(listing.exists, "Listing does not exist");
        require(auction.exists, "Auction does not exist");
        require(block.timestamp >= auction.endTime, "Auction not ended");
        require(!auction.finalized, "Auction already finalized");
        require(listing.status == ArtworkStatus.REGISTERED, "Invalid listing status");
        
        auction.finalized = true;
        
        // Check if there's a winner
        if (auction.highestBidder == address(0)) {
            // No valid bids - return NFT to seller
            listing.status = ArtworkStatus.CANCELLED;
            artworkNFT.transferFrom(address(this), listing.seller, listing.tokenId);
            
            // Refund all deposits
            address[] memory allBidders = bidders[listingId];
            for (uint256 i = 0; i < allBidders.length; i++) {
                address bidder = allBidders[i];
                SealedBid storage bid = sealedBids[listingId][bidder];
                if (bid.deposit > 0) {
                    uint256 refundAmount = bid.deposit;
                    bid.deposit = 0;
                    (bool refunded, ) = payable(bidder).call{value: refundAmount}("");
                    require(refunded, "Refund failed");
                }
            }
        } else {
            // There's a winner
            listing.status = ArtworkStatus.SOLD;
            
            uint256 winningBid = auction.highestBid;
            address winner = auction.highestBidder;
            
            // Calculate payment distribution
            uint256 commission = (winningBid * commissionRate) / 10000;
            uint256 royalty = artworkNFT.calculateRoyalty(listing.tokenId, winningBid);
            uint256 sellerPayment = winningBid - commission - royalty;
            
            // Update commission
            totalCommission += commission;
            
            // Transfer NFT to winner
            artworkNFT.transferFrom(address(this), winner, listing.tokenId);
            
            // Pay seller
            (bool sellerPaid, ) = payable(listing.seller).call{value: sellerPayment}("");
            require(sellerPaid, "Seller payment failed");
            
            // Pay royalty to original creator
            address originalCreator = artworkNFT.getOriginalCreator(listing.tokenId);
            if (royalty > 0 && originalCreator != listing.seller) {
                (bool royaltyPaid, ) = payable(originalCreator).call{value: royalty}("");
                require(royaltyPaid, "Royalty payment failed");
            } else {
                (bool extraPaid, ) = payable(listing.seller).call{value: royalty}("");
                require(extraPaid, "Extra payment failed");
            }
            
            // Refund losing bidders and winner's excess deposit
            address[] memory allBidders = bidders[listingId];
            for (uint256 i = 0; i < allBidders.length; i++) {
                address bidder = allBidders[i];
                SealedBid storage bid = sealedBids[listingId][bidder];
                
                uint256 refundAmount = 0;
                if (bidder == winner) {
                    // Refund excess deposit to winner
                    refundAmount = bid.deposit - winningBid;
                } else {
                    // Refund full deposit to losers
                    refundAmount = bid.deposit;
                }
                
                if (refundAmount > 0) {
                    bid.deposit = 0;
                    (bool refunded, ) = payable(bidder).call{value: refundAmount}("");
                    require(refunded, "Refund failed");
                }
            }
            
            emit AuctionFinalized(listingId, winner, winningBid);
            emit ArtworkPurchased(listingId, listing.tokenId, winner, listing.seller, winningBid);
        }
    }
    
    /**
     * @dev Cancel a listing (only seller, only before any bids/purchase)
     * @param listingId Listing ID
     */
    function cancelListing(uint256 listingId) 
        external 
        nonReentrant 
    {
        ArtworkListing storage listing = listings[listingId];
        
        require(listing.exists, "Listing does not exist");
        require(listing.seller == msg.sender, "Not the seller");
        require(listing.status == ArtworkStatus.REGISTERED, "Listing not active");
        
        // For auctions, check if any bids have been placed
        if (listing.saleType == SaleType.AUCTION) {
            require(bidders[listingId].length == 0, "Cannot cancel after bids placed");
        }
        
        // Mark as cancelled
        listing.status = ArtworkStatus.CANCELLED;
        
        // Return NFT to seller
        artworkNFT.transferFrom(address(this), listing.seller, listing.tokenId);
        
        emit SaleCancelled(listingId, listing.tokenId);
    }
    
    /**
     * @dev Withdraw accumulated commission (only owner)
     */
    function withdrawCommission() 
        external 
        onlyOwner 
        nonReentrant 
    {
        require(totalCommission > 0, "No commission to withdraw");
        
        uint256 amount = totalCommission;
        totalCommission = 0;
        
        (bool sent, ) = payable(owner()).call{value: amount}("");
        require(sent, "Withdrawal failed");
        
        emit CommissionWithdrawn(owner(), amount);
    }
    
    /**
     * @dev Update registration fee (only owner)
     * @param newFee New registration fee
     */
    function setRegistrationFee(uint256 newFee) 
        external 
        onlyOwner 
    {
        uint256 oldFee = registrationFee;
        registrationFee = newFee;
        emit RegistrationFeeUpdated(oldFee, newFee);
    }
    
    /**
     * @dev Update commission rate (only owner)
     * @param newRate New commission rate in basis points
     */
    function setCommissionRate(uint256 newRate) 
        external 
        onlyOwner 
    {
        require(newRate <= MAX_COMMISSION_RATE, "Commission rate too high");
        uint256 oldRate = commissionRate;
        commissionRate = newRate;
        emit CommissionRateUpdated(oldRate, newRate);
    }
    
    /**
     * @dev Get listing details
     * @param listingId Listing ID
     */
    function getListing(uint256 listingId) 
        external 
        view 
        returns (ArtworkListing memory) 
    {
        require(listings[listingId].exists, "Listing does not exist");
        return listings[listingId];
    }
    
    /**
     * @dev Get auction details
     * @param listingId Listing ID
     */
    function getAuction(uint256 listingId) 
        external 
        view 
        returns (Auction memory) 
    {
        require(auctions[listingId].exists, "Auction does not exist");
        return auctions[listingId];
    }
    
    /**
     * @dev Get bidder count for an auction
     * @param listingId Listing ID
     */
    function getBidderCount(uint256 listingId) 
        external 
        view 
        returns (uint256) 
    {
        return bidders[listingId].length;
    }
    
    /**
     * @dev Get all bidders for an auction
     * @param listingId Listing ID
     */
    function getBidders(uint256 listingId) 
        external 
        view 
        returns (address[] memory) 
    {
        return bidders[listingId];
    }
}