import { getMarketplaceContract } from '../core/web3-init.js';
import { showStatus } from '../utils/ui-helpers.js';

export async function withdrawCommission() {
    try {
        const marketplaceContract = getMarketplaceContract();
        
        showStatus('Withdrawing commission...', 'info');
        
        const tx = await marketplaceContract.withdrawCommission();
        await tx.wait();
        
        showStatus('Commission withdrawn successfully!', 'success');
    } catch (error) {
        console.error('Error withdrawing commission:', error);
        showStatus(`Error: ${error.message}`, 'error');
        throw error;
    }
}

export async function updateRegistrationFee(newFee) {
    try {
        const marketplaceContract = getMarketplaceContract();
        
        showStatus('Updating registration fee...', 'info');
        
        const tx = await marketplaceContract.setRegistrationFee(
            ethers.parseEther(newFee.toString())
        );
        await tx.wait();
        
        showStatus('Registration fee updated successfully!', 'success');
    } catch (error) {
        console.error('Error updating registration fee:', error);
        showStatus(`Error: ${error.message}`, 'error');
        throw error;
    }
}

export async function updateCommissionRate(newRate) {
    try {
        const marketplaceContract = getMarketplaceContract();
        
        // Convert percentage to basis points (e.g., 5% = 500)
        const basisPoints = Math.floor(newRate * 100);
        
        showStatus('Updating commission rate...', 'info');
        
        const tx = await marketplaceContract.setCommissionRate(basisPoints);
        await tx.wait();
        
        showStatus('Commission rate updated successfully!', 'success');
    } catch (error) {
        console.error('Error updating commission rate:', error);
        showStatus(`Error: ${error.message}`, 'error');
        throw error;
    }
}

export async function getPlatformStats() {
    try {
        const marketplaceContract = getMarketplaceContract();
        
        const totalCommission = await marketplaceContract.totalCommission();
        const registrationFee = await marketplaceContract.registrationFee();
        const commissionRate = await marketplaceContract.commissionRate();
        
        return {
            totalCommission: ethers.formatEther(totalCommission),
            registrationFee: ethers.formatEther(registrationFee),
            commissionRate: Number(commissionRate) / 100 // Convert basis points to percentage
        };
    } catch (error) {
        console.error('Error getting platform stats:', error);
        throw error;
    }
}