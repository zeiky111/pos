/* DASHBOARD PAGE FUNCTIONALITY */

let dashboardInitialized = false;

function initializeDashboard() {
    if (dashboardInitialized) return;
    
    // Set user name
    const user = AuthManager.getCurrentUser();
    if (user) {
        document.getElementById('userName').textContent = user.name;
    }

    // Generate alerts
    appState.generateAlerts();

    // Update metrics
    updateMetrics();
    updateAlerts();

    dashboardInitialized = true;
}

function updateMetrics() {
    // Total Inventory
    const totalItems = appState.inventory.reduce((sum, item) => sum + item.quantity, 0);
    document.getElementById('totalInventory').textContent = formatNumber(totalItems);

    // Low Stock Count
    const lowStockItems = appState.inventory.filter(item => getInventoryStatus(item).isLowStock).length;
    document.getElementById('lowStockCount').textContent = lowStockItems;

    // Expiring Soon Count
    const expiringItems = appState.inventory.filter(item => getInventoryStatus(item).isExpiringSoon).length;
    document.getElementById('expiringCount').textContent = expiringItems;

    // Today's Sales
    const today_str = new Date().toISOString().split('T')[0];
    const todayTransactions = appState.transactions.filter(
        t => t.date.split('T')[0] === today_str
    );
    const todaySales = todayTransactions.reduce((sum, t) => sum + (t.total || 0), 0);
    document.getElementById('todaySales').textContent = formatCurrency(todaySales);

    // Recent Transactions
    updateRecentTransactions();

    // Update alert badge
    const alertBadge = document.getElementById('alertBadge');
    if (alertBadge) {
        alertBadge.textContent = appState.alerts.length;
    }
}

function updateRecentTransactions() {
    const container = document.getElementById('recentTransactions');
    if (!container) return;

    const recent = appState.transactions
        .sort((a, b) => new Date(b.date) - new Date(a.date))
        .slice(0, 5);

    if (recent.length === 0) {
        container.innerHTML = '<p style="padding: 1rem; color: var(--text-tertiary);">No recent transactions</p>';
        return;
    }

    container.innerHTML = recent.map(transaction => {
        const date = new Date(transaction.date);
        const timeStr = date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
        const dateStr = date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });

        return `
            <div class="transaction-item">
                <div class="transaction-info">
                    <div class="transaction-name">${transaction.id ? 'Transaction #' + transaction.id : 'Sale'}</div>
                    <div class="transaction-time">${dateStr} at ${timeStr}</div>
                </div>
                <div class="transaction-amount">${formatCurrency(transaction.total || 0)}</div>
            </div>
        `;
    }).join('');
}

function updateAlerts() {
    const container = document.getElementById('dashboardAlerts');
    if (!container) return;

    if (appState.alerts.length === 0) {
        container.innerHTML = '<p style="padding: 1rem; color: var(--text-tertiary);">All systems operational</p>';
        return;
    }

    container.innerHTML = appState.alerts.slice(0, 3).map(alert => {
        const iconSvg = getAlertIcon(alert.type);
        const className = alert.severity === 'critical' ? 'alert-item critical' : 'alert-item';

        return `
            <div class="${className}">
                <div class="alert-icon">${iconSvg}</div>
                <div class="alert-content">
                    <div class="alert-title">${alert.title}</div>
                    <div class="alert-message">${alert.message}</div>
                </div>
            </div>
        `;
    }).join('');
}

function getAlertIcon(type) {
    const icons = {
        'low-stock': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3.05h16.94a2 2 0 0 0 1.71-3.05L13.71 3.86a2 2 0 0 0-3.42 0z"></path><line x1="12" y1="9" x2="12" y2="13"></line><line x1="12" y1="17" x2="12.01" y2="17"></line></svg>',
        'expiry': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>',
        'payment': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><rect x="1" y="4" width="22" height="16" rx="2" ry="2"></rect><line x1="1" y1="10" x2="23" y2="10"></line></svg>'
    };
    return icons[type] || icons['low-stock'];
}

// Utility Functions
function formatNumber(num) {
    return num.toLocaleString();
}

function formatCurrency(amount) {
    return new Intl.NumberFormat('en-PH', {
        style: 'currency',
        currency: 'PHP',
        minimumFractionDigits: 2
    }).format(amount);
}

function formatDate(dateStr) {
    if (!dateStr) return 'N/A';
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

// Export functions
window.formatNumber = formatNumber;
window.formatCurrency = formatCurrency;
window.formatDate = formatDate;
window.initializeDashboard = initializeDashboard;
