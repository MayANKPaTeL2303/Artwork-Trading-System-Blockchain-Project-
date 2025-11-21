import pkg from "hardhat";
const { ethers } = pkg;
import fs from 'fs';
import path from 'path';

export function loadDeploymentInfo() {
    const deploymentPath = path.join(process.cwd(), 'deployments', 'deployment-info.json');
    
    if (!fs.existsSync(deploymentPath)) {
        throw new Error('Deployment info not found. Please deploy contracts first.');
    }
    
    return JSON.parse(fs.readFileSync(deploymentPath, 'utf8'));
}

export function saveInteractionResult(filename, data) {
    const resultPath = path.join(process.cwd(), 'deployments', filename);
    fs.writeFileSync(resultPath, JSON.stringify(data, null, 2));
}

export function loadInteractionResult(filename) {
    const resultPath = path.join(process.cwd(), 'deployments', filename);
    
    if (!fs.existsSync(resultPath)) {
        return null;
    }
    
    return JSON.parse(fs.readFileSync(resultPath, 'utf8'));
}

export async function getContracts() {
    const deploymentInfo = loadDeploymentInfo();
    
    const nftAddress = deploymentInfo.contracts.ArtworkNFT.address;
    const marketplaceAddress = deploymentInfo.contracts.ArtworkMarketplace.address;
    
    const ArtworkNFT = await ethers.getContractFactory("ArtworkNFT");
    const artworkNFT = ArtworkNFT.attach(nftAddress);
    
    const Marketplace = await ethers.getContractFactory("ArtworkMarketplace");
    const marketplace = Marketplace.attach(marketplaceAddress);
    
    return { artworkNFT, marketplace, nftAddress, marketplaceAddress };
}

export function printSeparator() {
    console.log("========================================");
}

export function printSection(title) {
    console.log(`\n${title}`);
    console.log("----------------------------------------");
}

export async function waitForConfirmation(tx) {
    console.log("⏳ Waiting for confirmation...");
    const receipt = await tx.wait();
    console.log("✅ Transaction confirmed!");
    console.log("   Hash:", receipt.hash);
    return receipt;
}