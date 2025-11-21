import { getNFTContract, getMarketplaceContract, getCurrentAccount } from '../core/web3-init.js';
import { showStatus } from '../utils/ui-helpers.js';

export async function mintArtwork(title, artist, description, imageURI) {
    try {
        const nftContract = getNFTContract();
        const account = getCurrentAccount();
        
        showStatus('Minting artwork NFT...', 'info');
        
        const tx = await nftContract.mintArtwork(
            account,
            title,
            artist,
            description,
            imageURI
        );
        
        showStatus('Waiting for confirmation...', 'info');
        const receipt = await tx.wait();
        
        // Extract token ID from event
        const event = receipt.logs.find(
            log => log.fragment && log.fragment.name === 'ArtworkMinted'
        );
        const tokenId = event.args[0];
        
        showStatus(`Artwork minted successfully! Token ID: ${tokenId}`, 'success');
        return tokenId;
    } catch (error) {
        console.error('Error minting artwork:', error);
        showStatus(`Error: ${error.message}`, 'error');
        throw error;
    }
}

export async function approveMarketplace(tokenId) {
    try {
        const nftContract = getNFTContract();
        const marketplaceContract = getMarketplaceContract();
        
        showStatus('Approving marketplace...', 'info');
        
        const tx = await nftContract.approve(
            await marketplaceContract.getAddress(),
            tokenId
        );
        
        await tx.wait();
        showStatus('Marketplace approved!', 'success');
    } catch (error) {
        console.error('Error approving marketplace:', error);
        showStatus(`Error: ${error.message}`, 'error');
        throw error;
    }
}

export async function registerForDirectSale(tokenId, minPrice) {
    try {
        const marketplaceContract = getMarketplaceContract();
        const registrationFee = await marketplaceContract.registrationFee();
        
        showStatus('Registering for direct sale...', 'info');
        
        const tx = await marketplaceContract.registerForDirectSale(
            tokenId,
            ethers.parseEther(minPrice.toString()),
            { value: registrationFee }
        );
        
        showStatus('Waiting for confirmation...', 'info');
        const receipt = await tx.wait();
        
        // Extract listing ID from event
        const event = receipt.logs.find(
            log => log.fragment && log.fragment.name === 'ArtworkRegistered'
        );
        const listingId = event.args[0];
        
        showStatus(`Registered for sale! Listing ID: ${listingId}`, 'success');
        return listingId;
    } catch (error) {
        console.error('Error registering for sale:', error);
        showStatus(`Error: ${error.message}`, 'error');
        throw error;
    }
}

export async function registerForAuction(tokenId, minBid, startTime, endTime) {
    try {
        const marketplaceContract = getMarketplaceContract();
        const registrationFee = await marketplaceContract.registrationFee();
        
        showStatus('Creating auction...', 'info');
        
        const tx = await marketplaceContract.registerForAuction(
            tokenId,
            ethers.parseEther(minBid.toString()),
            startTime,
            endTime,
            { value: registrationFee }
        );
        
        showStatus('Waiting for confirmation...', 'info');
        const receipt = await tx.wait();
        
        const event = receipt.logs.find(
            log => log.fragment && log.fragment.name === 'ArtworkRegistered'
        );
        const listingId = event.args[0];
        
        showStatus(`Auction created! Listing ID: ${listingId}`, 'success');
        return listingId;
    } catch (error) {
        console.error('Error creating auction:', error);
        showStatus(`Error: ${error.message}`, 'error');
        throw error;
    }
}

export async function cancelListing(listingId) {
    try {
        const marketplaceContract = getMarketplaceContract();
        
        showStatus('Cancelling listing...', 'info');
        
        const tx = await marketplaceContract.cancelListing(listingId);
        await tx.wait();
        
        showStatus('Listing cancelled successfully!', 'success');
    } catch (error) {
        console.error('Error cancelling listing:', error);
        showStatus(`Error: ${error.message}`, 'error');
        throw error;
    }
}