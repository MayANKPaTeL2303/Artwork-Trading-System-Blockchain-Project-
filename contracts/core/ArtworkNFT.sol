// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

import "@openzeppelin/contracts/token/ERC721/ERC721.sol";
import "@openzeppelin/contracts/token/ERC721/extensions/ERC721URIStorage.sol";
import "@openzeppelin/contracts/access/Ownable.sol";

/**
 * @title ArtworkNFT
 * @dev ERC-721 NFT contract for artwork tokenization with metadata and royalty support
 */

contract ArtworkNFT is ERC721, ERC721URIStorage, Ownable {
    
    // Token ID counter (replaces Counters library)
    uint256 private _nextTokenId;
    
    // Royalty percentage (in basis points, e.g., 250 = 2.5%)
    uint256 public royaltyPercentage;
    
    // Maximum royalty percentage (10% = 1000 basis points)
    uint256 public constant MAX_ROYALTY_PERCENTAGE = 1000;
    
    // Artwork metadata structure
    struct ArtworkMetadata {
        string title;
        string artist;
        string description;
        string imageURI;
        address originalCreator;
        uint256 mintedAt;
        bool exists;
    }
    
    // Mapping from token ID to artwork metadata
    mapping(uint256 => ArtworkMetadata) private _artworkMetadata;
    
    // Mapping from token ID to original creator (for royalty payments)
    mapping(uint256 => address) private _originalCreators;
    
    // Events
    event ArtworkMinted(
        uint256 indexed tokenId,
        address indexed owner,
        address indexed originalCreator,
        string title,
        string artist
    );
    
    event RoyaltyPercentageUpdated(
        uint256 oldPercentage,
        uint256 newPercentage
    );
    
    event ArtworkMetadataUpdated(
        uint256 indexed tokenId,
        string title,
        string description
    );
    
    /**
     * @dev Constructor to initialize the NFT contract
     * @param _royaltyPercentage Initial royalty percentage in basis points
     */
    constructor(uint256 _royaltyPercentage) ERC721("ArtworkNFT", "ANFT") Ownable(msg.sender) {
        require(
            _royaltyPercentage <= MAX_ROYALTY_PERCENTAGE,
            "Royalty percentage too high"
        );
        royaltyPercentage = _royaltyPercentage;
        _nextTokenId = 1; // Start token IDs at 1
    }
    
    /**
     * @dev Mint a new artwork NFT
     * @param to Address to mint the NFT to
     * @param title Artwork title
     * @param artist Artist name
     * @param description Artwork description
     * @param imageURI IPFS or HTTP URI for the artwork image
     * @return tokenId The ID of the newly minted token
     */
    
    function mintArtwork(
        address to,
        string memory title,
        string memory artist,
        string memory description,
        string memory imageURI
    ) public returns (uint256) {
        require(to != address(0), "Cannot mint to zero address");
        require(bytes(title).length > 0, "Title cannot be empty");
        require(bytes(artist).length > 0, "Artist cannot be empty");
        require(bytes(imageURI).length > 0, "Image URI cannot be empty");
        
        // Get current token ID and increment for next mint
        uint256 tokenId = _nextTokenId++;
        
        // Mint the NFT
        _safeMint(to, tokenId);
        _setTokenURI(tokenId, imageURI);
        
        // Store metadata
        _artworkMetadata[tokenId] = ArtworkMetadata({
            title: title,
            artist: artist,
            description: description,
            imageURI: imageURI,
            originalCreator: to,
            mintedAt: block.timestamp,
            exists: true
        });
        
        // Store original creator for royalty tracking
        _originalCreators[tokenId] = to;
        
        emit ArtworkMinted(tokenId, to, to, title, artist);
        
        return tokenId;
    }
    
    /**
     * @dev Get artwork metadata
     * @param tokenId Token ID to query
     * @return Artwork metadata struct
     */
    function getArtworkMetadata(uint256 tokenId) 
        public 
        view 
        returns (ArtworkMetadata memory) 
    {
        require(_artworkMetadata[tokenId].exists, "Artwork does not exist");
        return _artworkMetadata[tokenId];
    }
    
    /**
     * @dev Get original creator of an artwork (for royalty payments)
     * @param tokenId Token ID to query
     * @return Address of the original creator
     */
    function getOriginalCreator(uint256 tokenId) 
        public 
        view 
        returns (address) 
    {
        require(_artworkMetadata[tokenId].exists, "Artwork does not exist");
        return _originalCreators[tokenId];
    }
    
    /**
     * @dev Calculate royalty amount for a given sale price
     * @param tokenId Token ID
     * @param salePrice Sale price in wei
     * @return Royalty amount in wei
     */
    function calculateRoyalty(uint256 tokenId, uint256 salePrice) 
        public 
        view 
        returns (uint256) 
    {
        require(_artworkMetadata[tokenId].exists, "Artwork does not exist");
        return (salePrice * royaltyPercentage) / 10000;
    }
    
    /**
     * @dev Update royalty percentage (only owner)
     * @param newPercentage New royalty percentage in basis points
     */
    function setRoyaltyPercentage(uint256 newPercentage) 
        public 
        onlyOwner 
    {
        require(
            newPercentage <= MAX_ROYALTY_PERCENTAGE,
            "Royalty percentage too high"
        );
        
        uint256 oldPercentage = royaltyPercentage;
        royaltyPercentage = newPercentage;
        
        emit RoyaltyPercentageUpdated(oldPercentage, newPercentage);
    }
    
    /**
     * @dev Update artwork metadata (only token owner)
     * @param tokenId Token ID to update
     * @param newTitle New title
     * @param newDescription New description
     */
    function updateArtworkMetadata(
        uint256 tokenId,
        string memory newTitle,
        string memory newDescription
    ) public {
        require(_artworkMetadata[tokenId].exists, "Artwork does not exist");
        require(ownerOf(tokenId) == msg.sender, "Not the token owner");
        require(bytes(newTitle).length > 0, "Title cannot be empty");
        
        _artworkMetadata[tokenId].title = newTitle;
        _artworkMetadata[tokenId].description = newDescription;
        
        emit ArtworkMetadataUpdated(tokenId, newTitle, newDescription);
    }
    
    /**
     * @dev Get total number of minted artworks
     * @return Total supply
     */
    function totalSupply() public view returns (uint256) {
        return _nextTokenId - 1;
    }
    
    /**
     * @dev Check if a token exists
     * @param tokenId Token ID to check
     * @return True if token exists
     */
    function exists(uint256 tokenId) public view returns (bool) {
        return _artworkMetadata[tokenId].exists;
    }
    
    // Required overrides for ERC721URIStorage
    function tokenURI(uint256 tokenId)
        public
        view
        override(ERC721, ERC721URIStorage)
        returns (string memory)
    {
        return super.tokenURI(tokenId);
    }
    
    function supportsInterface(bytes4 interfaceId)
        public
        view
        override(ERC721, ERC721URIStorage)
        returns (bool)
    {
        return super.supportsInterface(interfaceId);
    }
}