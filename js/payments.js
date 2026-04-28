/* PAYMENTS PAGE FUNCTIONALITY */

let paymentsInitialized = false;

function initializePayments() {
    if (paymentsInitialized) {
        renderPaymentTerms();
        renderPaymentHistory();
        return;
    }

    // Tab switching
    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const tabId = e.target.getAttribute('data-tab');
            switchPaymentTab(tabId);
        });
    });

    const addTermBtn = document.getElementById('addTermBtn');
    if (addTermBtn) {
        addTermBtn.addEventListener('click', openPaymentTermModal);
    }

    const paymentTermForm = document.getElementById('paymentTermForm');
    if (paymentTermForm) {
        paymentTermForm.addEventListener('submit', handlePaymentTermSubmit);
    }

    renderPaymentTerms();
    renderPaymentHistory();
    paymentsInitialized = true;
}

function switchPaymentTab(tabId) {
    // Hide all tabs
    document.querySelectorAll('.tab-content').forEach(tab => {
        tab.classList.remove('active');
    });
    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.classList.remove('active');
    });

    // Show selected tab
    const tab = document.getElementById(tabId);
    if (tab) {
        tab.classList.add('active');
        tab.closest('.payments-tabs').previousElementSibling?.classList.add('active');
    }
    
    // Mark button as active
    event.target.classList.add('active');
}

function openPaymentTermModal(termId = null) {
    const modal = document.getElementById('paymentTermModal');
    const form = document.getElementById('paymentTermForm');

    if (termId) {
        const term = appState.paymentTerms.find(t => t.id === termId);
        if (term) {
            form.elements.name.value = term.name;
            form.elements.description.value = term.description || '';
            form.elements.paymentDays.value = term.days;
            form.dataset.termId = termId;
        }
    } else {
        form.reset();
        form.dataset.termId = '';
    }

    UIManager.showModal('paymentTermModal');
}

function handlePaymentTermSubmit(e) {
    e.preventDefault();
    const formData = new FormData(this);
    const termId = this.dataset.termId;

    const term = {
        name: formData.get('name'),
        description: formData.get('description'),
        days: parseInt(formData.get('paymentDays'))
    };

    if (termId) {
        const existing = appState.paymentTerms.find(t => t.id === parseInt(termId));
        if (existing) {
            Object.assign(existing, term);
            UIManager.showNotification('Payment term updated', 'success');
        }
    } else {
        term.id = Math.max(...appState.paymentTerms.map(t => t.id || 0), 0) + 1;
        appState.paymentTerms.push(term);
        UIManager.showNotification('Payment term added', 'success');
    }

    appState.saveToStorage();
    UIManager.closeModal('paymentTermModal');
    renderPaymentTerms();
}

function renderPaymentTerms() {
    const container = document.getElementById('paymentTermsList');
    if (!container) return;

    if (appState.paymentTerms.length === 0) {
        container.innerHTML = '<p style="padding: 2rem; text-align: center; color: var(--text-tertiary);">No payment terms defined</p>';
        return;
    }

    container.innerHTML = appState.paymentTerms.map(term => {
        const suppliers = appState.suppliers.filter(s => s.paymentTerm === term.id);
        return `
            <div class="term-card">
                <div class="term-header">
                    <h3>${term.name}</h3>
                    <span class="term-days">${term.days} days</span>
                </div>
                <p class="term-description">${term.description || 'No description'}</p>
                <p class="term-usage">Used by ${suppliers.length} supplier${suppliers.length !== 1 ? 's' : ''}</p>
                <div class="term-actions">
                    <button class="btn-secondary" onclick="openPaymentTermModal(${term.id})">Edit</button>
                    <button class="btn-danger" onclick="deletePaymentTerm(${term.id})">Delete</button>
                </div>
            </div>
        `;
    }).join('');

    // Add CSS if not already added
    if (!document.getElementById('paymentsStyles')) {
        const style = document.createElement('style');
        style.id = 'paymentsStyles';
        style.textContent = `
            .payments-header {
                margin-bottom: 2rem;
            }

            .payments-tabs {
                display: flex;
                gap: 1rem;
                margin-bottom: 2rem;
                border-bottom: 2px solid var(--border-color);
            }

            .tab-btn {
                padding: 1rem;
                background: none;
                border: none;
                color: var(--text-secondary);
                cursor: pointer;
                font-weight: 600;
                border-bottom: 3px solid transparent;
                transition: var(--transition);
            }

            .tab-btn:hover {
                color: var(--text-primary);
            }

            .tab-btn.active {
                color: var(--primary-color);
                border-bottom-color: var(--primary-color);
            }

            .tab-content {
                display: none;
            }

            .tab-content.active {
                display: block;
            }

            .terms-list {
                display: grid;
                grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
                gap: 1.5rem;
            }

            .term-card {
                background-color: var(--bg-secondary);
                border: 1px solid var(--border-color);
                border-radius: var(--radius-lg);
                padding: 1.5rem;
                transition: var(--transition);
            }

            .term-card:hover {
                box-shadow: var(--shadow-lg);
                border-color: var(--primary-color);
            }

            .term-header {
                display: flex;
                justify-content: space-between;
                align-items: flex-start;
                margin-bottom: 1rem;
            }

            .term-header h3 {
                margin: 0;
                flex: 1;
            }

            .term-days {
                background-color: var(--primary-color);
                color: white;
                padding: 0.25rem 0.75rem;
                border-radius: 99px;
                font-size: 0.75rem;
                font-weight: 700;
            }

            .term-description {
                margin: 0.5rem 0;
                font-size: 0.9rem;
                color: var(--text-secondary);
            }

            .term-usage {
                margin: 0.5rem 0 1rem 0;
                font-size: 0.8rem;
                color: var(--text-tertiary);
            }

            .term-actions {
                display: flex;
                gap: 0.75rem;
            }

            .term-actions button {
                flex: 1;
                padding: 0.6rem;
            }

            .history-list {
                display: flex;
                flex-direction: column;
                gap: 1rem;
            }

            .history-item {
                background-color: var(--bg-secondary);
                border: 1px solid var(--border-color);
                border-radius: var(--radius-lg);
                padding: 1.5rem;
                display: grid;
                grid-template-columns: 1fr auto;
                gap: 1rem;
            }

            .history-info h4 {
                margin: 0 0 0.5rem 0;
            }

            .history-info p {
                margin: 0.25rem 0;
                font-size: 0.9rem;
            }

            .history-amount {
                text-align: right;
                display: flex;
                flex-direction: column;
                justify-content: center;
            }

            .history-amount-value {
                font-size: 1.5rem;
                font-weight: 700;
                color: var(--success-color);
            }

            .history-amount-date {
                font-size: 0.8rem;
                color: var(--text-tertiary);
            }

            @media (max-width: 768px) {
                .terms-list {
                    grid-template-columns: 1fr;
                }

                .history-item {
                    grid-template-columns: 1fr;
                }

                .history-amount {
                    text-align: left;
                }
            }
        `;
        document.head.appendChild(style);
    }
}

function renderPaymentHistory() {
    const container = document.getElementById('paymentHistoryList');
    if (!container) return;

    if (appState.transactions.length === 0) {
        container.innerHTML = '<p style="padding: 2rem; text-align: center; color: var(--text-tertiary);">No transactions yet</p>';
        return;
    }

    const sortedTransactions = appState.transactions
        .sort((a, b) => new Date(b.date) - new Date(a.date))
        .slice(0, 50);

    container.innerHTML = sortedTransactions.map((transaction, index) => {
        const date = new Date(transaction.date);
        const dateStr = date.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
        const timeStr = date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });

        return `
            <div class="history-item">
                <div class="history-info">
                    <h4>Transaction #${transaction.id}</h4>
                    <p><strong>Items:</strong> ${transaction.items.length} item${transaction.items.length !== 1 ? 's' : ''}</p>
                    <p><strong>Status:</strong> <span class="status-badge status-active">Completed</span></p>
                </div>
                <div class="history-amount">
                    <div class="history-amount-value">₱${transaction.total.toFixed(2)}</div>
                    <div class="history-amount-date">${dateStr}</div>
                </div>
            </div>
        `;
    }).join('');
}

function deletePaymentTerm(termId) {
    const term = appState.paymentTerms.find(t => t.id === termId);
    if (confirm(`Delete payment term "${term.name}"?`)) {
        appState.paymentTerms = appState.paymentTerms.filter(t => t.id !== termId);
        appState.saveToStorage();
        UIManager.showNotification('Payment term deleted', 'success');
        renderPaymentTerms();
    }
}

// Export functions
window.initializePayments = initializePayments;
window.openPaymentTermModal = openPaymentTermModal;
window.deletePaymentTerm = deletePaymentTerm;
