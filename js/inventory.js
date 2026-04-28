/* INVENTORY PAGE FUNCTIONALITY */

let inventoryInitialized = false;

function initializeInventory() {
    if (inventoryInitialized) {
        renderInventoryTable();
        return;
    }

    // Add item button
    const addItemBtn = document.getElementById('addItemBtn');
    if (addItemBtn) {
        addItemBtn.addEventListener('click', openItemModal);
    }

    // Item form submission
    const itemForm = document.getElementById('itemForm');
    if (itemForm) {
        itemForm.addEventListener('submit', handleItemSubmit);
    }

    // Search and filters
    document.getElementById('searchItems').addEventListener('input', filterInventory);
    document.getElementById('categoryFilter').addEventListener('change', filterInventory);
    document.getElementById('supplierFilter').addEventListener('change', filterInventory);
    document.getElementById('stockFilter').addEventListener('change', filterInventory);

    // Populate supplier dropdowns
    populateSupplierSelects();

    // Initial render
    renderInventoryTable();
    inventoryInitialized = true;
}

function openItemModal(itemId = null) {
    const modal = document.getElementById('itemModal');
    const title = document.getElementById('itemModalTitle');
    const form = document.getElementById('itemForm');

    if (itemId) {
        // Edit mode
        const item = appState.inventory.find(i => i.id === itemId);
        if (item) {
            title.textContent = 'Edit Item';
            form.elements.name.value = item.name;
            form.elements.sku.value = item.sku;
            form.elements.category.value = item.category;
            form.elements.supplierId.value = item.supplierId || '';
            form.elements.unitPrice.value = item.unitPrice;
            form.elements.quantity.value = item.quantity;
            form.elements.lotNumber.value = item.lotNumber || '';
            form.elements.expiryDate.value = item.expiryDate || '';
            form.elements.description.value = item.description || '';
            form.dataset.itemId = itemId;
        }
    } else {
        // Add mode
        title.textContent = 'Add New Item';
        form.reset();
        form.dataset.itemId = '';
    }

    UIManager.showModal('itemModal');
}

function handleItemSubmit(e) {
    e.preventDefault();
    const formData = new FormData(this);
    const itemId = this.dataset.itemId;

    const item = {
        name: formData.get('name'),
        sku: formData.get('sku'),
        category: formData.get('category'),
        supplierId: parseInt(formData.get('supplierId')) || null,
        unitPrice: parseFloat(formData.get('unitPrice')),
        quantity: parseInt(formData.get('quantity')),
        lotNumber: formData.get('lotNumber'),
        expiryDate: formData.get('expiryDate'),
        description: formData.get('description')
    };

    if (itemId) {
        appState.updateItem(parseInt(itemId), item);
        UIManager.showNotification('Item updated successfully', 'success');
    } else {
        appState.addItem(item);
        UIManager.showNotification('Item added successfully', 'success');
    }

    UIManager.closeModal('itemModal');
    renderInventoryTable();
}

function renderInventoryTable() {
    const container = document.getElementById('inventoryTable');
    if (!container) return;

    let items = [...appState.inventory];

    // Apply filters
    const searchTerm = document.getElementById('searchItems')?.value.toLowerCase() || '';
    const categoryFilter = document.getElementById('categoryFilter')?.value || '';
    const supplierFilter = document.getElementById('supplierFilter')?.value || '';
    const stockFilter = document.getElementById('stockFilter')?.value || '';

    items = items.filter(item => {
        const matchSearch = !searchTerm || 
            item.name.toLowerCase().includes(searchTerm) ||
            item.sku.toLowerCase().includes(searchTerm);
        
        const matchCategory = !categoryFilter || item.category === categoryFilter;
        const matchSupplier = !supplierFilter || item.supplierId === parseInt(supplierFilter);
        
        let matchStock = true;
        if (stockFilter === 'low') {
            const status = getInventoryStatus(item);
            matchStock = status.isLowStock || status.isOutOfStock;
        } else if (stockFilter === 'normal') {
            const status = getInventoryStatus(item);
            matchStock = status.isAvailable && !status.isLowStock && !status.isExpiringSoon;
        } else if (stockFilter === 'high') {
            matchStock = item.quantity > 100;
        }

        return matchSearch && matchCategory && matchSupplier && matchStock;
    });

    // Populate category and supplier filters
    const categories = [...new Set(appState.inventory.map(i => i.category))];
    const categorySelect = document.getElementById('categoryFilter');
    if (categorySelect && categorySelect.children.length === 1) {
        categories.forEach(cat => {
            const option = document.createElement('option');
            option.value = cat;
            option.textContent = cat;
            categorySelect.appendChild(option);
        });
    }

    populateSupplierSelects();

    if (items.length === 0) {
        container.innerHTML = '<p style="padding: 2rem; text-align: center; color: var(--text-tertiary);">No items found</p>';
        return;
    }

    const tableHTML = `
        <table>
            <thead>
                <tr>
                    <th>SKU</th>
                    <th>Item Name</th>
                    <th>Category</th>
                    <th>Quantity</th>
                    <th>Unit Price</th>
                    <th>Stock Value</th>
                    <th>Lot Number</th>
                    <th>Expiry Date</th>
                    <th>Status</th>
                    <th>Actions</th>
                </tr>
            </thead>
            <tbody>
                ${items.map(item => {
                    const status = getInventoryStatus(item);

                    return `
                        <tr>
                            <td><strong>${item.sku}</strong></td>
                            <td>${item.name}</td>
                            <td>${item.category}</td>
                            <td>${item.quantity} units</td>
                            <td>₱${item.unitPrice.toFixed(2)}</td>
                            <td>₱${(item.quantity * item.unitPrice).toFixed(2)}</td>
                            <td>${item.lotNumber || '-'}</td>
                            <td>${formatDate(item.expiryDate)}</td>
                            <td>
                                <span class="status-badge ${status.isAvailable ? 'status-active' : 'status-alert'}">${status.isAvailable ? 'Available' : 'Not Available'}</span>
                                <div style="margin-top: 0.35rem; font-size: 0.75rem; color: var(--text-tertiary);">
                                    ${status.isExpired ? 'Expired' : ''}
                                    ${status.isOutOfStock ? 'Out of stock' : ''}
                                    ${status.isExpiringSoon && !status.isExpired ? `Expiring in ${status.daysToExpiry}d` : ''}
                                    ${status.isLowStock ? 'Low stock' : ''}
                                </div>
                            </td>
                            <td>
                                <button class="btn-secondary" onclick="openItemModal(${item.id})" title="Edit">✎</button>
                                <button class="btn-danger" onclick="deleteInventoryItem(${item.id})" title="Delete">🗑</button>
                            </td>
                        </tr>
                    `;
                }).join('')}
            </tbody>
        </table>
    `;

    container.innerHTML = tableHTML;
}

function deleteInventoryItem(itemId) {
    if (confirm('Are you sure you want to delete this item?')) {
        appState.deleteItem(itemId);
        UIManager.showNotification('Item deleted successfully', 'success');
        renderInventoryTable();
    }
}

function filterInventory() {
    renderInventoryTable();
}

function populateSupplierSelects() {
    // For item form
    const supplierSelect = document.querySelector('#itemForm select[name="supplierId"]');
    if (supplierSelect && supplierSelect.children.length === 1) {
        appState.suppliers.forEach(supplier => {
            const option = document.createElement('option');
            option.value = supplier.id;
            option.textContent = supplier.name;
            supplierSelect.appendChild(option);
        });
    }

    // For filter
    const supplierFilter = document.getElementById('supplierFilter');
    if (supplierFilter && supplierFilter.children.length === 1) {
        appState.suppliers.forEach(supplier => {
            const option = document.createElement('option');
            option.value = supplier.id;
            option.textContent = supplier.name;
            supplierFilter.appendChild(option);
        });
    }
}

// Export functions
window.initializeInventory = initializeInventory;
window.openItemModal = openItemModal;
window.deleteInventoryItem = deleteInventoryItem;
