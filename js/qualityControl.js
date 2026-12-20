// Quality Control Module - Complete Implementation
function initQualityControlModule() {
    // Load all quality control data
    loadQualityControlData();

    // Set up quality control tab content
    setupQualityControlTab();

    // Set up event listeners for quality control operations
    setupQualityControlEventListeners();

    // Initialize quality standards
    initQualityStandards();
}

// Load all quality control related data
function loadQualityControlData() {
    // Load quality control records if not exists
    if (!localStorage.getItem('qualityRecords')) {
        localStorage.setItem('qualityRecords', JSON.stringify([]));
    }

    // Load quality standards if not exists
    if (!localStorage.getItem('qualityStandards')) {
        const defaultStandards = [
            {
                id: 'std-001',
                name: 'Fabric Inspection',
                description: 'Visual inspection for defects, stains, and proper dyeing',
                criteria: [
                    { id: 'crit-001', name: 'No visible stains', passFail: true, weight: 30 },
                    { id: 'crit-002', name: 'No holes or tears', passFail: true, weight: 30 },
                    { id: 'crit-003', name: 'Color consistency', passFail: true, weight: 20 },
                    { id: 'crit-004', name: 'Proper fabric weight', numeric: true, min: 150, max: 200, weight: 20 }
                ],
                inspector: 'Quality Team',
                lastUpdated: new Date().toISOString()
            },
            {
                id: 'std-002',
                name: 'Sewing Inspection',
                description: 'Check stitching quality and construction',
                criteria: [
                    { id: 'crit-005', name: 'Stitch density (stitches per inch)', numeric: true, min: 8, max: 12, weight: 40 },
                    { id: 'crit-006', name: 'No loose threads', passFail: true, weight: 20 },
                    { id: 'crit-007', name: 'Button attachment secure', passFail: true, weight: 20 },
                    { id: 'crit-008', name: 'Zippers functional', passFail: true, weight: 20 }
                ],
                inspector: 'Sewing Quality Team',
                lastUpdated: new Date().toISOString()
            }
        ];
        localStorage.setItem('qualityStandards', JSON.stringify(defaultStandards));
    }

    // Load quality records
    const qualityRecords = JSON.parse(localStorage.getItem('qualityRecords')) || [];
    renderQualityRecords(qualityRecords);

    // Load quality standards
    const qualityStandards = JSON.parse(localStorage.getItem('qualityStandards'));
    renderQualityStandards(qualityStandards);

    // Load production orders (for QC checks)
    const productionOrders = JSON.parse(localStorage.getItem('productionOrders')) || [];
    renderProductionOrders(productionOrders);
}

// Set up the quality control tab HTML
function setupQualityControlTab() {
    const qualityControlTab = document.getElementById('quality-control');
    if (!qualityControlTab) {
        // Create new tab if it doesn't exist
        const tabs = document.querySelector('.tabs');
        const tab = document.createElement('div');
        tab.className = 'tab';
        tab.dataset.tab = 'quality-control';
        tab.textContent = 'Quality Control';
        tab.addEventListener('click', function() {
            document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
            document.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));
            this.classList.add('active');
            document.getElementById('quality-control').classList.add('active');
        });
        tabs.appendChild(tab);

        // Create tab content
        const tabContent = document.createElement('div');
        tabContent.className = 'tab-content';
        tabContent.id = 'quality-control';
        document.querySelector('.container').appendChild(tabContent);
    }

    const tabContent = document.getElementById('quality-control');
    tabContent.innerHTML = `
        <div class="card">
            <h3>Create Quality Inspection</h3>
            <div class="form-group">
                <label for="qcOrderSelect">Production Order</label>
                <select id="qcOrderSelect" required>
                    <option value="" selected disabled>Select order</option>
                    <!-- Production orders will be populated here -->
                </select>
            </div>
            <div class="form-group">
                <label for="qcStage">Inspection Stage</label>
                <select id="qcStage" required>
                    <option value="fabric">Fabric Inspection</option>
                    <option value="cutting">Cutting Inspection</option>
                    <option value="sewing">Sewing Inspection</option>
                    <option value="finishing">Finishing Inspection</option>
                    <option value="final">Final Inspection</option>
                </select>
            </div>
            <div class="form-group">
                <label for="qcStandard">Quality Standard</label>
                <select id="qcStandard" required>
                    <option value="" selected disabled>Select standard</option>
                    <!-- Quality standards will be populated here -->
                </select>
            </div>
            <div class="form-group">
                <label for="qcDate">Inspection Date</label>
                <input type="date" id="qcDate" value="${new Date().toISOString().split('T')[0]}" required>
            </div>
            <div class="form-group">
                <label for="qcInspector">Inspector</label>
                <input type="text" id="qcInspector" placeholder="Inspector name" required>
            </div>
            <div class="form-group">
                <label for="qcSampleSize">Sample Size</label>
                <input type="number" id="qcSampleSize" min="1" placeholder="Number of items inspected" required>
            </div>

            <h4>Inspection Results</h4>
            <div id="qcResultsContainer">
                <!-- Inspection results will be shown here -->
            </div>

            <div style="margin-top: 20px;">
                <button onclick="initiateQualityInspection()">Start Inspection</button>
            </div>
            <div id="qcError" class="error"></div>
            <div id="qcSuccess" class="success" style="display: none;"></div>
        </div>

        <div class="card">
            <h3>Quality Inspection Records</h3>
            <div class="form-group">
                <label for="qcSearch">Search Records</label>
                <input type="text" id="qcSearch" placeholder="Search by order or inspector">
            </div>
            <div class="form-group">
                <label for="qcStageFilter">Filter by Stage</label>
                <select id="qcStageFilter">
                    <option value="all">All Stages</option>
                    <option value="fabric">Fabric</option>
                    <option value="cutting">Cutting</option>
                    <option value="sewing">Sewing</option>
                    <option value="finishing">Finishing</option>
                    <option value="final">Final</option>
                </select>
            </div>
            <div class="form-group">
                <label for="qcDateRange">Date Range</label>
                <div style="display: flex; gap: 10px;">
                    <input type="date" id="qcStartDate" placeholder="Start Date">
                    <input type="date" id="qcEndDate" placeholder="End Date">
                </div>
            </div>
            <table id="qualityRecordsTable">
                <thead>
                    <tr>
                        <th>Record ID</th>
                        <th>Order</th>
                        <th>Stage</th>
                        <th>Date</th>
                        <th>Inspector</th>
                        <th>Status</th>
                        <th>Pass Rate</th>
                        <th>Actions</th>
                    </tr>
                </thead>
                <tbody id="qualityRecordsBody">
                    <!-- Quality records will be rendered here -->
                </tbody>
            </table>
        </div>

        <div class="card">
            <h3>Review Inspection Results</h3>
            <div class="form-group">
                <label for="reviewRecordSelect">Select Record</label>
                <select id="reviewRecordSelect" required>
                    <option value="" selected disabled>Select record</option>
                    <!-- Quality records will be populated here -->
                </select>
            </div>
            <div id="reviewResultsContainer">
                <!-- Review results will be shown here -->
            </div>
            <div class="form-group">
                <label for="reviewStatus">Final Status</label>
                <select id="reviewStatus" required>
                    <option value="" selected disabled>Select status</option>
                    <option value="passed">Passed</option>
                    <option value="failed">Failed</option>
                    <option value="rework">Requires Rework</option>
                    <option value="sc
