// Production Module - Complete Implementation
function initProductionModule() {
    // Load and render production data
    loadProductionData();

    // Set up production tab content
    setupProductionTab();

    // Set up event listeners for production workflow
    setupProductionWorkflow();
}

// Load and render all production-related data
function loadProductionData() {
    // Load production orders
    const productionOrders = JSON.parse(localStorage.getItem('productionOrders')) || [];
    renderProductionOrders(productionOrders);

    // Load WIP items
    const wipItems = JSON.parse(localStorage.getItem('wipItems')) || [];
    renderWIPItems(wipItems);

    // Load finished goods
    const finishedGoods = JSON.parse(localStorage.getItem('finishedGoods')) || [];
    renderFinishedGoods(finishedGoods);
}

// Set up the production tab HTML
function setupProductionTab() {
    const productionTab = document.getElementById('production');
    if (productionTab) {
        productionTab.innerHTML = `
            <div class="card">
                <h3>Create New Production Order</h3>
                <div class="form-group">
                    <label for="orderName">Order Name</label>
                    <input type="text" id="orderName" placeholder="e.g., Summer Collection 2024" required>
                </div>
                <div class="form-group">
                    <label for="productDescription">Product Description</label>
                    <input type="text" id="productDescription" placeholder="e.g., Men's Cotton Polo Shirt" required>
                </div>
                <div class="form-group">
                    <label for="quantity">Quantity</label>
                    <input type="number" id="quantity" min="1" placeholder="Number of items" required>
                </div>
                <div class="form-group">
                    <label for="expectedCompletion">Expected Completion Date</label>
                    <input type="date" id="expectedCompletion" required>
                </div>
                <div class="form-group">
                    <label for="customer">Customer/Client</label>
                    <input type="text" id="customer" placeholder="Optional">
                </div>
                <div class="form-group">
                    <label for="notes">Notes</label>
                    <textarea id="notes" rows="3" placeholder="Special instructions or requirements"></textarea>
                </div>

                <h4>Material Requirements</h4>
                <div id="materialRequirementsContainer">
                    <!-- Material requirements will be added here -->
                </div>
                <button type="button" onclick="addMaterialRequirement()">Add Material Requirement</button>

                <div style="margin-top: 20px;">
                    <button onclick="createProductionOrder()">Create Order</button>
                    <button type="button" onclick="loadSampleOrder()">Load Sample Order</button>
                </div>
                <div id="productionError" class="error"></div>
            </div>

            <div class="card">
                <h3>Production Orders Overview</h3>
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
                            <th>Actual Completion</th>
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
                <div class="form-group">
                    <label for="wipSearch">Search WIP</label>
                    <input type="text" id="wipSearch" placeholder="Search by order or product">
                </div>
                <table id="wipTable">
                    <thead>
                        <tr>
                            <th>Order ID</th>
                            <th>Product</th>
                            <th>Quantity</th>
                            <th>Current Stage</th>
                            <th>Progress</th>
                            <th>Started</th>
                            <th>Expected Completion</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody id="wipBody">
                        <!-- WIP items will be rendered here -->
                    </tbody>
                </table>
            </div>

            <div class="card">
                <h3>Production Workflow</h3>
                <div id="workflowProgress">
                    <!-- Workflow progress will be shown here -->
                </div>
            </div>
        `;

        // Set up search functionality
        document.getElementById('orderSearch').addEventListener('input', function() {
            filterProductionOrders(this.value);
        });

        document.getElementById('wipSearch').addEventListener('input', function() {
            filterWIPItems(this.value);
        });

        // Initialize material requirements section
        initMaterialRequirements();
    }
}

// Initialize material requirements section
function initMaterialRequirements() {
    const container = document.getElementById('materialRequirementsContainer');
    container.innerHTML = `
        <div class="material-requirement" style="border: 1px solid #ddd; padding: 10px; margin-bottom: 10px; border-radius: 4px;">
            <div style="display: flex; gap: 10px; margin-bottom: 10px;">
                <select style="flex: 1;" required>
                    <option value="" selected disabled>Select Material</option>
                    <!-- Materials will be populated here -->
                </select>
                <input type="number" style="flex: 1;" min="0" step="0.01" placeholder="Quantity required" required>
                <input type="text" style="flex: 1;" placeholder="Unit (e.g., meters, grams)">
                <button type="button" class="delete-requirement" style="background: #e74c3c;">×</button>
            </div>
        </div>
    `;

    // Populate material dropdowns
    populateMaterialDropdowns();

    // Set up event listeners for material requirements
    setupMaterialRequirementListeners();
}

// Populate material dropdowns with available materials
function populateMaterialDropdowns() {
    const rawMaterials = JSON.parse(localStorage.getItem('rawMaterials')) || [];
    const materialDropdowns = document.querySelectorAll('.material-requirement select');

    materialDropdowns.forEach(dropdown => {
        dropdown.innerHTML = `
            <option value="" selected disabled>Select Material</option>
            ${rawMaterials.map(material =>
                `<option value="${material.id}">${material.name} (${material.type}) - ${material.quantity} available</option>`
            ).join('')}
        `;
    });
}

// Set up event listeners for material requirements
function setupMaterialRequirementListeners() {
    // Add new material requirement
    document.querySelector('button[onclick="addMaterialRequirement()"]').addEventListener('click', function() {
        addMaterialRequirement();
    });

    // Delete material requirement
    document.addEventListener('click', function(e) {
        if (e.target.classList.contains('delete-requirement')) {
            e.target.closest('.material-requirement').remove();
        }
    });
}

// Add a new material requirement field
function addMaterialRequirement() {
    const container = document.getElementById('materialRequirementsContainer');
    const newRequirement = document.createElement('div');
    newRequirement.className = 'material-requirement';
    newRequirement.innerHTML = `
        <div style="display: flex; gap: 10px; margin-bottom: 10px;">
            <select style="flex: 1;" required>
                <option value="" selected disabled>Select Material</option>
                <!-- Materials will be populated -->
            </select>
            <input type="number" style="flex: 1;" min="0" step="0.01" placeholder="Quantity required" required>
            <input type="text" style="flex: 1;" placeholder="Unit (e.g., meters, grams)">
            <button type="button" class="delete-requirement" style="background: #e74c3c;">×</button>
        </div>
    `;

    // Populate the new dropdown
    const dropdown = newRequirement.querySelector('select');
    const rawMaterials = JSON.parse(localStorage.getItem('rawMaterials')) || [];
    dropdown.innerHTML = `
        <option value="" selected disabled>Select Material</option>
        ${rawMaterials.map(material =>
            `<option value="${material.id}">${material.name} (${material.type}) - ${material.quantity} available</option>`
        ).join('')}
    `;

    container.appendChild(newRequirement);
}

// Create a new production order
function createProductionOrder() {
    const orderName = document.getElementById('orderName').value.trim();
    const productDescription = document.getElementById('productDescription').value.trim();
    const quantity = parseInt(document.getElementById('quantity').value);
    const expectedCompletion = document.getElementById
