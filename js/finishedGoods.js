// Finished Goods Module - Complete Implementation
function initFinishedGoodsModule() {
    // Load all finished goods data
    loadFinishedGoodsData();

    // Set up finished goods tab content
    setupFinishedGoodsTab();

    // Set up event listeners for finished goods operations
    setupFinishedGoodsEventListeners();

    // Initialize inventory movement tracking
    initInventoryMovementTracking();
}

// Load all finished goods related data
function loadFinishedGoodsData() {
    // Load finished goods
    const finishedGoods = JSON.parse(localStorage.getItem('finishedGoods')) || [];
    renderFinishedGoods(finishedGoods);

    // Load WIP items (for completion)
    const wipItems = JSON.parse(localStorage.getItem('wipItems')) || [];
    renderWIPItems(wipItems);

    // Load production orders (for completion)
    const productionOrders = JSON.parse(localStorage.getItem('productionOrders')) || [];
    renderProductionOrders(productionOrders);
}

// Set up the finished goods tab HTML
function setupFinishedGoodsTab() {
    const finishedGoodsTab = document.getElementById('finished-goods');
    if (finishedGoodsTab) {
        finishedGoodsTab.innerHTML = `
            <div class="card">
                <h3>Complete Production Order</h3>
                <div class="form-group">
                    <label for="completeOrderSelect">Select Order to Complete</label>
                    <select id="completeOrderSelect" required>
                        <option value="" selected disabled>Select an order</option>
                        <!-- Orders will be populated here -->
                    </select>
                </div>
                <div class="form-group">
                    <label for="completeQuantity">Quantity Completed</label>
                    <input type="number" id="completeQuantity" min="1" required>
                </div>
                <div class="form-group">
                    <label for="completedDate">Completion Date</label>
                    <input type="date" id="completedDate" value="${new Date().toISOString().split('T')[0]}" required>
                </div>
                <div class="form-group">
                    <label for="qualityCheck">Quality Check</label>
                    <select id="qualityCheck" required>
                        <option value="passed">Passed</option>
                        <option value="failed">Failed</option>
                        <option value="rework">Requires Rework</option>
                    </select>
                </div>
                <div class="form-group">
                    <label for="completionNotes">Notes</label>
                    <textarea id="completionNotes" rows="3" placeholder="Any special notes about completion"></textarea>
                </div>
                <button onclick="completeProductionOrder()">Complete Order</button>
                <div id="completionError" class="error"></div>
                <div id="completionSuccess" class="success" style="display: none;"></div>
            </div>

            <div class="card">
                <h3>Add Finished Goods to Inventory</h3>
                <div class="form-group">
                    <label for="productName">Product Name</label>
                    <input type="text" id="productName" placeholder="e.g., Men's Cotton Shirt" required>
                </div>
                <div class="form-group">
                    <label for="productType">Product Type</label>
                    <input type="text" id="productType" placeholder="e.g., Polo Shirt" required>
                </div>
                <div class="form-group">
                    <label for="quantity">Quantity</label>
                    <input type="number" id="quantity" min="1" required>
                </div>
                <div class="form-group">
                    <label for="unitCost">Unit Cost ($)</label>
                    <input type="number" id="unitCost" min="0" step="0.01" required>
                </div>
                <div class="form-group">
                    <label for="sellingPrice">Selling Price ($)</label>
                    <input type="number" id="sellingPrice" min="0" step="0.01" required>
                </div>
                <div class="form-group">
                    <label for="location">Current Location</label>
                    <div class="location-selector">
                        <div class="location-option active" data-location="finished-goods">Finished Goods Warehouse</div>
                        <div class="location-option" data-location="packing">Packing Area</div>
                        <div class="location-option" data-location="shipping">Shipping Dock</div>
                        <div class="location-option" data-location="other">Other</div>
                    </div>
                </div>
                <div class="form-group" id="otherLocationGroup" style="display: none;">
                    <label for="otherLocation">Location</label>
                    <input type="text" id="otherLocation" placeholder="Specify location">
                </div>
                <div class="form-group">
                    <label for="batchNumber">Batch Number</label>
                    <input type="text" id="batchNumber" placeholder="Optional">
                </div>
                <div class="form-group">
                    <label for="expiryDate">Expiry Date</label>
                    <input type="date" id="expiryDate" placeholder="Optional">
                </div>
                <button onclick="addFinishedGoods()">Add to Inventory</button>
                <div id="addError" class="error"></div>
                <div id="addSuccess" class="success" style="display: none;"></div>
            </div>

            <div class="card">
                <h3>Finished Goods Inventory</h3>
                <div class="form-group">
                    <label for="finishedSearch">Search Finished Goods</label>
                    <input type="text" id="finishedSearch" placeholder="Search by product or batch">
                </div>
                <div class="form-group">
                    <label>Filter by:</label>
                    <select id="finishedFilter">
                        <option value="all">All Products</option>
                        <option value="location">By Location</option>
                        <option value="batch">By Batch</option>
                        <option value="low-stock">Low Stock</option>
                    </select>
                </div>
                <table id="finishedGoodsTable">
                    <thead>
                        <tr>
                            <th>Product</th>
                            <th>Type</th>
                            <th>Quantity</th>
                            <th>Unit Cost</th>
                            <th>Total Value</th>
                            <th>Selling Price</th>
                            <th>Location</th>
                            <th>Batch</th>
                            <th>Expiry</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody id="finishedGoodsBody">
                        <!-- Finished goods will be rendered here -->
                    </tbody>
                </table>
            </div>

            <div class="card">
                <h3>Inventory Movement</h3>
                <div class="form-group">
                    <label for="movementType">Movement Type</label>
                    <select id="movementType" required>
                        <option value="transfer">Transfer Between Locations</option>
                        <option value="sale">Sale to Customer</option>
                        <option value="damage">Damage/Write-off</option>
                        <option value="return">Return from Customer</option>
                    </select>
                </div>
                <div class="form-group">
                    <label for="movementProduct">Product</label>
                    <select id="movementProduct" required>
                        <option value="" selected disabled>Select product</option>
                        <!-- Products will be populated here -->
                    </select>
                </div>
                <div class="form-group">
                    <label for="movementQuantity">Quantity</label>
                    <input type="number" id="movementQuantity" min="1" required>
                </div>
                <div class="form-group" id="movementLocationGroup" style="display: none;">
                    <label for="movementFromLocation">From Location</label>
                    <select id="movementFromLocation" required>
                        <option value="" selected disabled>Select location</option>
                        <!-- Locations will be populated here -->
                    </select>
                </div>
                <div class="form-group" id="movementToLocationGroup" style="display: none;">
                    <label for="movementToLocation">To Location</label>
                    <select id="movementToLocation" required>
                        <option value="" selected disabled>Select location</option>
                        <!-- Locations will be populated here -->
                    </select>
                </div>
                <div class="form-group" id="movementCustomerGroup" style="display: none;">
                    <label for="movementCustomer">Customer</label>
                    <input type="text" id="movementCustomer" placeholder="Customer name">
                </div>
                <div class="form-group">
                    <label for="movementNotes">Notes</label>
                    <textarea id="movementNotes" rows="3" placeholder="Reason for movement"></textarea>
                </div>
                <button onclick="recordInventoryMovement()">Record Movement</button>
                <div id="movementError" class="error"></div>
                <div id="movementSuccess" class="success" style="display: none;"></div>
            </div>

            <div class="card">
                <h3>Stock Valuation</h3>
                <div class
