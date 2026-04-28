/* ALERTS PAGE FUNCTIONALITY */

let alertsInitialized = false;

function initializeAlerts() {
    if (alertsInitialized) {
        renderAlerts();
        return;
    }

    document.getElementById('alertTypeFilter')?.addEventListener('change', renderAlerts);

    renderAlerts();
    alertsInitialized = true;
}

function renderAlerts() {
    const container = document.getElementById('alertsList');
    if (!container) return;

    appState.generateAlerts();

    const filterType = document.getElementById('alertTypeFilter')?.value || '';
    let alerts = appState.alerts;

    if (filterType) {
        alerts = alerts.filter(alert => alert.type === filterType);
    }

    // Sort by severity and date
    alerts.sort((a, b) => {
        const severityOrder = { critical: 0, warning: 1, alert: 2, info: 3 };
        const aSeverity = severityOrder[a.severity] || 3;
        const bSeverity = severityOrder[b.severity] || 3;
        
        if (aSeverity !== bSeverity) return aSeverity - bSeverity;
        return new Date(b.timestamp) - new Date(a.timestamp);
    });

    if (alerts.length === 0) {
        container.innerHTML = '<div style="padding: 3rem; text-align: center;"><p style="color: var(--text-tertiary);">No alerts</p></div>';
        return;
    }

    const totals = {
        critical: alerts.filter(alert => alert.severity === 'critical').length,
        warning: alerts.filter(alert => alert.severity === 'warning').length,
        expiring: alerts.filter(alert => alert.type === 'expiry').length,
        lowStock: alerts.filter(alert => alert.type === 'low-stock').length,
        outOfStock: alerts.filter(alert => alert.type === 'out-of-stock').length
    };

    const summaryHTML = `
        <div class="alerts-summary">
            <div class="alert-summary-card critical">
                <span class="summary-number">${totals.critical}</span>
                <span class="summary-label">Critical</span>
            </div>
            <div class="alert-summary-card danger">
                <span class="summary-number">${totals.outOfStock}</span>
                <span class="summary-label">Out of Stock</span>
            </div>
            <div class="alert-summary-card warning">
                <span class="summary-number">${totals.warning}</span>
                <span class="summary-label">Low Stock</span>
            </div>
            <div class="alert-summary-card expiry">
                <span class="summary-number">${totals.expiring}</span>
                <span class="summary-label">Expiry</span>
            </div>
        </div>
    `;

    container.innerHTML = summaryHTML + alerts.map(alert => {
        const item = appState.inventory.find(i => i.id === alert.itemId);
        const date = new Date(alert.timestamp);
        const timeStr = date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
        const dateStr = date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });

        let iconSvg = '';
        let alertClass = 'alert-item';

        if (alert.type === 'out-of-stock') {
            iconSvg = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M12 2l9 16H3L12 2z"></path><line x1="12" y1="9" x2="12" y2="13"></line><line x1="12" y1="17" x2="12.01" y2="17"></line></svg>';
            alertClass += ' out-of-stock';
        } else if (alert.type === 'low-stock') {
            iconSvg = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3.05h16.94a2 2 0 0 0 1.71-3.05L13.71 3.86a2 2 0 0 0-3.42 0z"></path><line x1="12" y1="9" x2="12" y2="13"></line><line x1="12" y1="17" x2="12.01" y2="17"></line></svg>';
            alertClass += ' low-stock';
        } else if (alert.type === 'expiry') {
            iconSvg = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>';
            alertClass += ' expiry';
        } else {
            iconSvg = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><rect x="1" y="4" width="22" height="16" rx="2" ry="2"></rect><line x1="1" y1="10" x2="23" y2="10"></line></svg>';
        }

        if (alert.severity === 'critical') {
            alertClass += ' critical';
        } else if (alert.severity === 'warning') {
            alertClass += ' warning';
        } else if (alert.severity === 'alert') {
            alertClass += ' alert';
        }

        return `
            <div class="${alertClass}">
                <div class="alert-icon">${iconSvg}</div>
                <div class="alert-content">
                    <div class="alert-title">${alert.title}</div>
                    <div class="alert-message">${alert.message}</div>
                    <div class="alert-meta">
                        <span class="alert-chip ${alert.type}">${alert.type.replace('-', ' ')}</span>
                        <span class="alert-chip severity-${alert.severity}">${alert.severity}</span>
                    </div>
                    ${item ? `<div class="alert-details">SKU: ${item.sku}</div>` : ''}
                </div>
                <div class="alert-time">${dateStr} ${timeStr}</div>
            </div>
        `;
    }).join('');

    // Add CSS if not already added
    if (!document.getElementById('alertsPageStyles')) {
        const style = document.createElement('style');
        style.id = 'alertsPageStyles';
        style.textContent = `
            .alerts-summary {
                display: grid;
                grid-template-columns: repeat(4, minmax(0, 1fr));
                gap: 0.85rem;
                margin-bottom: 1rem;
            }

            .alert-summary-card {
                padding: 0.9rem 1rem;
                border-radius: var(--radius-xl);
                border: 1px solid var(--border-color);
                background: var(--bg-secondary);
                display: flex;
                flex-direction: column;
                gap: 0.35rem;
                box-shadow: var(--shadow-sm);
            }

            .alert-summary-card .summary-number {
                font-size: 1.65rem;
                font-weight: 800;
                line-height: 1;
            }

            .alert-summary-card .summary-label {
                font-size: 0.8rem;
                color: var(--text-tertiary);
                font-weight: 700;
                text-transform: uppercase;
                letter-spacing: 0.5px;
            }

            .alert-summary-card.critical {
                border-color: rgba(220, 38, 38, 0.25);
                background: rgba(220, 38, 38, 0.08);
                color: #fecaca;
            }

            .alert-summary-card.danger {
                border-color: rgba(220, 38, 38, 0.25);
                background: rgba(220, 38, 38, 0.12);
                color: #fecaca;
            }

            .alert-summary-card.warning {
                border-color: rgba(249, 115, 22, 0.25);
                background: rgba(249, 115, 22, 0.08);
                color: #fed7aa;
            }

            .alert-summary-card.expiry {
                border-color: rgba(37, 99, 235, 0.25);
                background: rgba(37, 99, 235, 0.08);
                color: #bfdbfe;
            }

            .full-alerts-list {
                display: flex;
                flex-direction: column;
                gap: 0.85rem;
            }

            .alert-item {
                display: grid;
                grid-template-columns: auto 1fr auto;
                gap: 0.85rem;
                align-items: center;
                padding: 1rem 1.05rem;
                background-color: var(--bg-secondary);
                border: 1px solid var(--border-color);
                border-left: 4px solid var(--warning-color);
                border-radius: var(--radius-lg);
                transition: var(--transition);
            }

            .alert-item:hover {
                box-shadow: var(--shadow-md);
                border-color: var(--warning-color);
            }

            .alert-item.out-of-stock {
                border-left-color: var(--danger-color);
                background: rgba(220, 38, 38, 0.06);
            }

            .alert-item.critical {
                border-left-color: var(--danger-color);
                background-color: rgba(239, 68, 68, 0.05);
            }

            .alert-item.critical:hover {
                border-color: var(--danger-color);
            }

            .alert-item.warning {
                border-left-color: var(--warning-color);
                background-color: rgba(249, 115, 22, 0.05);
            }

            .alert-item.warning:hover {
                border-color: var(--warning-color);
            }

            .alert-item.expiry {
                border-left-color: var(--primary-color);
                background: rgba(37, 99, 235, 0.06);
            }

            .alert-item.low-stock {
                border-left-color: var(--warning-color);
            }

            .alert-icon {
                flex-shrink: 0;
                display: flex;
                align-items: center;
                justify-content: center;
                width: 36px;
                height: 36px;
                background-color: var(--bg-tertiary);
                border-radius: var(--radius-md);
            }

            .alert-item.critical .alert-icon {
                background-color: rgba(239, 68, 68, 0.1);
            }

            .alert-item.critical .alert-icon svg {
                color: var(--danger-color);
            }

            .alert-item.out-of-stock .alert-icon {
                background-color: rgba(220, 38, 38, 0.12);
            }

            .alert-item.out-of-stock .alert-icon svg {
                color: var(--danger-color);
            }

            .alert-item.warning .alert-icon {
                background-color: rgba(249, 115, 22, 0.1);
            }

            .alert-item.warning .alert-icon svg {
                color: var(--warning-color);
            }

            .alert-item.expiry .alert-icon {
                background-color: rgba(37, 99, 235, 0.1);
            }

            .alert-item.expiry .alert-icon svg {
                color: var(--primary-color);
            }

            .alert-icon svg {
                width: 24px;
                height: 24px;
                color: var(--warning-color);
            }

            .alert-content {
                flex: 1;
            }

            .alert-title {
                font-weight: 700;
                font-size: 0.9rem;
                margin-bottom: 0.2rem;
            }

            .alert-message {
                font-size: 0.84rem;
                color: var(--text-secondary);
                margin-bottom: 0.45rem;
            }

            .alert-meta {
                display: flex;
                flex-wrap: wrap;
                gap: 0.45rem;
                margin-bottom: 0.4rem;
            }

            .alert-chip {
                display: inline-flex;
                align-items: center;
                padding: 0.22rem 0.55rem;
                border-radius: 999px;
                font-size: 0.68rem;
                font-weight: 700;
                text-transform: uppercase;
                letter-spacing: 0.4px;
                background: var(--bg-tertiary);
                color: var(--text-primary);
            }

            .alert-chip.out-of-stock {
                background: rgba(220, 38, 38, 0.16);
                color: #fecaca;
            }

            .alert-chip.low-stock {
                background: rgba(249, 115, 22, 0.16);
                color: #fed7aa;
            }

            .alert-chip.expiry {
                background: rgba(37, 99, 235, 0.16);
                color: #bfdbfe;
            }

            .alert-chip.severity-critical {
                background: rgba(220, 38, 38, 0.18);
                color: #fecaca;
            }

            .alert-chip.severity-warning {
                background: rgba(249, 115, 22, 0.18);
                color: #fed7aa;
            }

            .alert-chip.severity-alert {
                background: rgba(37, 99, 235, 0.18);
                color: #bfdbfe;
            }

            .alert-details {
                font-size: 0.72rem;
                color: var(--text-tertiary);
            }

            .alert-time {
                font-size: 0.74rem;
                color: var(--text-tertiary);
                text-align: right;
            }

            .alerts-header {
                display: flex;
                justify-content: space-between;
                align-items: center;
                margin-bottom: 2rem;
            }

            .alert-filters {
                display: flex;
                gap: 1rem;
            }

            @media (max-width: 768px) {
                .alerts-summary {
                    grid-template-columns: 1fr 1fr;
                }

                .alert-item {
                    grid-template-columns: auto 1fr;
                }

                .alert-time {
                    grid-column: 2;
                    text-align: left;
                    font-size: 0.75rem;
                }

                .alerts-header {
                    flex-direction: column;
                    gap: 1rem;
                    align-items: stretch;
                }

                .alert-filters {
                    flex-direction: column;
                }

                .alert-filters select {
                    width: 100%;
                }
            }
        `;
        document.head.appendChild(style);
    }
}

// Export functions
window.initializeAlerts = initializeAlerts;
