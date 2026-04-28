/* SUPPLIERS PAGE FUNCTIONALITY */

let suppliersInitialized = false;

function initializeSuppliers() {
    if (suppliersInitialized) {
        renderSuppliers();
        return;
    }

    const addSupplierBtn = document.getElementById('addSupplierBtn');
    if (addSupplierBtn) {
        addSupplierBtn.addEventListener('click', openSupplierModal);
    }

    const supplierForm = document.getElementById('supplierForm');
    if (supplierForm) {
        supplierForm.addEventListener('submit', handleSupplierSubmit);
    }

    renderSuppliers();
    suppliersInitialized = true;
}

function openSupplierModal(supplierId = null) {
    const modal = document.getElementById('supplierModal');
    const form = document.getElementById('supplierForm');

    if (supplierId) {
        const supplier = appState.suppliers.find(s => s.id === supplierId);
        if (supplier) {
            form.elements.name.value = supplier.name;
            form.elements.contactPerson.value = supplier.contactPerson || '';
            form.elements.email.value = supplier.email || '';
            form.elements.phone.value = supplier.phone || '';
            form.elements.address.value = supplier.address || '';
            form.dataset.supplierId = supplierId;
        }
    } else {
        form.reset();
        form.dataset.supplierId = '';
    }

    UIManager.showModal('supplierModal');
}

function handleSupplierSubmit(e) {
    e.preventDefault();
    const formData = new FormData(this);
    const supplierId = this.dataset.supplierId;

    const supplier = {
        name: formData.get('name'),
        contactPerson: formData.get('contactPerson'),
        email: formData.get('email'),
        phone: formData.get('phone'),
        address: formData.get('address')
    };

    if (supplierId) {
        // Update logic
        const existing = appState.suppliers.find(s => s.id === parseInt(supplierId));
        if (existing) {
            Object.assign(existing, supplier);
            appState.saveToStorage();
            UIManager.showNotification('Supplier updated successfully', 'success');
        }
    } else {
        appState.addSupplier(supplier);
        UIManager.showNotification('Supplier added successfully', 'success');
    }

    UIManager.closeModal('supplierModal');
    renderSuppliers();
}

function renderSuppliers() {
    const container = document.getElementById('suppliersList');
    if (!container) return;

    if (appState.suppliers.length === 0) {
        container.innerHTML = '<p style="padding: 2rem; text-align: center; color: var(--text-tertiary);">No suppliers yet</p>';
        return;
    }

    container.innerHTML = appState.suppliers.map(supplier => {
        const suppliedItemsCount = appState.inventory.filter(i => i.supplierId === supplier.id).length;

        return `
            <div class="supplier-card">
                <div class="supplier-header">
                    <h3>${supplier.name}</h3>
                    <div class="supplier-badge">${suppliedItemsCount} items</div>
                </div>
                <div class="supplier-info">
                    <p><strong>Contact:</strong> ${supplier.contactPerson || 'N/A'}</p>
                    <p><strong>Email:</strong> <a href="mailto:${supplier.email}">${supplier.email || 'N/A'}</a></p>
                    <p><strong>Phone:</strong> ${supplier.phone || 'N/A'}</p>
                    <p><strong>Address:</strong> ${supplier.address || 'N/A'}</p>
                </div>
                <div class="supplier-actions">
                    <button class="btn-secondary" onclick="openSupplierModal(${supplier.id})">Edit</button>
                    <button class="btn-danger" onclick="deleteSupplier(${supplier.id})">Delete</button>
                </div>
            </div>
        `;
    }).join('');

    // Add CSS if not already added
    if (!document.getElementById('suppliersStyles')) {
        const style = document.createElement('style');
        style.id = 'suppliersStyles';
        style.textContent = `
            .suppliers-header {
                display: flex;
                justify-content: space-between;
                align-items: center;
                margin-bottom: 2rem;
            }

            .suppliers-grid {
                display: grid;
                grid-template-columns: repeat(auto-fill, minmax(350px, 1fr));
                gap: 1.5rem;
            }

            .supplier-card {
                background-color: var(--bg-secondary);
                border: 1px solid var(--border-color);
                border-radius: var(--radius-lg);
                padding: 1.5rem;
                transition: var(--transition);
            }

            .supplier-card:hover {
                box-shadow: var(--shadow-lg);
                border-color: var(--primary-color);
            }

            .supplier-header {
                display: flex;
                justify-content: space-between;
                align-items: flex-start;
                margin-bottom: 1rem;
            }

            .supplier-header h3 {
                margin: 0;
                flex: 1;
            }

            .supplier-badge {
                background-color: var(--primary-color);
                color: white;
                padding: 0.25rem 0.75rem;
                border-radius: 99px;
                font-size: 0.75rem;
                font-weight: 600;
            }

            .supplier-info {
                margin-bottom: 1.5rem;
                font-size: 0.9rem;
            }

            .supplier-info p {
                margin: 0.5rem 0;
            }

            .supplier-info a {
                color: var(--primary-color);
            }

            .supplier-actions {
                display: flex;
                gap: 0.75rem;
            }

            .supplier-actions button {
                flex: 1;
            }

            @media (max-width: 768px) {
                .suppliers-grid {
                    grid-template-columns: 1fr;
                }
            }
        `;
        document.head.appendChild(style);
    }
}

function deleteSupplier(supplierId) {
    const supplier = appState.suppliers.find(s => s.id === supplierId);
    if (confirm(`Delete supplier "${supplier.name}"?`)) {
        appState.suppliers = appState.suppliers.filter(s => s.id !== supplierId);
        appState.saveToStorage();
        UIManager.showNotification('Supplier deleted successfully', 'success');
        renderSuppliers();
    }
}

// Export functions
window.initializeSuppliers = initializeSuppliers;
window.openSupplierModal = openSupplierModal;
window.deleteSupplier = deleteSupplier;
