import { initWeb3, connectWallet, getCurrentAccount, getBalance, getNFTContract, getMarketplaceContract } from './core/web3-init.js';
import * as SellerModule from './modules/seller-module.js';
import * as BuyerModule from './modules/buyer-module.js';
import * as CompanyModule from './modules/company-module.js';
import { showStatus, hideStatus, formatAddress, showModal, hideModal } from './utils/ui-helpers.js';

let isConnected = false;
let currentMintedTokenId = null;

// Initialize app
document.addEventListener('DOMContentLoaded', async () => {
    console.log('Initializing Artwork Trading Platform...');
    
    try {
        await initWeb3();
        setupEventListeners();
        console.log('App initialized successfully');
    } catch (error) {
        console.error('Initialization error:', error);
        showStatus(error.message, 'error');
    }
});

function setupEventListeners() {
    // Wallet connection
    document.getElementById('connect-wallet').addEventListener('click', handleConnectWallet);
    
    // Navigation
    document.querySelectorAll('.nav-btn').forEach(btn => {
        btn.addEventListener('click', (e) => switchView(e.target.dataset.view));
    });
    
    // Seller actions
    document.getElementById('mint-form').addEventListener('submit', handleMintArtwork);
    document.getElementById('sale-type').addEventListener('change', handleSaleTypeChange);
    document.getElementById('list-artwork-btn').addEventListener('click', handleListArtwork);
    
    // Company actions
    document.getElementById('withdraw-commission-btn')?.addEventListener('click', handleWithdrawCommission);
    document.getElementById('update-reg-fee-btn')?.addEventListener('click', handleUpdateRegFee);
    document.getElementById('update-commission-btn')?.addEventListener('click', handleUpdateCommission);
    
    // Modal
    document.querySelector('.close')?.addEventListener('click', hideModal);
    window.addEventListener('click', (e) => {
        if (e.target.id === 'artwork-modal') hideModal();
    });
}

async function handleConnectWallet() {
    try {
        showStatus('Connecting wallet...', 'info');
        
        const { account } = await connectWallet();
        const balance = await getBalance(account);
        
        isConnected = true;
        
        // Update UI
        document.getElementById('connect-wallet').classList.add('hidden');
        document.getElementById('wallet-info').classList.remove('hidden');
        document.getElementById('wallet-address').textContent = formatAddress(account);
        document.getElementById('wallet-balance').textContent = `${parseFloat(balance).toFixed(4)} ETH`;
        
        showStatus('Wallet connected successfully!', 'success');
        
        // Load initial data
        loadMarketplaceArtworks();
        
    } catch (error) {
        console.error('Connection error:', error);
        showStatus('Failed to connect wallet: ' + error.message, 'error');
    }
}

function switchView(viewName) {
    // Hide all views
    document.querySelectorAll('.view').forEach(v => v.classList.remove('active'));
    document.querySelectorAll('.nav-btn').forEach(b => b.classList.remove('active'));
    
    // Show selected view
    document.getElementById(`${viewName}-view`).classList.add('active');
    event.target.classList.add('active');
    
    // Load view-specific data
    if (!isConnected) return;
    
    switch(viewName) {
        case 'marketplace':
            loadMarketplaceArtworks();
            break;
        case 'my-artworks':
            loadMyArtworks();
            break;
        case 'company':
            loadCompanyStats();
            break;
    }
}

async function handleMintArtwork(e) {
    e.preventDefault();
    
    if (!isConnected) {
        showStatus('Please connect your wallet first', 'error');
        return;
    }
    
    const title = document.getElementById('artwork-title').value;
    const artist = document.getElementById('artwork-artist').value;
    const description = document.getElementById('artwork-description').value;
    const imageURI = document.getElementById('artwork-image').value;
    
    try {
        const tokenId = await SellerModule.mintArtwork(title, artist, description, imageURI);
        currentMintedTokenId = tokenId;
        
        // Show listing options
        document.getElementById('mint-form').classList.add('hidden');
        document.getElementById('mint-success').classList.remove('hidden');
        document.getElementById('minted-token-id').textContent = tokenId.toString();
        
    } catch (error) {
        console.error('Minting error:', error);
    }
}

function handleSaleTypeChange(e) {
    const saleType = e.target.value;
    
    if (saleType === 'direct') {
        document.getElementById('direct-sale-params').classList.remove('hidden');
        document.getElementById('auction-params').classList.add('hidden');
    } else {
        document.getElementById('direct-sale-params').classList.add('hidden');
        document.getElementById('auction-params').classList.remove('hidden');
        
        // Set default start time to 1 hour from now
        const startTime = new Date(Date.now() + 3600000);
        document.getElementById('auction-start').value = startTime.toISOString().slice(0, 16);
    }
}

async function handleListArtwork() {
    if (!currentMintedTokenId) {
        showStatus('No minted artwork found', 'error');
        return;
    }
    
    try {
        // Approve marketplace first
        await SellerModule.approveMarketplace(currentMintedTokenId);
        
        const saleType = document.getElementById('sale-type').value;
        
        if (saleType === 'direct') {
            const price = document.getElementById('direct-price').value;
            await SellerModule.registerForDirectSale(currentMintedTokenId, price);
        } else {
            const minBid = document.getElementById('auction-min-bid').value;
            const startTime = Math.floor(new Date(document.getElementById('auction-start').value).getTime() / 1000);
            const duration = parseInt(document.getElementById('auction-duration').value) * 3600;
            const endTime = startTime + duration;
            
            await SellerModule.registerForAuction(currentMintedTokenId, minBid, startTime, endTime);
        }
        
        // Reset form
        document.getElementById('mint-success').classList.add('hidden');
        document.getElementById('mint-form').classList.remove('hidden');
        document.getElementById('mint-form').reset();
        currentMintedTokenId = null;
        
        // Reload marketplace
        loadMarketplaceArtworks();
        
    } catch (error) {
        console.error('Listing error:', error);
    }
}

async function loadMarketplaceArtworks() {
    const grid = document.getElementById('artworks-grid');
    grid.innerHTML = '<div class="loading">Loading artworks...</div>';
    
    try {
        const marketplaceContract = getMarketplaceContract();
        const nftContract = getNFTContract();
        
        // In production, you'd query events or have a backend indexer
        // For now, we'll try to load a few listings
        const artworks = [];
        
        for (let i = 1; i <= 10; i++) {
            try {
                const listing = await marketplaceContract.getListing(i);
                if (listing.exists && listing.status === 0n) { // REGISTERED
                    const metadata = await nftContract.getArtworkMetadata(listing.tokenId);
                    artworks.push({
                        listingId: i,
                        ...listing,
                        metadata
                    });
                }
            } catch (e) {
                // Listing doesn't exist, continue
                break;
            }
        }
        
        if (artworks.length === 0) {
            grid.innerHTML = '<div class="loading">No artworks available yet. Be the first to list!</div>';
            return;
        }
        
        grid.innerHTML = artworks.map(art => createArtworkCard(art)).join('');
        
        // Add click handlers
        grid.querySelectorAll('.artwork-card').forEach(card => {
            card.addEventListener('click', () => showArtworkDetails(card.dataset.listingId));
        });
        
    } catch (error) {
        console.error('Error loading artworks:', error);
        grid.innerHTML = '<div class="loading">Error loading artworks</div>';
    }
}

function createArtworkCard(artwork) {
    const saleTypeBadge = artwork.saleType === 0n ? 
        '<span class="artwork-badge badge-direct">Direct Sale</span>' :
        '<span class="artwork-badge badge-auction">Auction</span>';
    
    return `
        <div class="artwork-card" data-listing-id="${artwork.listingId}">
            <div class="artwork-image">🎨</div>
            <div class="artwork-info">
                ${saleTypeBadge}
                <div class="artwork-title">${artwork.metadata.title}</div>
                <div class="artwork-artist">by ${artwork.metadata.artist}</div>
                <div class="artwork-price">${ethers.formatEther(artwork.minPrice)} ETH</div>
            </div>
        </div>
    `;
}

async function showArtworkDetails(listingId) {
    try {
        const details = await BuyerModule.getListingDetails(listingId);
        
        const content = `
            <h2>${details.metadata.title}</h2>
            <p><strong>Artist:</strong> ${details.metadata.artist}</p>
            <p><strong>Description:</strong> ${details.metadata.description}</p>
            <p><strong>Price:</strong> ${details.minPrice} ETH</p>
            <p><strong>Sale Type:</strong> ${details.saleType}</p>
            <p><strong>Seller:</strong> ${formatAddress(details.seller)}</p>
            <div style="margin-top: 20px;">
                <button class="btn btn-primary" onclick="window.purchaseArtwork(${listingId}, '${details.minPrice}')">
                    Purchase Now
                </button>
            </div>
        `;
        
        showModal(content);
    } catch (error) {
        console.error('Error showing artwork details:', error);
        showStatus('Error loading artwork details', 'error');
    }
}

// Global function for modal purchase button
window.purchaseArtwork = async (listingId, price) => {
    hideModal();
    try {
        await BuyerModule.purchaseArtwork(listingId, price);
        loadMarketplaceArtworks();
        loadMyArtworks();
    } catch (error) {
        console.error('Purchase error:', error);
    }
};

async function loadMyArtworks() {
    const grid = document.getElementById('my-artworks-grid');
    grid.innerHTML = '<div class="loading">Loading your artworks...</div>';
    
    try {
        const nftContract = getNFTContract();
        const account = getCurrentAccount();
        
        // Query Transfer events to find owned NFTs
        const filter = nftContract.filters.Transfer(null, account);
        const events = await nftContract.queryFilter(filter);
        
        const ownedTokenIds = [...new Set(events.map(e => e.args[2].toString()))];
        
        if (ownedTokenIds.length === 0) {
            grid.innerHTML = '<div class="loading">You don\'t own any artworks yet</div>';
            return;
        }
        
        const artworks = await Promise.all(
            ownedTokenIds.map(async (tokenId) => {
                try {
                    const owner = await nftContract.ownerOf(tokenId);
                    if (owner.toLowerCase() === account.toLowerCase()) {
                        const metadata = await nftContract.getArtworkMetadata(tokenId);
                        return { tokenId, metadata };
                    }
                } catch (e) {
                    return null;
                }
            })
        );
        
        const validArtworks = artworks.filter(a => a !== null);
        
        grid.innerHTML = validArtworks.map(art => `
            <div class="artwork-card">
                <div class="artwork-image">🎨</div>
                <div class="artwork-info">
                    <div class="artwork-title">${art.metadata.title}</div>
                    <div class="artwork-artist">by ${art.metadata.artist}</div>
                    <p style="font-size: 14px; color: #666;">Token ID: ${art.tokenId}</p>
                </div>
            </div>
        `).join('');
        
    } catch (error) {
        console.error('Error loading my artworks:', error);
        grid.innerHTML = '<div class="loading">Error loading your artworks</div>';
    }
}

async function loadCompanyStats() {
    try {
        const stats = await CompanyModule.getPlatformStats();
        
        document.getElementById('total-commission').textContent = `${parseFloat(stats.totalCommission).toFixed(4)} ETH`;
        document.getElementById('registration-fee').textContent = `${parseFloat(stats.registrationFee).toFixed(4)} ETH`;
        document.getElementById('commission-rate').textContent = `${stats.commissionRate}%`;
        
    } catch (error) {
        console.error('Error loading company stats:', error);
    }
}

async function handleWithdrawCommission() {
    try {
        await CompanyModule.withdrawCommission();
        loadCompanyStats();
    } catch (error) {
        console.error('Withdrawal error:', error);
    }
}

async function handleUpdateRegFee() {
    const newFee = document.getElementById('new-registration-fee').value;
    try {
        await CompanyModule.updateRegistrationFee(newFee);
        loadCompanyStats();
    } catch (error) {
        console.error('Update error:', error);
    }
}

async function handleUpdateCommission() {
    const newRate = document.getElementById('new-commission-rate').value;
    try {
        await CompanyModule.updateCommissionRate(newRate);
        loadCompanyStats();
    } catch (error) {
        console.error('Update error:', error);
    }
}