/* POS TERMINAL FUNCTIONALITY */

let posInitialized = false;
let currentCart = [];

function initializePOS() {
    if (posInitialized) {
        renderPOSProducts();
        return;
    }

    // Product grid
    renderPOSProducts();

    // Cart events
    const productGrid = document.getElementById('posProductGrid');
    if (productGrid) {
        productGrid.addEventListener('click', handlePosGridClick);
    }

    document.getElementById('discountAmount').addEventListener('change', updateCartSummary);
    document.getElementById('clearCartBtn').addEventListener('click', clearCart);
    document.getElementById('checkoutBtn').addEventListener('click', checkout);

    posInitialized = true;
}

function renderPOSProducts() {
    const grid = document.getElementById('posProductGrid');
    if (!grid) return;

    const items = [...appState.inventory].sort((left, right) => {
        const leftAvailable = isSellableItem(left) ? 1 : 0;
        const rightAvailable = isSellableItem(right) ? 1 : 0;
        return rightAvailable - leftAvailable || left.name.localeCompare(right.name);
    });

    if (items.length === 0) {
        grid.innerHTML = '<p style="grid-column: 1/-1; padding: 2rem; text-align: center; color: var(--text-tertiary);">No products in inventory</p>';
        return;
    }

    grid.innerHTML = items.map(item => {
        const status = getInventoryStatus(item);
        const isUnavailable = !status.isSellable;
        const statusLabel = status.isExpired ? 'Expired' : status.isOutOfStock ? 'Not Available' : 'Available';

        return `
            <div class="product-card ${isUnavailable ? 'unavailable' : 'available'}">
                <div class="product-header">
                    <h4>${item.name}</h4>
                    <span class="product-sku">${item.sku}</span>
                </div>
                <div class="product-details">
                    <div class="product-status-row">
                        <span class="availability-badge ${isUnavailable ? 'unavailable' : 'available'}">${statusLabel}</span>
                    </div>
                    <p class="product-category">${item.category}</p>
                    ${status.isLowStock ? '<p class="text-warning">⚠ Low Stock</p>' : ''}
                    ${status.isExpiringSoon ? `<p class="text-warning">⏳ Expiring in ${status.daysToExpiry}d</p>` : ''}
                    ${status.isExpired ? '<p class="text-danger">✕ Expired</p>' : ''}
                </div>
                <div class="product-footer">
                    <div class="product-price">₱${item.unitPrice.toFixed(2)}</div>
                    <div class="product-stock">${item.quantity} in stock</div>
                </div>
                <button type="button" class="btn-add-cart" data-action="add-to-cart" data-item-id="${item.id}" ${isUnavailable ? 'disabled aria-disabled="true"' : ''}>
                    ${isUnavailable ? 'Not Available' : '+ Add'}
                </button>
            </div>
        `;
    }).join('');

    // Add CSS for product cards if not already added
    if (!document.getElementById('posProductStyles')) {
        const style = document.createElement('style');
        style.id = 'posProductStyles';
        style.textContent = `
            .product-grid {
                display: grid;
                grid-template-columns: repeat(auto-fill, minmax(160px, 1fr));
                gap: 0.75rem;
            }

            .product-card {
                background: linear-gradient(135deg, var(--bg-card), rgba(37, 99, 235, 0.05));
                border: 1px solid rgba(37, 99, 235, 0.15);
                border-radius: var(--radius-xl);
                padding: 0.9rem;
                transition: all 0.25s ease;
                display: flex;
                flex-direction: column;
                min-height: 210px;
            }

            .product-card.available:hover {
                border-color: var(--primary-color);
                box-shadow: 0 10px 24px rgba(37, 99, 235, 0.15);
                transform: translateY(-3px);
            }

            .product-card.unavailable {
                opacity: 0.6;
                cursor: not-allowed;
                filter: grayscale(0.15);
                transform: none;
            }

            .product-header {
                margin-bottom: 0.75rem;
            }

            .product-header h4 {
                font-size: 0.98rem;
                margin-bottom: 0.25rem;
                line-height: 1.3;
            }

            .product-sku {
                font-size: 0.72rem;
                color: var(--text-tertiary);
            }

            .product-details {
                flex: 1;
                margin-bottom: 0.75rem;
                font-size: 0.84rem;
            }

            .product-category {
                color: var(--primary-light);
                margin: 0 0 0.4rem 0;
                font-weight: 600;
            }

            .product-status-row {
                display: flex;
                margin-bottom: 0.5rem;
            }

            .availability-badge {
                display: inline-flex;
                align-items: center;
                padding: 0.3rem 0.6rem;
                border-radius: 999px;
                font-size: 0.7rem;
                font-weight: 700;
                letter-spacing: 0.4px;
                text-transform: uppercase;
            }

            .availability-badge.available {
                background: rgba(16, 185, 129, 0.15);
                color: var(--success-color);
            }

            .availability-badge.unavailable {
                background: rgba(220, 38, 38, 0.15);
                color: var(--danger-color);
            }

            .text-warning { color: var(--warning-color); }
            .text-danger { color: var(--danger-color); }

            .product-footer {
                margin-bottom: 0.85rem;
            }

            .product-price {
                font-size: 1.15rem;
                font-weight: 700;
                color: var(--success-color);
                margin-bottom: 0.25rem;
            }

            .product-stock {
                font-size: 0.75rem;
                color: var(--text-tertiary);
            }

            .btn-add-cart {
                width: 100%;
                padding: 0.7rem;
                background-color: var(--primary-color);
                color: white;
                border: none;
                border-radius: var(--radius-lg);
                font-weight: 700;
                cursor: pointer;
                transition: all 0.2s ease;
                position: relative;
                z-index: 2;
                pointer-events: auto;
            }

            .btn-add-cart:hover:not(:disabled) {
                background-color: var(--primary-dark);
                transform: translateY(-1px);
            }

            .btn-add-cart:disabled {
                background-color: var(--bg-tertiary);
                color: var(--text-tertiary);
                cursor: not-allowed;
            }

            .pos-container {
                display: grid;
                grid-template-columns: minmax(0, 2fr) minmax(320px, 360px);
                gap: 1.25rem;
                align-items: start;
                height: calc(100vh - 210px);
                min-height: 0;
            }

            .pos-header-bar {
                display: flex;
                justify-content: space-between;
                align-items: center;
                gap: 1rem;
                margin-bottom: 1rem;
                padding: 1rem 1.15rem;
                background: linear-gradient(135deg, var(--bg-secondary), rgba(37, 99, 235, 0.05));
                border: 1px solid rgba(37, 99, 235, 0.12);
                border-radius: var(--radius-xl);
                box-shadow: var(--shadow-md);
            }

            .pos-header-bar h2 {
                margin: 0 0 0.25rem 0;
                font-size: 1.4rem;
            }

            .pos-header-bar p {
                margin: 0;
                color: var(--text-tertiary);
                font-size: 0.9rem;
            }

            .pos-header-actions {
                display: flex;
                align-items: center;
                gap: 0.75rem;
                flex-shrink: 0;
            }

            .pos-main {
                display: flex;
                flex-direction: column;
                gap: 1.25rem;
                min-width: 0;
                min-height: 0;
            }

            .pos-sidebar {
                display: flex;
                flex-direction: column;
                gap: 1.25rem;
                position: sticky;
                top: 0;
                align-self: start;
                max-height: 100%;
                overflow: hidden;
                min-height: 0;
            }

            .pos-products {
                background-color: var(--bg-secondary);
                border: 1px solid rgba(37, 99, 235, 0.12);
                border-radius: var(--radius-xl);
                padding: 1.25rem;
                box-shadow: var(--shadow-md);
                height: 100%;
                overflow: hidden;
                display: flex;
                flex-direction: column;
            }

            .pos-products h3 {
                margin-bottom: 1rem;
            }

            .pos-cart {
                background: linear-gradient(135deg, var(--bg-secondary), rgba(37, 99, 235, 0.04));
                border: 1px solid rgba(37, 99, 235, 0.12);
                border-radius: var(--radius-xl);
                padding: 1.25rem;
                height: fit-content;
                box-shadow: var(--shadow-md);
                display: flex;
                flex-direction: column;
                min-height: 0;
                max-height: calc(100vh - 250px);
            }

            .pos-cart h3 {
                margin-bottom: 1rem;
            }

            .cart-items {
                min-height: 120px;
                max-height: 240px;
                overflow-y: auto;
                margin-bottom: 1.25rem;
                border-bottom: 1px solid var(--border-color);
                padding-bottom: 1rem;
            }

            .cart-item {
                display: grid;
                grid-template-columns: 1fr auto auto auto;
                gap: 0.6rem;
                padding: 0.85rem 0;
                border-bottom: 1px solid var(--border-color);
                align-items: center;
            }

            .cart-item:last-child {
                border-bottom: none;
            }

            .cart-item-name {
                font-weight: 600;
                font-size: 0.9rem;
            }

            .cart-item-price {
                font-size: 0.8rem;
                color: var(--text-tertiary);
            }

            .cart-item-qty {
                display: flex;
                align-items: center;
                gap: 0.25rem;
            }

            .cart-item-qty button {
                width: 24px;
                height: 24px;
                padding: 0;
                border: none;
                background-color: var(--bg-tertiary);
                color: var(--text-primary);
                cursor: pointer;
                border-radius: 6px;
                font-size: 0.75rem;
                position: relative;
                z-index: 2;
                pointer-events: auto;
            }

            .cart-item-qty button:hover {
                background-color: var(--border-light);
            }

            .cart-item-total {
                font-weight: 700;
                text-align: right;
            }

            .cart-item-remove {
                width: 24px;
                height: 24px;
                padding: 0;
                border: none;
                background: none;
                color: var(--danger-color);
                cursor: pointer;
                font-size: 1rem;
                position: relative;
                z-index: 2;
                pointer-events: auto;
            }

            .cart-item-remove:hover {
                opacity: 0.7;
            }

            .cart-summary {
                display: flex;
                flex-direction: column;
                gap: 0.75rem;
                margin-bottom: 1.25rem;
            }

            .summary-row {
                display: flex;
                justify-content: space-between;
                font-size: 0.9rem;
            }

            .summary-row.total {
                border-top: 2px solid var(--border-color);
                padding-top: 0.75rem;
                font-size: 1.25rem;
                font-weight: 700;
                color: var(--success-color);
            }

            .summary-input {
                width: 100px !important;
                padding: 0.25rem 0.5rem !important;
                text-align: right;
            }

            .cart-actions {
                display: grid;
                grid-template-columns: 1fr 1fr;
                gap: 0.75rem;
            }

            .cart-actions button {
                padding: 0.75rem;
                font-weight: 600;
            }

            .pos-receipt {
                background-color: #ffffff;
                color: #000;
                border: 1px solid #d1d5db;
                border-radius: 14px;
                padding: 1.25rem;
                font-family: 'Courier New', monospace;
                font-size: 0.85rem;
                width: 100%;
                box-shadow: 0 12px 30px rgba(15, 23, 42, 0.1);
                max-height: 220px;
                overflow: auto;
            }

            .receipt-header {
                text-align: center;
                border-bottom: 2px solid #000;
                margin-bottom: 1rem;
                padding-bottom: 1rem;
            }

            .receipt-header h4 {
                margin: 0;
                font-size: 1.25rem;
            }

            .receipt-header p {
                margin: 0.5rem 0 0 0;
            }

            @media (max-width: 1200px) {
                .pos-container {
                    grid-template-columns: 1fr;
                    height: auto;
                }

                .pos-sidebar {
                    position: static;
                    max-height: none;
                }

                .pos-cart {
                    max-height: none;
                }
            }

            @media (max-width: 768px) {
                .pos-header-bar {
                    flex-direction: column;
                    align-items: flex-start;
                }

                .pos-container {
                    gap: 1rem;
                }

                .pos-products,
                .pos-cart {
                    padding: 1rem;
                }

                .product-grid {
                    grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
                }

                .cart-item {
                    grid-template-columns: 1fr auto;
                }

                .cart-item-total,
                .cart-item-remove {
                    grid-column: span 2;
                }
            }
        `;
        document.head.appendChild(style);
    }
}

function isExpiredItem(item) {
    return !!(item.expiryDate && new Date(item.expiryDate) <= new Date());
}

function handlePosGridClick(event) {
    const button = event.target.closest('button[data-action="add-to-cart"]');
    if (!button || button.disabled) return;

    const itemId = parseInt(button.dataset.itemId, 10);
    if (!Number.isNaN(itemId)) {
        addToCart(itemId);
    }
}

function isSellableItem(item) {
    return !!item && item.quantity > 0 && !isExpiredItem(item);
}

function addToCart(itemId) {
    const item = appState.inventory.find(i => i.id === itemId);
    if (!isSellableItem(item)) return;

    const existingCartItem = currentCart.find(ci => ci.id === itemId);

    if (existingCartItem) {
        if (existingCartItem.quantity < item.quantity) {
            existingCartItem.quantity++;
        }
    } else {
        currentCart.push({
            id: itemId,
            name: item.name,
            unitPrice: item.unitPrice,
            quantity: 1
        });
    }

    updateCartDisplay();
    updateCartSummary();
}

function removeFromCart(itemId) {
    currentCart = currentCart.filter(item => item.id !== itemId);
    updateCartDisplay();
    updateCartSummary();
}

function updateQuantity(itemId, change) {
    const cartItem = currentCart.find(ci => ci.id === itemId);
    const inventoryItem = appState.inventory.find(i => i.id === itemId);

    if (cartItem && inventoryItem && isSellableItem(inventoryItem)) {
        cartItem.quantity += change;
        
        if (cartItem.quantity <= 0) {
            removeFromCart(itemId);
        } else if (cartItem.quantity > inventoryItem.quantity) {
            cartItem.quantity = inventoryItem.quantity;
        }

        updateCartDisplay();
        updateCartSummary();
    }
}

function updateCartDisplay() {
    const container = document.getElementById('cartItems');
    if (!container) return;

    if (currentCart.length === 0) {
        container.innerHTML = '<p style="padding: 1rem; color: var(--text-tertiary); text-align: center;">Cart is empty</p>';
        return;
    }

    container.innerHTML = currentCart.map(item => {
        const total = item.unitPrice * item.quantity;
        return `
            <div class="cart-item">
                <div>
                    <div class="cart-item-name">${item.name}</div>
                    <div class="cart-item-price">₱${item.unitPrice.toFixed(2)} each</div>
                </div>
                <div class="cart-item-qty">
                    <button onclick="updateQuantity(${item.id}, -1)">-</button>
                    <span style="width: 24px; text-align: center;">${item.quantity}</span>
                    <button onclick="updateQuantity(${item.id}, 1)">+</button>
                </div>
                <div class="cart-item-total">₱${total.toFixed(2)}</div>
                <button class="cart-item-remove" onclick="removeFromCart(${item.id})">&times;</button>
            </div>
        `;
    }).join('');
}

function updateCartSummary() {
    const subtotal = currentCart.reduce((sum, item) => sum + (item.unitPrice * item.quantity), 0);
    const discount = parseFloat(document.getElementById('discountAmount').value) || 0;
    const taxRate = appState.settings.taxRate || 12;
    const taxableAmount = subtotal - discount;
    const tax = taxableAmount * (taxRate / 100);
    const total = taxableAmount + tax;

    document.getElementById('subtotal').textContent = formatCurrency(subtotal);
    document.getElementById('taxAmount').textContent = formatCurrency(tax);
    document.getElementById('totalAmount').textContent = formatCurrency(total);
}

function clearCart() {
    if (confirm('Clear all items from cart?')) {
        currentCart = [];
        updateCartDisplay();
        updateCartSummary();
        UIManager.showNotification('Cart cleared', 'info');
    }
}

function checkout() {
    if (currentCart.length === 0) {
        UIManager.showNotification('Cart is empty', 'warning');
        return;
    }

    const subtotal = currentCart.reduce((sum, item) => sum + (item.unitPrice * item.quantity), 0);
    const discount = parseFloat(document.getElementById('discountAmount').value) || 0;
    const taxRate = appState.settings.taxRate || 12;
    const taxableAmount = subtotal - discount;
    const tax = taxableAmount * (taxRate / 100);
    const total = taxableAmount + tax;

    // Create transaction
    const transaction = {
        items: currentCart,
        subtotal: subtotal,
        discount: discount,
        tax: tax,
        total: total,
        paymentMethod: 'Cash'
    };

    appState.addTransaction(transaction);

    // Show receipt
    showReceipt(transaction);

    // Clear cart
    currentCart = [];
    updateCartDisplay();
    updateCartSummary();
    renderPOSProducts();

    UIManager.showNotification('Transaction completed successfully', 'success');
}

function showReceipt(transaction) {
    const receipt = document.getElementById('receipt');
    const receiptContent = document.getElementById('receiptContent');

    const receiptHTML = `
        <div class="receipt-items">
            ${transaction.items.map(item => `
                <div style="display: flex; justify-content: space-between; margin: 0.5rem 0;">
                    <span>${item.name}</span>
                    <span>${item.quantity}x ₱${item.unitPrice.toFixed(2)}</span>
                </div>
            `).join('')}
        </div>
        <div style="border-top: 2px solid #000; margin: 1rem 0; padding-top: 1rem;">
            <div style="display: flex; justify-content: space-between; margin: 0.25rem 0;">
                <span>Subtotal:</span>
                <span>₱${transaction.subtotal.toFixed(2)}</span>
            </div>
            ${transaction.discount > 0 ? `
                <div style="display: flex; justify-content: space-between; margin: 0.25rem 0;">
                    <span>Discount:</span>
                    <span>-₱${transaction.discount.toFixed(2)}</span>
                </div>
            ` : ''}
            <div style="display: flex; justify-content: space-between; margin: 0.25rem 0;">
                <span>Tax (${appState.settings.taxRate}%):</span>
                <span>₱${transaction.tax.toFixed(2)}</span>
            </div>
            <div style="display: flex; justify-content: space-between; font-weight: bold; font-size: 1.1rem; margin-top: 0.5rem;">
                <span>TOTAL:</span>
                <span>₱${transaction.total.toFixed(2)}</span>
            </div>
        </div>
        <div style="text-align: center; margin-top: 1rem; font-size: 0.8rem; border-top: 1px solid #ccc; padding-top: 1rem;">
            <p>Thank you for your purchase!</p>
            <p style="margin: 0;">${new Date().toLocaleString()}</p>
        </div>
    `;

    receiptContent.innerHTML = receiptHTML;
    receipt.style.display = 'block';

    // Auto-hide receipt after 5 seconds
    setTimeout(() => {
        receipt.style.display = 'none';
    }, 8000);
}

// Export functions
window.initializePOS = initializePOS;
window.addToCart = addToCart;
window.removeFromCart = removeFromCart;
window.updateQuantity = updateQuantity;
window.clearCart = clearCart;
