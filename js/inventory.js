// Inventory Module - Complete Implementation
// Handles raw materials, production, WIP, and finished goods

// Initialize inventory module
function initInventoryModule() {
    // Load and render all inventory data
    loadAndRenderInventory();

    // Set up tab content for inventory sections
    setupInventoryTabs();
}

// Load all inventory data from localStorage and render UI
function loadAndRenderInventory() {
    // Load and render raw materials
    const rawMaterials = JSON.parse(localStorage.getItem('rawMaterials')) || [];
    renderRawMaterials(rawMaterials);

    // Load and render WIP items
    const wipItems = JSON.parse(localStorage.getItem('wipItems')) || [];
    renderWIPItems(wipItems);

    // Load and render finished goods
    const finishedGoods = JSON.parse(localStorage.getItem('finishedGoods')) || [];
    renderFinishedGoods(finishedGoods);

    // Load and render production orders
    const productionOrders = JSON.parse(localStorage.getItem('productionOrders')) || [];
    renderProductionOrders(productionOrders);
}

// Set up all inventory-related tabs
function setupInventoryTabs() {
    // Raw Materials Tab
    const rawMaterialsTab = document.getElementById('raw-materials');
    if (rawMaterialsTab) {
        rawMaterialsTab.innerHTML = `
            <div class="card">
                <h3>Add Raw Material</h3>
                <div class="form-group">
                    <label for="materialName">Material Name</label>
                    <input type="text" id="materialName" placeholder="e.g., Cotton Fabric" required>
                </div>
                <div class="form-group">
                    <label for="materialType">Type</label>
                    <select id="materialType" required>
                        <option value="fabric">Fabric</option>
                        <option value="thread">Thread</option>
                        <option value="buttons">Buttons</option>
                        <option value="zippers">Zippers</option>
                        <option value="labels">Labels</option>
                        <option value="accessories">Accessories</option>
                        <option value="other">Other</option>
                    </select>
                </div>
                <div class="form-group">
                    <label for="costPerUnit">Cost per Unit ($)</label>
                    <input type="number" id="costPerUnit" min="0" step="0.01" required>
                </div>
                <div class="form-group">
                    <label for="initialQuantity">Initial Quantity</label>
                    <input type="number" id="initialQuantity" min="0" required>
                </div>
                <div class="form-group">
                    <label>Current Location</label>
                    <div class="location-selector">
                        <div class="location-option active" data-location="warehouse">Warehouse</div>
                        <div class="location-option" data-location="cutting-room">Cutting Room</div>
                        <div class="location-option" data-location="sewing-floor">Sewing Floor</div>
                        <div class="location-option" data-location="finishing">Finishing</div>
                        <div class="location-option" data-location="packing">Packing Area</div>
                        <div class="location-option" data-location="other">Other</div>
                    </div>
                </div>
                <div class="form-group" id="otherLocationGroup" style="display: none;">
                    <label for="otherLocation">Location</label>
                    <input type="text" id="otherLocation" placeholder="Specify location">
                </div>
                <div class="form-group">
                    <label for="supplier">Supplier</label>
                    <input type="text" id="supplier" placeholder="Optional">
                </div>
                <div class="form-group">
                    <label for="batchNumber">Batch Number</label>
                    <input type="text" id="batchNumber" placeholder="Optional">
                </div>
                <button onclick="addRawMaterial()">Add Material</button>
                <div id="materialError" class="error"></div>
            </div>

            <div class="card">
                <h3>Raw Materials Inventory</h3>
                <div class="form-group">
                    <label for="materialSearch">Search Materials</label>
                    <input type="text" id="materialSearch" placeholder="Search by name or type">
                </div>
                <table id="rawMaterialsTable">
                    <thead>
                        <tr>
                            <th>Name</th>
                            <th>Type</th>
                            <th>Quantity</th>
                            <th>Unit Cost</th>
                            <th>Total Value</th>
                            <th>Location</th>
                            <th>Status</th>
                            <th>Supplier</th>
                            <th>Batch</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody id="rawMaterialsBody">
                        <!-- Materials will be rendered here -->
                    </tbody>
                </table>
            </div>
        `;

        // Set up location selector
        setupLocationSelector();

        // Set up search functionality
        document.getElementById('materialSearch').addEventListener('input', function() {
            filterRawMaterials(this.value);
        });
    }

    // Production Tab
    const productionTab = document.getElementById('production');
    if (productionTab) {
        productionTab.innerHTML = `
            <div class="card">
                <h3>Create Production Order</h3>
                <div class="form-group">
                    <label for="orderName">Order Name</label>
                    <input type="text" id="orderName" placeholder="e.g., Summer Shirts Batch 1" required>
                </div>
                <div class="form-group">
                    <label for="productType">Product Type</label>
                    <input type="text" id="productType" placeholder="e.g., Men's T-Shirt" required>
                </div>
                <div class="form-group">
                    <label for="quantity">Quantity</label>
                    <input type="number" id="quantity" min="1" required>
                </div>
                <div class="form-group">
                    <label for="expectedCompletion">Expected Completion</label>
                    <input type="date" id="expectedCompletion" required>
                </div>
                <div class="form-group">
                    <label for="customer">Customer/Client</label>
                    <input type="text" id="customer" placeholder="Optional">
                </div>
                <div class="form-group">
                    <label>Required Materials</label>
                    <div id="materialRequirements">
                        <!-- Material requirements will be added here -->
                    </div>
                    <button onclick="addMaterialRequirement()">Add Material Requirement</button>
                </div>
                <button onclick="createProductionOrder()">Create Order</button>
                <div id="orderError" class="error"></div>
            </div>

            <div class="card">
                <h3>Production Orders</h3>
                <div class="form-group">
                    <label for="orderSearch">Search Orders</label>
                    <input type="text" id="orderSearch" placeholder="Search by name or product">
                </div>
                <table id="productionOrdersTable">
                    <thead>
                        <tr>
                            <th>Order ID</th>
                            <th>Product</th>
                            <th>Quantity</th>
                            <th>Status</th>
                            <th>Current Stage</th>
                            <th>Expected Completion</th>
                            <th>Customer</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody id="productionOrdersBody">
                        <!-- Orders will be rendered here -->
                    </tbody>
                </table>
            </div>

            <div class="card">
                <h3>Work in Progress</h3>
                <table id="wipTable">
                    <thead>
                        <tr>
                            <th>Order ID</th>
                            <th>Product</th>
                            <th>Quantity</th>
                            <th>Current Stage</th>
                            <th>Progress</th>
                            <th>Started</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody id="wipBody">
                        <!-- WIP items will be rendered here -->
                    </tbody>
                </table>
            </div>
        `;

        // Set up search functionality
        document.getElementById('orderSearch').addEventListener('input', function() {
            filterProductionOrders(this.value);
        });

        // Set up material requirements section
        setupMaterialRequirements();
    }

    // Finished Goods Tab
    const finishedGoodsTab = document.getElementById('finished-goods');
    if (finishedGoodsTab) {
        finishedGoodsTab.innerHTML = `
            <div class="card">
                <h3>Add Finished Goods</h3>
                <div class="form-group">
                    <label for="finishedProduct">Product Name</label>
                    <input type="text" id="finishedProduct" required>
                </div>
                <div class="form-group">
                    <label for="finishedQuantity">Quantity</label>
                    <input type="number" id="finishedQuantity" min="1" required>
                </div>
                <div class="form-group">
                    <label for="finishedCost">Unit Cost ($)</label>
