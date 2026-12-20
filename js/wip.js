// WIP Module - Work in Progress Tracking
function initWIPModule() {
    // Load all WIP data
    loadWIPData();

    // Set up WIP tab content
    setupWIPTab();

    // Set up event listeners for WIP operations
    setupWIPEventListeners();

    // Initialize stage progress tracking
    initStageProgressTracking();
}

// Load all WIP-related data
function loadWIPData() {
    // Load production orders
    const productionOrders = JSON.parse(localStorage.getItem('productionOrders')) || [];
    renderProductionOrders(productionOrders);

    // Load WIP items
    const wipItems = JSON.parse(localStorage.getItem('wipItems')) || [];
    renderWIPItems(wipItems);

    // Load raw materials (for allocation)
    const rawMaterials = JSON.parse(localStorage.getItem('rawMaterials')) || [];
    renderRawMaterials(rawMaterials);
}

// Set up the WIP tab HTML
function setupWIPTab() {
    const wipTab = document.getElementById('production');
    if (wipTab) {
        // Add WIP section if not already present
        const existingWIP = wipTab.querySelector('#workInProgressSection');
        if (!existingWIP) {
            const wipSection = document.createElement('div');
            wipSection.id = 'workInProgressSection';
            wipSection.innerHTML = `
                <div class="card">
                    <h3>Work in Progress</h3>
                    <div class="form-group">
                        <label for="wipSearch">Search WIP Items</label>
                        <input type="text" id="wipSearch" placeholder="Search by order or product">
                    </div>

                    <div class="wip-filters" style="margin-bottom: 15px;">
                        <label>Filter by Stage:</label>
                        <select id="wipStageFilter">
                            <option value="all">All Stages</option>
                            <option value="cutting">Cutting</option>
                            <option value="sewing">Sewing</option>
                            <option value="finishing">Finishing</option>
                            <option value="packing">Packing</option>
                        </select>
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
                    <h3>Update WIP Status</h3>
                    <div class="form-group">
                        <label for="wipOrderSelect">Select Order</label>
                        <select id="wipOrderSelect" required>
                            <option value="" selected disabled>Select an order</option>
                            <!-- Orders will be populated here -->
                        </select>
                    </div>
                    <div class="form-group">
                        <label for="wipStageUpdate">Update to Stage</label>
                        <select id="wipStageUpdate" required>
                            <option value="" selected disabled>Select new stage</option>
                            <option value="cutting">Cutting</option>
                            <option value="sewing">Sewing</option>
                            <option value="finishing">Finishing</option>
                            <option value="packing">Packing</option>
                            <option value="completed">Completed</option>
                        </select>
                    </div>
                    <div class="form-group">
                        <label for="wipQuantityUpdate">Quantity Completed</label>
                        <input type="number" id="wipQuantityUpdate" min="1" placeholder="Number of items completed">
                    </div>
                    <div class="form-group">
                        <label for="wipNotes">Notes</label>
                        <textarea id="wipNotes" rows="3" placeholder="Any special notes about this update"></textarea>
                    </div>
                    <button onclick="updateWIPStatus()">Update Status</button>
                    <div id="wipUpdateError" class="error"></div>
                    <div id="wipUpdateSuccess" class="success" style="display: none;"></div>
                </div>

                <div class="card">
                    <h3>Allocate Materials to WIP</h3>
                    <div class="form-group">
                        <label for="wipAllocationOrder">Select Order</label>
                        <select id="wipAllocationOrder" required>
                            <option value="" selected disabled>Select an order</option>
                            <!-- Orders will be populated here -->
                        </select>
                    </div>
                    <div class="form-group">
                        <label for="wipAllocationMaterial">Select Material</label>
                        <select id="wipAllocationMaterial" required>
                            <option value="" selected disabled>Select material</option>
                            <!-- Materials will be populated here -->
                        </select>
                    </div>
                    <div class="form-group">
                        <label for="wipAllocationQuantity">Quantity to Allocate</label>
                        <input type="number" id="wipAllocationQuantity" min="0.01" step="0.01" required>
                    </div>
                    <div class="form-group">
                        <label for="wipAllocationUnit">Unit</label>
                        <input type="text" id="wipAllocationUnit" placeholder="e.g., meters, grams" required>
                    </div>
                    <button onclick="allocateMaterialToWIP()">Allocate Material</button>
                    <div id="allocationError" class="error"></div>
                    <div id="allocationSuccess" class="success" style="display: none;"></div>
                </div>

                <div class="card">
                    <h3>Production Stage Progress</h3>
                    <div id="stageProgressChart">
                        <!-- Progress chart will be shown here -->
                        <canvas id="progressCanvas" width="400" height="200"></canvas>
                    </div>
                </div>
            `;

            // Insert after production orders section
            const ordersSection = wipTab.querySelector('.card:nth-of-type(2)');
            if (ordersSection) {
                ordersSection.after(wipSection);
            } else {
                wipTab.appendChild(wipSection);
            }
        }

        // Populate dropdowns
        populateWIPDropdowns();

        // Set up search functionality
        document.getElementById('wipSearch').addEventListener('input', function() {
            filterWIPItems(this.value);
        });

        // Set up stage filter
        document.getElementById('wipStageFilter').addEventListener('change', function() {
            filterWIPByStage(this.value);
        });
    }
}

// Populate all dropdowns with current data
function populateWIPDropdowns() {
    // Populate order select dropdowns
    const productionOrders = JSON.parse(localStorage.getItem('productionOrders')) || [];
    const orderSelects = document.querySelectorAll('#wipOrderSelect, #wipAllocationOrder');

    orderSelects.forEach(select => {
        select.innerHTML = `
            <option value="" selected disabled>Select an order</option>
            ${productionOrders.map(order =>
                `<option value="${order.id}">${order.id} - ${order.productDescription}</option>`
            ).join('')}
        `;
    });

    // Populate material select dropdown
    const materialSelect = document.getElementById('wipAllocationMaterial');
    const rawMaterials = JSON.parse(localStorage.getItem('rawMaterials')) || [];
    materialSelect.innerHTML = `
        <option value="" selected disabled>Select material</option>
        ${rawMaterials.map(material =>
            `<option value="${material.id}">${material.name} (${material.type}) - ${material.quantity} available</option>`
        ).join('')}
    `;
}

// Set up event listeners for WIP operations
function setupWIPEventListeners() {
    // Update order select dropdowns when production orders change
    document.addEventListener('productionOrdersUpdated', function() {
        populateWIPDropdowns();
    });

    // Update material dropdown when raw materials change
    document.addEventListener('rawMaterialsUpdated', function() {
        const materialSelect = document.getElementById('wipAllocationMaterial');
        if (materialSelect) {
            const rawMaterials = JSON.parse(localStorage.getItem('rawMaterials')) || [];
            materialSelect.innerHTML = `
                <option value="" selected disabled>Select material</option>
                ${rawMaterials.map(material =>
                    `<option value="${material.id}">${material.name} (${material.type}) - ${material.quantity} available</option>`
                ).join('')}
            `;
        }
    });
}

// Initialize stage progress tracking
function initStageProgressTracking() {
    // Get all WIP items
    const wipItems = JSON.parse(localStorage.getItem('wipItems')) || [];

    // Calculate progress for each stage
    const stageCounts = {
        cutting: 0,
        sewing: 0,
        finishing: 0,
        packing: 0,
        completed: 0
