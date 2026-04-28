/* ============================================
   POS INVENTORY SYSTEM - MAIN APP
   ============================================ */

function safeStorageGet(key) {
    try {
        return localStorage.getItem(key);
    } catch (error) {
        return null;
    }
}

function safeStorageSet(key, value) {
    try {
        localStorage.setItem(key, value);
    } catch (error) {
        // Ignore storage failures.
    }
}

function safeStorageRemove(key) {
    try {
        localStorage.removeItem(key);
    } catch (error) {
        // Ignore storage failures.
    }
}

function safeSessionGet(key) {
    try {
        return sessionStorage.getItem(key);
    } catch (error) {
        return null;
    }
}

function safeSessionSet(key, value) {
    try {
        sessionStorage.setItem(key, value);
    } catch (error) {
        // Ignore storage failures.
    }
}

function safeSessionRemove(key) {
    try {
        sessionStorage.removeItem(key);
    } catch (error) {
        // Ignore storage failures.
    }
}

// Global State Management
class AppState {
    constructor() {
        this.currentUser = null;
        this.inventory = [];
        this.suppliers = [];
        this.transactions = [];
        this.alerts = [];
        this.paymentTerms = [];
        this.settings = {
            businessName: 'InvenTrack POS',
            taxRate: 12,
            currency: 'PHP',
            lowStockThreshold: 10,
            expiryWarningDays: 30
        };
        this.loadFromStorage();
    }

    loadFromStorage() {
        const stored = safeStorageGet('posInventoryData');
        if (stored) {
            const data = safeParseJSON(stored, null);
            if (data) {
                Object.assign(this, data);
            } else {
                safeStorageRemove('posInventoryData');
                this.initializeSampleData();
            }
        } else {
            this.initializeSampleData();
        }
    }

    saveToStorage() {
        safeStorageSet('posInventoryData', JSON.stringify({
            inventory: this.inventory,
            suppliers: this.suppliers,
            transactions: this.transactions,
            alerts: this.alerts,
            paymentTerms: this.paymentTerms,
            settings: this.settings
        }));
    }

    initializeSampleData() {
        this.suppliers = [
            {
                id: 1,
                name: 'Global Foods Co.',
                contactPerson: 'Juan Dela Cruz',
                email: 'supplier@globalfoods.com',
                phone: '+63-2-1234-5678',
                address: 'Manila, Philippines',
                paymentTerm: 1
            },
            {
                id: 2,
                name: 'Premium Beverages Ltd',
                contactPerson: 'Maria Santos',
                email: 'info@premiumsev.com',
                phone: '+63-917-123-4567',
                address: 'Makati, Philippines',
                paymentTerm: 2
            },
            {
                id: 3,
                name: 'Fresh Produce Distributors',
                contactPerson: 'Pedro Garcia',
                email: 'orders@freshproduce.com',
                phone: '+63-908-765-4321',
                address: 'Cebu, Philippines',
                paymentTerm: 1
            }
        ];

        this.paymentTerms = [
            { id: 1, name: 'Cash on Delivery (COD)', days: 0, description: 'Payment upon delivery' },
            { id: 2, name: 'Net 30', days: 30, description: 'Payment within 30 days' },
            { id: 3, name: 'Net 60', days: 60, description: 'Payment within 60 days' }
        ];

        this.inventory = [
            {
                id: 1,
                name: 'Calamansi Juice 500ml',
                sku: 'JUICE-CAL-500',
                category: 'Beverages',
                unitPrice: 25,
                quantity: 150,
                supplierId: 1,
                lotNumber: 'LOT-2024-001',
                expiryDate: '2025-08-15',
                description: 'Fresh calamansi juice',
                lastRestocked: '2024-04-15'
            },
            {
                id: 2,
                name: 'Coconut Water 1L',
                sku: 'COCO-WATER-1L',
                category: 'Beverages',
                unitPrice: 35,
                quantity: 8,
                supplierId: 2,
                lotNumber: 'LOT-2024-002',
                expiryDate: '2025-05-20',
                description: 'Pure coconut water',
                lastRestocked: '2024-03-20'
            },
            {
                id: 3,
                name: 'Mango Fresh Pack',
                sku: 'MANGO-FRESH-500',
                category: 'Fresh Produce',
                unitPrice: 45,
                quantity: 5,
                supplierId: 3,
                lotNumber: 'LOT-2024-003',
                expiryDate: '2024-05-05',
                description: 'Fresh Philippine mangoes',
                lastRestocked: '2024-04-20'
            },
            {
                id: 4,
                name: 'Ube Halaya 250g',
                sku: 'UBE-HAL-250',
                category: 'Processed Foods',
                unitPrice: 55,
                quantity: 120,
                supplierId: 1,
                lotNumber: 'LOT-2024-004',
                expiryDate: '2025-12-31',
                description: 'Authentic ube halaya',
                lastRestocked: '2024-02-10'
            },
            {
                id: 5,
                name: 'Honey 500ml',
                sku: 'HONEY-500',
                category: 'Organic Products',
                unitPrice: 65,
                quantity: 45,
                supplierId: 2,
                lotNumber: 'LOT-2024-005',
                expiryDate: '2026-04-10',
                description: 'Pure local honey',
                lastRestocked: '2024-01-15'
            }
        ];

        this.saveToStorage();
    }

    addItem(item) {
        item.id = Math.max(...this.inventory.map(i => i.id || 0), 0) + 1;
        item.lastRestocked = new Date().toISOString().split('T')[0];
        this.inventory.push(item);
        this.saveToStorage();
        return item;
    }

    updateItem(id, updates) {
        const item = this.inventory.find(i => i.id === id);
        if (item) {
            Object.assign(item, updates);
            this.saveToStorage();
            return item;
        }
        return null;
    }

    deleteItem(id) {
        this.inventory = this.inventory.filter(i => i.id !== id);
        this.saveToStorage();
    }

    addSupplier(supplier) {
        supplier.id = Math.max(...this.suppliers.map(s => s.id || 0), 0) + 1;
        this.suppliers.push(supplier);
        this.saveToStorage();
        return supplier;
    }

    addTransaction(transaction) {
        transaction.id = Math.max(...this.transactions.map(t => t.id || 0), 0) + 1;
        transaction.date = new Date().toISOString();
        this.transactions.push(transaction);

        transaction.items.forEach(item => {
            const invItem = this.inventory.find(i => i.id === item.id);
            if (invItem) {
                invItem.quantity -= item.quantity;
            }
        });

        this.saveToStorage();
        return transaction;
    }

    generateAlerts() {
        this.alerts = [];

        this.inventory.forEach(item => {
            const status = getInventoryStatus(item, this.settings);

            if (status.isOutOfStock) {
                this.alerts.push({
                    id: Math.random().toString(36).substr(2, 9),
                    type: 'out-of-stock',
                    severity: 'critical',
                    title: 'Out of Stock Alert',
                    message: `${item.name} (${item.sku}) is out of stock and cannot be sold.`,
                    itemId: item.id,
                    timestamp: new Date().toISOString()
                });
            } else if (status.isLowStock) {
                this.alerts.push({
                    id: Math.random().toString(36).substr(2, 9),
                    type: 'low-stock',
                    severity: 'warning',
                    title: 'Low Stock Alert',
                    message: `${item.name} (${item.sku}) is running low. Current quantity: ${item.quantity}`,
                    itemId: item.id,
                    timestamp: new Date().toISOString()
                });
            }

            if (status.isExpired) {
                this.alerts.push({
                    id: Math.random().toString(36).substr(2, 9),
                    type: 'expiry',
                    severity: 'critical',
                    title: 'Expired Product',
                    message: `${item.name} has expired (${item.expiryDate})`,
                    itemId: item.id,
                    timestamp: new Date().toISOString()
                });
            } else if (status.isExpiringSoon) {
                this.alerts.push({
                    id: Math.random().toString(36).substr(2, 9),
                    type: 'expiry',
                    severity: 'alert',
                    title: 'Expiry Warning',
                    message: `${item.name} will expire in ${status.daysToExpiry} day${status.daysToExpiry === 1 ? '' : 's'} on ${item.expiryDate}`,
                    itemId: item.id,
                    timestamp: new Date().toISOString()
                });
            }
        });

        return this.alerts;
    }
}

function parseInventoryDate(dateStr) {
    if (!dateStr) return null;
    const parsed = new Date(`${dateStr}T00:00:00`);
    return Number.isNaN(parsed.getTime()) ? null : parsed;
}

function safeParseJSON(value, fallback) {
    if (typeof value !== 'string') {
        return fallback;
    }

    try {
        return JSON.parse(value);
    } catch (error) {
        return fallback;
    }
}

function getInventoryStatus(item, settings = appState?.settings || {}) {
    const quantity = Number(item?.quantity || 0);
    const lowStockThreshold = Number(settings.lowStockThreshold ?? 10);
    const expiryWarningDays = Number(settings.expiryWarningDays ?? 30);
    const expiryDate = parseInventoryDate(item?.expiryDate);
    const today = new Date();
    const todayStart = new Date(today.getFullYear(), today.getMonth(), today.getDate());
    const isExpired = !!expiryDate && expiryDate < todayStart;
    const daysToExpiry = expiryDate
        ? Math.ceil((expiryDate.getTime() - todayStart.getTime()) / (1000 * 60 * 60 * 24))
        : null;
    const isExpiringSoon = !!expiryDate && !isExpired && daysToExpiry !== null && daysToExpiry <= expiryWarningDays;
    const isOutOfStock = quantity <= 0;
    const isLowStock = quantity > 0 && quantity <= lowStockThreshold;
    const isAvailable = quantity > 0 && !isExpired;

    let statusLabel = 'Available';
    let statusClass = 'status-active';

    if (isExpired) {
        statusLabel = 'Expired';
        statusClass = 'status-alert';
    } else if (isOutOfStock) {
        statusLabel = 'Out of Stock';
        statusClass = 'status-alert';
    } else if (isExpiringSoon) {
        statusLabel = `Expiring in ${daysToExpiry}d`;
        statusClass = 'status-warning';
    } else if (isLowStock) {
        statusLabel = 'Low Stock';
        statusClass = 'status-warning';
    }

    return {
        quantity,
        lowStockThreshold,
        expiryWarningDays,
        expiryDate,
        daysToExpiry,
        isExpired,
        isExpiringSoon,
        isOutOfStock,
        isLowStock,
        isAvailable,
        isSellable: isAvailable && !isOutOfStock,
        statusLabel,
        statusClass
    };
}

function isExpiredItem(item) {
    return getInventoryStatus(item).isExpired;
}

function isSellableItem(item) {
    const status = getInventoryStatus(item);
    return status.isAvailable && !status.isOutOfStock;
}

// Initialize App State
let appState = new AppState();

// Authentication
class AuthManager {
    // Admin credentials (change these in production)
    static ADMIN_CREDENTIALS = {
        username: 'admin',
        password: '123456',
        role: 'Administrator'
    };

    static authenticate(username, password) {
        // Validate input
        if (!username || !password) {
            return null;
        }

        // Sanitize inputs
        username = String(username).trim();
        password = String(password);

        // Verify admin credentials
        if (username === this.ADMIN_CREDENTIALS.username && 
            password === this.ADMIN_CREDENTIALS.password) {
            
            const user = {
                id: 1,
                username: username,
                name: 'Admin User',
                role: this.ADMIN_CREDENTIALS.role,
                email: 'admin@inventrackpos.com',
                loginTime: new Date().toISOString()
            };
            
            this.setCurrentUser(user);
            this.safeStorageSet('lastLoginTime', new Date().toISOString());
            
            return user;
        }
        
        // Log failed attempts (optional: track suspicious activity)
        this.logFailedAttempt(username);
        
        return null;
    }

    static logFailedAttempt(username) {
        const attempts = safeParseJSON(this.safeStorageGet('failedLoginAttempts') || '[]', []);
        attempts.push({
            username: username,
            timestamp: new Date().toISOString()
        });
        
        // Keep only last 10 attempts
        if (attempts.length > 10) {
            attempts.shift();
        }
        
        this.safeStorageSet('failedLoginAttempts', JSON.stringify(attempts));
    }

    static logout() {
        const user = this.getCurrentUser();
        if (user) {
            this.safeStorageSet('lastLogoutTime', new Date().toISOString());
        }
        this.clearCurrentUser();
    }

    static getCurrentUser() {
        const storedUser = this.safeStorageGet('currentUser') || safeSessionGet('currentUser');
        const user = safeParseJSON(storedUser, null);
        if (!user) {
            this.clearCurrentUser();
        }
        return user;
    }

    static isAuthenticated() {
        const user = this.getCurrentUser();
        if (!user) return false;
        
        // Validate user is admin
        return user.role === 'Administrator';
    }

    static isAdmin() {
        const user = this.getCurrentUser();
        return user && user.role === 'Administrator';
    }

    static getFailedLoginAttempts() {
        return safeParseJSON(this.safeStorageGet('failedLoginAttempts') || '[]', []);
    }

    static clearFailedAttempts() {
        this.safeStorageRemove('failedLoginAttempts');
    }

    static setCurrentUser(user) {
        const serializedUser = JSON.stringify(user);
        this.safeStorageSet('currentUser', serializedUser);
        safeSessionSet('currentUser', serializedUser);
    }

    static clearCurrentUser() {
        this.safeStorageRemove('currentUser');
        safeSessionRemove('currentUser');
    }

    static safeStorageGet(key) {
        return safeStorageGet(key);
    }

    static safeStorageSet(key, value) {
        safeStorageSet(key, value);
    }

    static safeStorageRemove(key) {
        safeStorageRemove(key);
    }
}

// UI Manager
class UIManager {
    static showModal(modalId) {
        const modal = document.getElementById(modalId);
        const overlay = document.getElementById('modalOverlay');
        if (modal) {
            modal.classList.add('active');
            overlay.classList.add('active');
        }
    }

    static closeModal(modalId) {
        const modal = document.getElementById(modalId);
        const overlay = document.getElementById('modalOverlay');
        if (modal) {
            modal.classList.remove('active');
            overlay.classList.remove('active');
        }
    }

    static showNotification(message, type = 'success') {
        const notification = document.createElement('div');
        notification.className = `notification notification-${type}`;
        notification.innerHTML = `
            <div class="notification-content">
                <p>${message}</p>
                <button class="notification-close">&times;</button>
            </div>
        `;
        
        document.body.appendChild(notification);
        
        notification.querySelector('.notification-close').addEventListener('click', () => {
            notification.remove();
        });

        setTimeout(() => notification.remove(), 5000);
    }

    static showConfirm(message, callback) {
        const result = confirm(message);
        if (result && callback) callback();
    }
}

// Initialize App
document.addEventListener('DOMContentLoaded', () => {
    initializeTheme();

    // Check authentication
    const isDashboardPage = !!document.querySelector('.sidebar-nav') && !!document.querySelector('.page-content');

    if (isDashboardPage) {
        if (!AuthManager.isAuthenticated() && !window.location.pathname.includes('index.html')) {
            window.location.replace(resolveIndexUrl());
            return;
        }

        // Setup event listeners
        setupEventListeners();
        setupNavigation();
    }
});

function initializeTheme() {
    const savedTheme = safeStorageGet('uiTheme') || 'dark';
    applyTheme(savedTheme);

    const themeButtons = document.querySelectorAll('#themeToggle');
    themeButtons.forEach(button => {
        button.addEventListener('click', toggleTheme);
    });
}

function applyTheme(theme) {
    const normalizedTheme = theme === 'light' ? 'light' : 'dark';
    document.body.classList.toggle('theme-light', normalizedTheme === 'light');
    document.body.classList.toggle('theme-dark', normalizedTheme === 'dark');
    safeStorageSet('uiTheme', normalizedTheme);

    updateThemeButtons(normalizedTheme);
}

function toggleTheme() {
    const isLight = document.body.classList.contains('theme-light');
    applyTheme(isLight ? 'dark' : 'light');
}

function updateThemeButtons(theme) {
    const buttons = document.querySelectorAll('#themeToggle');
    buttons.forEach(button => {
        const label = button.querySelector('span');
        if (label) {
            label.textContent = theme === 'light' ? 'Dark Mode' : 'Light Mode';
        }
    });
}

function setupEventListeners() {
    // Logout button
    const logoutBtn = document.getElementById('logoutBtn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', () => {
            if (confirm('Are you sure you want to logout?')) {
                AuthManager.logout();
                window.location.replace(resolveIndexUrl());
            }
        });
    }

    // Modal close buttons
    document.querySelectorAll('.modal-close').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const modal = e.target.closest('.modal');
            UIManager.closeModal(modal.id);
        });
    });

    // Modal cancel buttons
    document.querySelectorAll('.modal-cancel').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const modal = e.target.closest('.modal');
            UIManager.closeModal(modal.id);
        });
    });

    // Close modal on overlay click
    const overlay = document.getElementById('modalOverlay');
    if (overlay) {
        overlay.addEventListener('click', () => {
            document.querySelectorAll('.modal.active').forEach(modal => {
                UIManager.closeModal(modal.id);
            });
        });
    }


    // Toggle sidebar on mobile
    const toggleBtn = document.getElementById('toggleSidebar');
    if (toggleBtn) {
        toggleBtn.addEventListener('click', () => {
            const sidebar = document.querySelector('.sidebar');
            sidebar.classList.toggle('collapsed');
        });
    }
}

function resolveIndexUrl() {
    return new URL('index.html', window.location.href).href;
}

function setupNavigation() {
    const sidebarNav = document.querySelector('.sidebar-nav');

    const routeFromHash = () => {
        const hash = window.location.hash.replace('#', '') || 'dashboard';
        showPage(hash, { updateHash: false });
    };

    if (sidebarNav) {
        sidebarNav.addEventListener('click', (e) => {
            const navItem = e.target.closest('.nav-item');
            if (!navItem) return;

            e.preventDefault();
            const pageKey = navItem.getAttribute('data-page') || 'dashboard';
            showPage(pageKey);
        });
    }

    window.addEventListener('hashchange', routeFromHash);
    routeFromHash();
}

function showPage(pageKey, options = { updateHash: true }) {
    const navItems = document.querySelectorAll('.nav-item');
    const pages = document.querySelectorAll('.page');
    const pageId = `${pageKey}-page`;
    const page = document.getElementById(pageId);
    const activeNavItem = document.querySelector(`.nav-item[data-page="${pageKey}"]`);

    pages.forEach(p => p.classList.remove('active'));
    navItems.forEach(item => item.classList.remove('active'));

    if (page) {
        page.classList.add('active');
    }

    if (activeNavItem) {
        activeNavItem.classList.add('active');
    }

    const pageTitle = document.querySelector('.page-title');
    if (pageTitle && activeNavItem) {
        pageTitle.textContent = activeNavItem.querySelector('span')?.textContent?.trim() || 'Dashboard';
    }

    if (options.updateHash) {
        window.location.hash = pageKey;
    }

    const sidebar = document.querySelector('.sidebar');
    if (window.innerWidth < 768 && sidebar) {
        sidebar.classList.add('collapsed');
    }

    if (typeof page === 'undefined' || !page) {
        return;
    }

    if (pageKey === 'dashboard' && typeof initializeDashboard === 'function') {
        initializeDashboard();
    } else if (pageKey === 'inventory' && typeof initializeInventory === 'function') {
        initializeInventory();
    } else if (pageKey === 'pos' && typeof initializePOS === 'function') {
        initializePOS();
    } else if (pageKey === 'suppliers' && typeof initializeSuppliers === 'function') {
        initializeSuppliers();
    } else if (pageKey === 'payments' && typeof initializePayments === 'function') {
        initializePayments();
    } else if (pageKey === 'reports' && typeof initializeReports === 'function') {
        initializeReports();
    } else if (pageKey === 'alerts' && typeof initializeAlerts === 'function') {
        initializeAlerts();
    }
}

// Notification Styles (injected into page)
document.addEventListener('DOMContentLoaded', () => {
    if (!document.getElementById('notificationStyles')) {
        const style = document.createElement('style');
        style.id = 'notificationStyles';
        style.textContent = `
            .notification {
                position: fixed;
                top: 20px;
                right: 20px;
                background-color: var(--bg-secondary);
                border: 1px solid var(--border-color);
                border-radius: var(--radius-lg);
                padding: var(--spacing-lg);
                z-index: 10000;
                animation: slideIn 0.3s ease;
                min-width: 300px;
            }

            .notification-content {
                display: flex;
                justify-content: space-between;
                align-items: center;
            }

            .notification-content p {
                margin: 0;
                font-weight: 500;
            }

            .notification-success {
                border-left: 4px solid var(--success-color);
            }

            .notification-error {
                border-left: 4px solid var(--danger-color);
            }

            .notification-warning {
                border-left: 4px solid var(--warning-color);
            }

            .notification-info {
                border-left: 4px solid var(--primary-color);
            }

            .notification-close {
                background: none;
                border: none;
                color: var(--text-tertiary);
                cursor: pointer;
                font-size: 1.5rem;
                padding: 0;
                margin-left: var(--spacing-md);
            }

            .notification-close:hover {
                color: var(--text-primary);
            }

            @media (max-width: 768px) {
                .notification {
                    left: 10px;
                    right: 10px;
                    min-width: auto;
                }
            }
        `;
        document.head.appendChild(style);
    }
});

// Export functions
window.appState = appState;
window.AuthManager = AuthManager;
window.UIManager = UIManager;
