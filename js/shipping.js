// Shipping Module - Complete Implementation
function initShippingModule() {
    // Load all shipping data
    loadShippingData();

    // Set up shipping tab content
    setupShippingTab();

    // Set up event listeners for shipping operations
    setupShippingEventListeners();

    // Initialize shipping methods
    initShippingMethods();
}

// Load all shipping related data
function loadShippingData() {
    // Load shipping orders if not exists
    if (!localStorage.getItem('shippingOrders')) {
        localStorage.setItem('shippingOrders', JSON.stringify([]));
    }

    // Load customers if not exists
    if (!localStorage.getItem('customers')) {
        const defaultCustomers = [
            { id: 'cus-001', name: 'Fashion Retailers Inc', contact: 'jane.doe@fashion.com', phone: '555-987-6543', email: 'jane.doe@fashion.com', address: '789 Fashion Blvd, Style City', notes: 'Preferred customer' },
            { id: 'cus-002', name: 'Online Boutique', contact: 'mike.smith@boutique.com', phone: '555-456-7890', email: 'mike.smith@boutique.com', address: '321 Web St, Digital Town', notes: 'E-commerce partner' }
        ];
        localStorage.setItem('customers', JSON.stringify(defaultCustomers));
    }

    // Load shipping orders
    const shippingOrders = JSON.parse(localStorage.getItem('shippingOrders')) || [];
    renderShippingOrders(shippingOrders);

    // Load customers
    const customers = JSON.parse(localStorage.getItem('customers')) || [];
    renderCustomers(customers);

    // Load finished goods
    const finishedGoods = JSON.parse(localStorage.getItem('finishedGoods')) || [];
    renderFinishedGoods(finishedGoods);
}

// Set up the shipping tab HTML
function setupShippingTab() {
    const shippingTab = document.getElementById('shipping');
    if (!shippingTab) {
        // Create new tab if it doesn't exist
        const tabs = document.querySelector('.tabs');
        const tab = document.createElement('div');
        tab.className = 'tab';
        tab.dataset.tab = 'shipping';
        tab.textContent = 'Shipping';
        tab.addEventListener('click', function() {
            document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
            document.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));
            this.classList.add('active');
            document.getElementById('shipping').classList.add('active');
        });
        tabs.appendChild(tab);

        // Create tab content
        const tabContent = document.createElement('div');
        tabContent.className = 'tab-content';
        tabContent.id = 'shipping';
        document.querySelector('.container').appendChild(tabContent);
    }

    const tabContent = document.getElementById('shipping');
    tabContent.innerHTML = `
        <div class="card">
            <h3>Create Shipping Order</h3>
            <div class="form-group">
                <label for="shippingCustomer">Customer</label>
                <select id="shippingCustomer" required>
                    <option value="" selected disabled>Select customer</option>
                    <!-- Customers will be populated here -->
                </select>
            </div>
            <div class="form-group">
                <label for="shippingDate">Shipping Date</label>
                <input type="date" id="shippingDate" value="${new Date().toISOString().split('T')[0]}" required>
            </div>
            <div class="form-group">
                <label for="expectedDelivery">Expected Delivery</label>
                <input type="date" id="expectedDelivery" required>
            </div>
            <div class="form-group">
                <label for="shippingMethod">Shipping Method</label>
                <select id="shippingMethod" required>
                    <option value="" selected disabled>Select shipping method</option>
                    <!-- Shipping methods will be populated here -->
                </select>
            </div>
            <div class="form-group">
                <label for="trackingNumber">Tracking Number</label>
                <input type="text" id="trackingNumber" placeholder="Optional">
            </div>
            <div class="form-group">
                <label for="shippingNotes">Notes</label>
                <textarea id="shippingNotes" rows="3" placeholder="Special instructions or requirements"></textarea>
            </div>

            <h4>Items to Ship</h4>
            <div id="shippingItemsContainer">
                <!-- Shipping items will be added here -->
                <div class="shipping-item" style="border: 1px solid #ddd; padding: 10px; margin-bottom: 10px; border-radius: 4px;">
                    <div style="display: flex; gap: 10px; margin-bottom: 10px;">
                        <select style="flex: 1;" required>
                            <option value="" selected disabled>Select Product</option>
                            <!-- Products will be populated here -->
                        </select>
                        <input type="number" style="flex: 1;" min="1" placeholder="Quantity" required>
                        <input type="number" style="flex: 1;" min="0" step="0.01" placeholder="Unit Price" required>
                    </div>
                    <button type="button" class="delete-shipping-item" style="background: #e74c3c;">×</button>
                </div>
            </div>
            <button type="button" onclick="addShippingItem()">Add Item</button>

            <div style="margin-top: 20px;">
                <button onclick="createShippingOrder()">Create Shipping Order</button>
                <button type="button" onclick="loadSampleShipping()">Load Sample</button>
            </div>
            <div id="shippingError" class="error"></div>
            <div id="shippingSuccess" class="success" style="display: none;"></div>
        </div>

        <div class="card">
            <h3>Shipping Orders</h3>
            <div class="form-group">
                <label for="shippingSearch">Search Shipping Orders</label>
                <input type="text" id="shippingSearch" placeholder="Search by tracking number or customer">
            </div>
            <div class="form-group">
                <label for="shippingStatusFilter">Filter by Status</label>
                <select id="shippingStatusFilter">
                    <option value="all">All Statuses</option>
                    <option value="draft">Draft</option>
                    <option value="shipped">Shipped</option>
                    <option value="delivered">Delivered</option>
                    <option value="returned">Returned</option>
                    <option value="cancelled">Cancelled</option>
                </select>
            </div>
            <div class="form-group">
                <label for="shippingDateRange">Date Range</label>
                <div style="display: flex; gap: 10px;">
                    <input type="date" id="shippingStartDate" placeholder="Start Date">
                    <input type="date" id="shippingEndDate" placeholder="End Date">
                </div>
            </div>
            <table id="shippingOrdersTable">
                <thead>
                    <tr>
                        <th>Order ID</th>
                        <th>Customer</th>
                        <th>Date</th>
                        <th>Status</th>
                        <th>Tracking #</th>
                        <th>Total Items</th>
                        <th>Total Value</th>
                        <th>Actions</th>
                    </tr>
                </thead>
                <tbody id="shippingOrdersBody">
                    <!-- Shipping orders will be rendered here -->
                </tbody>
            </table>
        </div>

        <div class="card">
            <h3>Update Shipping Status</h3>
            <div class="form-group">
                <label for="updateShippingSelect">Select Shipping Order</label>
                <select id="updateShippingSelect" required>
                    <option value="" selected disabled>Select order</option>
                    <!-- Shipping orders will be populated here -->
                </select>
            </div>
            <div class="form-group">
                <label for="updateStatus">Update Status</label>
                <select id="updateStatus" required>
                    <option value="" selected disabled>Select new status</option>
                    <option value="shipped">Shipped</option>
                    <option value="delivered">Delivered</option>
                    <option value="returned">Returned</option>
                    <option value="cancelled">Cancelled</option>
                </select>
            </div>
            <div class="form-group">
                <label for="updateTracking">Tracking Number</label>
                <input type="text" id="updateTracking" placeholder="Update tracking number">
            </div>
            <div class="form-group">
                <label for="updateDeliveryDate">Actual Delivery Date</label>
                <input type="date" id="updateDeliveryDate">
            </div>
            <div class="form-group
