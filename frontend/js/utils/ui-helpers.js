export function showStatus(message, type = 'info') {
    const statusEl = document.getElementById('status-message');
    statusEl.textContent = message;
    statusEl.className = type;
    statusEl.classList.remove('hidden');
    
    // Auto-hide after 5 seconds for success messages
    if (type === 'success') {
        setTimeout(() => {
            statusEl.classList.add('hidden');
        }, 5000);
    }
}

export function hideStatus() {
    const statusEl = document.getElementById('status-message');
    statusEl.classList.add('hidden');
}

export function formatAddress(address) {
    return `${address.slice(0, 6)}...${address.slice(-4)}`;
}

export function formatTimestamp(timestamp) {
    const date = new Date(Number(timestamp) * 1000);
    return date.toLocaleString();
}

export function showModal(content) {
    const modal = document.getElementById('artwork-modal');
    const modalBody = document.getElementById('modal-body');
    
    modalBody.innerHTML = content;
    modal.classList.remove('hidden');
    modal.classList.add('active');
}

export function hideModal() {
    const modal = document.getElementById('artwork-modal');
    modal.classList.remove('active');
    modal.classList.add('hidden');
}