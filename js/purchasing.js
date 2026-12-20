// Purchasing Module - Complete Implementation
function initPurchasingModule() {
    // Load all purchasing data
    loadPurchasingData();

    // Set up purchasing tab content
    setupPurchasingTab();

    // Set up event listeners for purchasing operations
    setupPurchasingEventListeners();

    // Initialize supplier management
    initSupplierManagement();
}

// Load all purchasing related data
function loadPurchasingData() {
    // Load purchase orders if not exists
    if (!localStorage.getItem('purchaseOrders')) {
        localStorage.setItem('purchaseOrders', JSON.stringify([]));
    }

    // Load suppliers if not exists
    if (!localStorage.getItem('suppliers')) {
        const defaultSuppliers = [
            { id: 'sup-001', name: 'Fabric World Ltd', contact: 'john.doe@fabricworld.com', phone: '555-123-4567', email: 'john.doe@fabricworld.com', address: '123 Fabric St, Textile City', paymentTerms: 'Net 30', notes: 'Preferred fabric supplier' },
            { id: 'sup-002', name: 'Thread Masters Inc', contact: 'sarah.smith@threadmasters.com', phone: '555-234-5678', email: 'sarah.smith@threadmasters.com', address: '456 Thread Ave, Sewing Town', paymentTerms: 'Net 15', notes: 'Bulk thread supplier' }
        ];
        localStorage.setItem('suppliers', JSON.stringify(defaultSuppliers));
    }

    // Load purchase orders
    const purchaseOrders = JSON.parse(localStorage.getItem('purchaseOrders')) || [];
    renderPurchaseOrders(purchaseOrders);

    // Load suppliers
    const suppliers = JSON.parse(localStorage.getItem('suppliers')) || [];
    renderSuppliers(suppliers);
}

// Set up the purchasing tab HTML
function setupPurchasingTab() {
    const purchasingTab = document.getElementById('purchasing');
    if (!purchasingTab) {
        // Create new tab if it doesn't exist
        const tabs = document.querySelector('.tabs');
        const tab = document.createElement('div');
        tab.className = 'tab';
        tab.dataset.tab = 'purchasing';
        tab.textContent = 'Purchasing';
        tab.addEventListener('click', function() {
            document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
            document.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));
            this.classList.add('active');
            document.getElementById('purchasing').classList.add('active');
        });
        tabs.appendChild(tab);

        // Create tab content
        const tabContent = document.createElement('div');
        tabContent.className = 'tab-content';
        tabContent.id = 'purchasing';
        document.querySelector('.container').appendChild(tabContent);
    }

    const tabContent = document.getElementById('purchasing');
    tabContent.innerHTML = `
        <div class="card">
            <h3>Create Purchase Order</h3>
            <div class="form-group">
                <label for="poSupplier">Supplier</label>
                <select id="poSupplier" required>
                    <option value="" selected disabled>Select supplier</option>
                    <!-- Suppliers will be populated here -->
                </select>
            </div>
            <div class="form-group">
                <label for="poDate">Order Date</label>
                <input type="date" id="poDate" value="${new Date().toISOString().split('T')[0]}" required>
            </div>
            <div class="form-group">
                <label for="poExpectedDelivery">Expected Delivery</label>
                <input type="date" id="poExpectedDelivery" required>
            </div>
            <div class="form-group">
                <label for="poReference">Reference</label>
                <input type="text" id="poReference" placeholder="PO number or internal reference">
            </div>
            <div class="form-group">
                <label for="poNotes">Notes</label>
                <textarea id="poNotes" rows="3" placeholder="Special instructions or requirements"></textarea>
            </div>

            <h4>Items to Purchase</h4>
            <div id="poItemsContainer">
                <!-- Purchase items will be added here -->
                <div class="po-item" style="border: 1px solid #ddd; padding: 10px; margin-bottom: 10px; border-radius: 4px;">
                    <div style="display: flex; gap: 10px; margin-bottom: 10px;">
                        <select style="flex: 1;" required>
                            <option value="" selected disabled>Select Material</option>
                            <!-- Materials will be populated here -->
                        </select>
                        <input type="number" style="flex: 1;" min="0.01" step="0.01" placeholder="Quantity" required>
                        <input type="text" style="flex: 1;" placeholder="Unit (e.g., meters, kg)" required>
                        <input type="number" style="flex: 1;" min="0" step="0.01" placeholder="Unit Price" required>
                    </div>
                    <button type="button" class="delete-po-item" style="background: #e74c3c;">×</button>
                </div>
            </div>
            <button type="button" onclick="addPOItem()">Add Item</button>

            <div style="margin-top: 20px;">
                <button onclick="createPurchaseOrder()">Create Purchase Order</button>
                <button type="button" onclick="loadSamplePO()">Load Sample</button>
            </div>
            <div id="poError" class="error"></div>
            <div id="poSuccess" class="success" style="display: none;"></div>
        </div>

        <div class="card">
            <h3>Purchase Orders</h3>
            <div class="form-group">
                <label for="poSearch">Search Purchase Orders</label>
                <input type="text" id="poSearch" placeholder="Search by reference or supplier">
            </div>
            <div class="form-group">
                <label for="poStatusFilter">Filter by Status</label>
                <select id="poStatusFilter">
                    <option value="all">All Statuses</option>
                    <option value="draft">Draft</option>
                    <option value="sent">Sent to Supplier</option>
                    <option value="received">Received</option>
                    <option value="partially-received">Partially Received</option>
                    <option value="cancelled">Cancelled</option>
                </select>
            </div>
            <div class="form-group">
                <label for="poDateRange">Date Range</label>
                <div style="display: flex; gap: 10px;">
                    <input type="date" id="poStartDate" placeholder="Start Date">
                    <input type="date" id="poEndDate" placeholder="End Date">
                </div>
            </div>
            <table id="purchaseOrdersTable">
                <thead>
                    <tr>
                        <th>PO #</th>
                        <th>Supplier</th>
                        <th>Date</th>
                        <th>Status</th>
                        <th>Expected Delivery</th>
                        <th>Total Amount</th>
                        <th>Actions</th>
                    </tr>
                </thead>
                <tbody id="purchaseOrdersBody">
                    <!-- Purchase orders will be rendered here -->
                </tbody>
            </table>
        </div>

        <div class="card">
            <h3>Receive Purchase Order</h3>
            <div class="form-group">
                <label for="receivePOSelect">Select Purchase Order</label>
                <select id="receivePOSelect" required>
                    <option value="" selected disabled>Select PO</option>
                    <!-- Purchase orders will be populated here -->
                </select>
            </div>
            <div class="form-group">
                <label for="receiveDate">Received Date</label>
                <input type="date" id="receiveDate" value="${new Date().toISOString().split('T')[0]}" required>
            </div>
            <div class="form-group">
                <label for="receiveItems">Items Received</label>
                <div id="receiveItemsContainer">
                    <!-- Received items will be shown here -->
                </div>
            </div>
            <div class="form-group">
                <label for="receiveNotes">Notes</label>
                <textarea id="receiveNotes" rows="3" placeholder="Any issues or special notes"></textarea>
            </div>
            <button onclick="receivePurchaseOrder()">Mark as Received</button>
            <div id="receiveError" class="error"></div>
            <div id="receiveSuccess" class="success" style="display: none;"></div>
        </div>

        <div class="card">
            <h3>Supplier Management</h3>
            <div class="form-group">
                <label for="supplierSearch">Search Suppliers</label>
                <input type="text"
