/* REPORTS PAGE FUNCTIONALITY */

let reportsInitialized = false;

function initializeReports() {
    if (reportsInitialized) {
        generateReports();
        return;
    }

    const generateBtn = document.getElementById('generateReportBtn');
    if (generateBtn) {
        generateBtn.addEventListener('click', generateReports);
    }

    // Set default dates
    const today = new Date();
    const thirtyDaysAgo = new Date(today.getTime() - 30 * 24 * 60 * 60 * 1000);

    const startDateInput = document.getElementById('reportStartDate');
    const endDateInput = document.getElementById('reportEndDate');

    if (startDateInput) startDateInput.value = thirtyDaysAgo.toISOString().split('T')[0];
    if (endDateInput) endDateInput.value = today.toISOString().split('T')[0];

    generateReports();
    reportsInitialized = true;
}

function generateReports() {
    const startDate = document.getElementById('reportStartDate')?.value;
    const endDate = document.getElementById('reportEndDate')?.value;

    generateSalesReport(startDate, endDate);
    generateTurnoverReport(startDate, endDate);
    generateTopProductsReport(startDate, endDate);

    UIManager.showNotification('Reports generated successfully', 'success');
}

function generateSalesReport(startDate, endDate) {
    const container = document.getElementById('salesReport');
    if (!container) return;

    let transactions = appState.transactions;

    if (startDate || endDate) {
        const start = startDate ? new Date(startDate) : null;
        const end = endDate ? new Date(endDate) : null;

        transactions = transactions.filter(t => {
            const tDate = new Date(t.date);
            if (start && tDate < start) return false;
            if (end && tDate > end) return false;
            return true;
        });
    }

    const totalSales = transactions.reduce((sum, t) => sum + t.total, 0);
    const totalItems = transactions.reduce((sum, t) => sum + t.items.reduce((s, i) => s + i.quantity, 0), 0);
    const avgTransaction = transactions.length > 0 ? totalSales / transactions.length : 0;

    container.innerHTML = `
        <div class="report-metrics">
            <div class="report-metric">
                <span class="metric-label">Total Sales</span>
                <span class="metric-value">₱${totalSales.toFixed(2)}</span>
            </div>
            <div class="report-metric">
                <span class="metric-label">Transactions</span>
                <span class="metric-value">${transactions.length}</span>
            </div>
            <div class="report-metric">
                <span class="metric-label">Total Items Sold</span>
                <span class="metric-value">${totalItems}</span>
            </div>
            <div class="report-metric">
                <span class="metric-label">Average Transaction</span>
                <span class="metric-value">₱${avgTransaction.toFixed(2)}</span>
            </div>
        </div>

        <div class="report-table">
            <h4>Recent Transactions</h4>
            ${transactions.length > 0 ? `
                <table>
                    <thead>
                        <tr>
                            <th>ID</th>
                            <th>Date</th>
                            <th>Items</th>
                            <th>Amount</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${transactions.slice(-10).reverse().map(t => `
                            <tr>
                                <td>#${t.id}</td>
                                <td>${formatDate(t.date)}</td>
                                <td>${t.items.length}</td>
                                <td>₱${t.total.toFixed(2)}</td>
                            </tr>
                        `).join('')}
                    </tbody>
                </table>
            ` : '<p>No transactions in this period</p>'}
        </div>
    `;

    // Add CSS
    if (!document.getElementById('reportsStyles')) {
        const style = document.createElement('style');
        style.id = 'reportsStyles';
        style.textContent = `
            .report-metrics {
                display: grid;
                grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
                gap: 1rem;
                margin-bottom: 2rem;
            }

            .report-metric {
                background-color: var(--bg-tertiary);
                border: 1px solid var(--border-color);
                border-radius: var(--radius-lg);
                padding: 1.5rem;
                text-align: center;
            }

            .metric-label {
                display: block;
                font-size: 0.875rem;
                color: var(--text-secondary);
                margin-bottom: 0.5rem;
            }

            .metric-value {
                display: block;
                font-size: 1.75rem;
                font-weight: 700;
                color: var(--primary-color);
            }

            .report-table {
                background-color: var(--bg-secondary);
                border: 1px solid var(--border-color);
                border-radius: var(--radius-lg);
                padding: 1.5rem;
            }

            .report-table h4 {
                margin-top: 0;
            }

            .reports-grid {
                display: grid;
                grid-template-columns: repeat(auto-fit, minmax(400px, 1fr));
                gap: 2rem;
            }

            .report-section {
                background-color: var(--bg-secondary);
                border: 1px solid var(--border-color);
                border-radius: var(--radius-lg);
                padding: 1.5rem;
            }

            .report-section h3 {
                margin-top: 0;
                margin-bottom: 1rem;
            }

            .report-content {
                overflow-x: auto;
            }

            @media (max-width: 768px) {
                .reports-grid {
                    grid-template-columns: 1fr;
                }

                .report-metrics {
                    grid-template-columns: repeat(2, 1fr);
                }
            }
        `;
        document.head.appendChild(style);
    }
}

function generateTurnoverReport(startDate, endDate) {
    const container = document.getElementById('turnoverReport');
    if (!container) return;

    const turnoverData = appState.inventory.map(item => {
        const soldQuantity = appState.transactions
            .filter(t => {
                if (startDate || endDate) {
                    const tDate = new Date(t.date);
                    const start = startDate ? new Date(startDate) : null;
                    const end = endDate ? new Date(endDate) : null;
                    if (start && tDate < start) return false;
                    if (end && tDate > end) return false;
                }
                return true;
            })
            .reduce((sum, t) => {
                const itemInTransaction = t.items.find(ti => ti.id === item.id);
                return sum + (itemInTransaction ? itemInTransaction.quantity : 0);
            }, 0);

        return {
            name: item.name,
            quantity: item.quantity,
            sold: soldQuantity,
            turnoverRate: item.quantity > 0 ? ((soldQuantity / item.quantity) * 100).toFixed(1) : 0
        };
    }).sort((a, b) => b.sold - a.sold);

    const topTurnover = turnoverData.slice(0, 5);

    container.innerHTML = `
        <table>
            <thead>
                <tr>
                    <th>Product</th>
                    <th>Current Stock</th>
                    <th>Units Sold</th>
                    <th>Turnover Rate</th>
                </tr>
            </thead>
            <tbody>
                ${topTurnover.map(item => `
                    <tr>
                        <td>${item.name}</td>
                        <td>${item.quantity}</td>
                        <td>${item.sold}</td>
                        <td>
                            <span class="status-badge status-active">${item.turnoverRate}%</span>
                        </td>
                    </tr>
                `).join('')}
            </tbody>
        </table>
    `;
}

function generateTopProductsReport(startDate, endDate) {
    const container = document.getElementById('topProductsReport');
    if (!container) return;

    const productSales = {};

    appState.transactions.forEach(t => {
        if (startDate || endDate) {
            const tDate = new Date(t.date);
            const start = startDate ? new Date(startDate) : null;
            const end = endDate ? new Date(endDate) : null;
            if (start && tDate < start) return;
            if (end && tDate > end) return;
        }

        t.items.forEach(item => {
            if (!productSales[item.id]) {
                productSales[item.id] = { name: item.name, quantity: 0, revenue: 0 };
            }
            productSales[item.id].quantity += item.quantity;
            productSales[item.id].revenue += item.unitPrice * item.quantity;
        });
    });

    const topProducts = Object.values(productSales)
        .sort((a, b) => b.revenue - a.revenue)
        .slice(0, 10);

    container.innerHTML = `
        <table>
            <thead>
                <tr>
                    <th>Product</th>
                    <th>Units Sold</th>
                    <th>Revenue</th>
                </tr>
            </thead>
            <tbody>
                ${topProducts.length > 0 ? topProducts.map(product => `
                    <tr>
                        <td>${product.name}</td>
                        <td>${product.quantity}</td>
                        <td>₱${product.revenue.toFixed(2)}</td>
                    </tr>
                `).join('') : '<tr><td colspan="3" style="text-align: center;">No sales data</td></tr>'}
            </tbody>
        </table>
    `;
}

// Export functions
window.initializeReports = initializeReports;
window.generateReports = generateReports;
