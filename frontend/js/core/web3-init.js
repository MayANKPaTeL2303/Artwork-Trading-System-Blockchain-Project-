import { CONTRACTS, NETWORK } from '../config/contracts.js';

let provider = null;
let signer = null;
let nftContract = null;
let marketplaceContract = null;
let currentAccount = null;

export async function initWeb3() {
    if (typeof window.ethereum === 'undefined') {
        throw new Error('MetaMask is not installed. Please install MetaMask to use this application.');
    }

    provider = new ethers.BrowserProvider(window.ethereum);
    
    // Listen for account changes
    window.ethereum.on('accountsChanged', handleAccountsChanged);
    window.ethereum.on('chainChanged', () => window.location.reload());
    
    return provider;
}

export async function connectWallet() {
    try {
        const accounts = await window.ethereum.request({ 
            method: 'eth_requestAccounts' 
        });
        
        if (accounts.length === 0) {
            throw new Error('No accounts found');
        }

        currentAccount = accounts[0];
        signer = await provider.getSigner();
        
        // Check if on correct network
        await checkAndSwitchNetwork();
        
        // Initialize contracts
        nftContract = new ethers.Contract(
            CONTRACTS.ArtworkNFT.address,
            CONTRACTS.ArtworkNFT.abi,
            signer
        );
        
        marketplaceContract = new ethers.Contract(
            CONTRACTS.ArtworkMarketplace.address,
            CONTRACTS.ArtworkMarketplace.abi,
            signer
        );
        
        return {
            account: currentAccount,
            signer,
            nftContract,
            marketplaceContract
        };
    } catch (error) {
        console.error('Error connecting wallet:', error);
        throw error;
    }
}

async function checkAndSwitchNetwork() {
    const network = await provider.getNetwork();
    const targetChainId = parseInt(NETWORK.chainId, 16);
    
    if (Number(network.chainId) !== targetChainId) {
        try {
            await window.ethereum.request({
                method: 'wallet_switchEthereumChain',
                params: [{ chainId: NETWORK.chainId }]
            });
        } catch (switchError) {
            // Chain doesn't exist, add it
            if (switchError.code === 4902) {
                try {
                    await window.ethereum.request({
                        method: 'wallet_addEthereumChain',
                        params: [{
                            chainId: NETWORK.chainId,
                            chainName: NETWORK.chainName,
                            rpcUrls: NETWORK.rpcUrls,
                            nativeCurrency: NETWORK.nativeCurrency
                        }]
                    });
                } catch (addError) {
                    throw new Error('Failed to add network');
                }
            } else {
                throw switchError;
            }
        }
    }
}

function handleAccountsChanged(accounts) {
    if (accounts.length === 0) {
        console.log('Please connect to MetaMask');
        window.location.reload();
    } else if (accounts[0] !== currentAccount) {
        currentAccount = accounts[0];
        window.location.reload();
    }
}

export function getProvider() {
    return provider;
}

export function getSigner() {
    return signer;
}

export function getNFTContract() {
    return nftContract;
}

export function getMarketplaceContract() {
    return marketplaceContract;
}

export function getCurrentAccount() {
    return currentAccount;
}

export async function getBalance(address) {
    const balance = await provider.getBalance(address);
    return ethers.formatEther(balance);
}