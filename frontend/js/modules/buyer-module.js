import { getNFTContract, getMarketplaceContract } from '../core/web3-init.js';
import { showStatus } from '../utils/ui-helpers.js';

export async function purchaseArtwork(listingId, price) {
    try {
        const marketplaceContract = getMarketplaceContract();
        
        showStatus('Purchasing artwork...', 'info');
        
        const tx = await marketplaceContract.purchaseArtwork(
            listingId,
            { value: ethers.parseEther(price.toString()) }
        );
        
        showStatus('Waiting for confirmation...', 'info');
        await tx.wait();
        
        showStatus('Purchase successful! 🎉', 'success');
    } catch (error) {
        console.error('Error purchasing artwork:', error);
        showStatus(`Error: ${error.message}`, 'error');
        throw error;
    }
}

export async function placeBid(listingId, bidAmount, secret) {
    try {
        const marketplaceContract = getMarketplaceContract();
        
        // Create sealed bid
        const abiCoder = ethers.AbiCoder.defaultAbiCoder();
        const sealedBid = ethers.keccak256(
            abiCoder.encode(
                ['uint256', 'bytes32'],
                [ethers.parseEther(bidAmount.toString()), ethers.encodeBytes32String(secret)]
            )
        );
        
        showStatus('Placing sealed bid...', 'info');
        
        const tx = await marketplaceContract.placeBid(
            listingId,
            sealedBid,
            { value: ethers.parseEther(bidAmount.toString()) }
        );
        
        showStatus('Waiting for confirmation...', 'info');
        await tx.wait();
        
        showStatus('Bid placed successfully! Remember your secret for reveal.', 'success');
        
        // Save secret locally (in production, use secure storage)
        localStorage.setItem(`bid_secret_${listingId}`, secret);
        localStorage.setItem(`bid_amount_${listingId}`, bidAmount);
        
    } catch (error) {
        console.error('Error placing bid:', error);
        showStatus(`Error: ${error.message}`, 'error');
        throw error;
    }
}

export async function revealBid(listingId) {
    try {
        const marketplaceContract = getMarketplaceContract();
        
        // Retrieve saved secret and amount
        const secret = localStorage.getItem(`bid_secret_${listingId}`);
        const bidAmount = localStorage.getItem(`bid_amount_${listingId}`);
        
        if (!secret || !bidAmount) {
            throw new Error('Bid details not found. Did you place a bid?');
        }
        
        showStatus('Revealing bid...', 'info');
        
        const tx = await marketplaceContract.revealBid(
            listingId,
            ethers.parseEther(bidAmount),
            ethers.encodeBytes32String(secret)
        );
        
        await tx.wait();
        
        showStatus('Bid revealed successfully!', 'success');
    } catch (error) {
        console.error('Error revealing bid:', error);
        showStatus(`Error: ${error.message}`, 'error');
        throw error;
    }
}

export async function finalizeAuction(listingId) {
    try {
        const marketplaceContract = getMarketplaceContract();
        
        showStatus('Finalizing auction...', 'info');
        
        const tx = await marketplaceContract.finalizeAuction(listingId);
        await tx.wait();
        
        showStatus('Auction finalized successfully!', 'success');
    } catch (error) {
        console.error('Error finalizing auction:', error);
        showStatus(`Error: ${error.message}`, 'error');
        throw error;
    }
}

export async function getListingDetails(listingId) {
    try {
        const marketplaceContract = getMarketplaceContract();
        const nftContract = getNFTContract();
        
        const listing = await marketplaceContract.getListing(listingId);
        
        // Get artwork metadata
        const metadata = await nftContract.getArtworkMetadata(listing.tokenId);
        
        return {
            listingId,
            tokenId: listing.tokenId,
            seller: listing.seller,
            minPrice: ethers.formatEther(listing.minPrice),
            saleType: listing.saleType === 0n ? 'DIRECT' : 'AUCTION',
            status: listing.status,
            metadata: {
                title: metadata.title,
                artist: metadata.artist,
                description: metadata.description,
                imageURI: metadata.imageURI
            }
        };
    } catch (error) {
        console.error('Error getting listing details:', error);
        throw error;
    }
}