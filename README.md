# 📊 InvenTrack POS - Enterprise Inventory Management System

A professional, modern Point-of-Sale (POS) and Inventory Management System built with HTML5, CSS3, and Vanilla JavaScript. Designed for suppliers and retail businesses to manage inventory, track expiry dates, process sales, and generate comprehensive reports.

## ✨ Features

### 🏠 Dashboard
- **Real-time Metrics**: Total inventory, low stock count, expiring items, today's sales
- **Activity Feed**: Recent transactions and system alerts
- **Quick Overview**: Visual summaries with mini charts

### 📦 Inventory Management
- **Complete Item Tracking**: SKU, name, category, quantity, unit price
- **Lot Number Tracking**: Full batch and lot number management
- **Expiry Date Monitoring**: Automatic alerts for products expiring soon
- **Advanced Filtering**: Search by name, SKU, category, supplier, stock status
- **Stock Valuation**: Automatic calculation of total stock value
- **Low Stock Alerts**: Visual indicators for items below threshold

### 🛒 POS Terminal
- **Fast Product Selection**: Click-to-add product interface
- **Shopping Cart**: Real-time cart management with quantity adjustments
- **Receipt Generation**: Professional transaction receipts
- **Tax Calculation**: Automatic tax computation (customizable rate)
- **Discount Support**: Per-transaction discount application
- **Transaction History**: Complete audit trail of all sales

### 👥 Supplier Management
- **Supplier Directory**: Comprehensive supplier contact information
- **Contact Details**: Email, phone, address, and contact person
- **Item Association**: Track which supplier provides which items
- **Quick Access**: Easy supplier lookup and management

### 💳 Payment Terms
- **Flexible Terms**: Define various payment term options
- **Term Management**: Create, edit, and delete payment terms
- **Usage Tracking**: See which suppliers use each term
- **Payment History**: Complete transaction and payment audit trail

### 📊 Reports & Analytics
- **Sales Reports**: Daily, weekly, or custom period reporting
- **Inventory Turnover**: Product movement and turnover rates
- **Top Products**: Best-selling items by revenue and units
- **Transaction Analysis**: Detailed sales data and trends
- **Custom Date Ranges**: Generate reports for any time period

### 🚨 Alert System
- **Low Stock Alerts**: Automatic notifications for items below threshold
- **Expiry Warnings**: Proactive expiry date notifications
- **System Notifications**: Real-time alerts for critical events
- **Alert Filtering**: Filter by alert type (low stock, expiry, payment)
- **Alert Dashboard**: Centralized alert management

## 🚀 Getting Started

### Installation
1. Extract/clone the project to your desired location
2. No installation required - all processing is client-side
3. Open `index.html` in a modern web browser

### 🔐 Admin Authentication
This is an **admin-only system**. No guest access available.

- **Username**: `admin`
- **Password**: `123456`
- **Access Level**: Administrator (required)
- **Guest Login**: ❌ Not supported

⚠️ **Important**: Change these credentials before production deployment!
See [AUTHENTICATION_GUIDE.md](AUTHENTICATION_GUIDE.md) for security guidelines.

### First Steps
1. Log in with admin credentials
2. System validates admin role before granting access
3. Explore the Dashboard to see sample data
4. Add suppliers in the Suppliers section
5. Add inventory items with expiry dates and lot numbers
6. Use POS Terminal to process sales
7. Check Reports and Alerts for insights

## 🎯 Key Features Explanation

### Smart Inventory Tracking
- Every item tracks current quantity and valuation
- Lot numbers for batch-level tracking
- Expiry dates with automatic warning system
- Stock status indicators (Normal, Low Stock, Expired)

### POS Terminal
- Fast checkout experience
- Real-time inventory deduction
- Professional receipt generation
- Support for discounts and taxes

### Automated Alerts
- Low stock warnings (customizable threshold)
- Expiry alerts (customizable warning period)
- Dashboard notifications
- Comprehensive alert management page

### Payment Management
- Flexible payment term definitions
- Track payment terms by supplier
- Complete transaction history
- Easy payment term modifications

## ⚙️ Settings & Configuration

Access settings to customize:
- Business name
- Tax rate percentage
- Currency selection
- Low stock threshold (default: 10 units)
- Expiry warning period (default: 30 days)

## 💾 Data Storage

- **Local Storage**: All data stored in browser's local storage
- **Persistent**: Data persists across browser sessions
- **Export/Backup**: Export all data for backup (in settings)
- **No Server Required**: Complete standalone operation

## 🎨 Design Philosophy

### UI/UX Excellence
- **Dark Theme**: Easy on eyes for extended use
- **Modern Design**: Clean, professional interface
- **Responsive Layout**: Works on desktop, tablet, mobile
- **Intuitive Navigation**: Clear, organized menu structure
- **Visual Feedback**: Status badges, alerts, notifications
- **Professional Appearance**: Suitable for client demonstrations

### User Experience
- **Fast Performance**: Instant data processing
- **Clear Navigation**: Easy-to-find features
- **Helpful Alerts**: Proactive notifications
- **Professional Receipts**: Print-ready transaction records
- **Mobile Friendly**: Responsive design for all devices

## 📊 Sample Data

The system comes with pre-loaded sample data including:
- 3 Suppliers with contact details
- 5 Inventory items with various categories
- 3 Payment terms (COD, Net 30, Net 60)
- Realistic expiry dates and lot numbers

## 🔐 Security & Authentication

### Authentication System
- **Admin-Only Access**: Only authorized administrators can log in
- **Role-Based**: Administrator role required for all features
- **Guest Access**: ❌ Disabled for security
- **Input Validation**: Username (3+ chars), Password (6+ chars)
- **Failed Login Tracking**: Monitors suspicious activity

### Data Security
- **Browser-Based**: All data stored locally in your browser
- **No Transmission**: Data never leaves your device
- **No Server Required**: Works completely offline
- **LocalStorage**: Secure client-side persistence

### Production Recommendations
- Change admin credentials immediately
- Implement server-side authentication
- Use HTTPS/SSL for secure connections
- Enable additional security layers (2FA, etc.)
- See [AUTHENTICATION_GUIDE.md](AUTHENTICATION_GUIDE.md) for details

## 📱 Responsive Design

- **Desktop**: Full-featured interface optimized for larger screens
- **Tablet**: Optimized touch interface and layout
- **Mobile**: Responsive design for smartphones

## 🔧 Technical Stack

- **HTML5**: Semantic markup
- **CSS3**: Modern styling with CSS variables and Grid/Flexbox
- **JavaScript**: Vanilla JS (no frameworks required)
- **Storage**: Browser Local Storage API

## 💡 Best Practices for Use

1. **Regular Backups**: Export data periodically using the backup function
2. **Monitor Alerts**: Check the alerts page daily for critical items
3. **Verify Inventory**: Conduct regular physical stock checks
4. **Update Expiry**: Keep expiry dates current and accurate
5. **Review Reports**: Generate monthly reports for analysis

## 🐛 Troubleshooting

### Data Not Saving
- Check browser's local storage is enabled
- Clear browser cache and reload
- Try incognito/private browsing mode

### Alerts Not Showing
- Refresh the page
- Check alert settings (expiry warning days, low stock threshold)
- Verify inventory has items with expiry dates

### Performance Slow
- Clear browser cache
- Close other browser tabs
- Export data and reimport if storage is full

## 📈 Future Enhancement Ideas

- Database backend integration
- User role management
- Advanced reporting with charts
- Barcode scanning support
- Multi-location management
- Cloud synchronization
- Mobile app version
- API integration

## 📞 Support

For issues or questions:
1. Check the dashboard for system alerts
2. Review Reports section for data insights
3. Verify settings are configured correctly
4. Export data for debugging

## 📄 License

This POS Inventory System is provided as-is for business use.

---

**Version**: 1.0.0  
**Last Updated**: April 2026  
**Support**: Community-driven development

### Quick Navigation
- **Dashboard**: Overview and key metrics
- **Inventory**: Manage products and stock
- **POS**: Process sales transactions
- **Suppliers**: Manage vendor information
- **Payments**: Track payment terms and history
- **Reports**: Generate sales and analytics reports
- **Alerts**: Monitor inventory and system alerts
- **Settings**: Configure system parameters

---

## 🎓 Getting More Value

### Best Use Cases
- Retail store management
- Supplier inventory tracking
- Restaurant/café inventory
- Pharmacy stock management
- Warehouse operations
- Small business inventory control

### Integration Capabilities
- Export data for analysis in spreadsheets
- Print receipts directly from POS
- Generate reports for accountants
- Track supplier payments
- Monitor inventory trends

---

**Built with ❤️ for Modern Business Management**
