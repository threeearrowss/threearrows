// Reports Module - Complete Implementation
function initReportsModule() {
    // Set up reports tab content
    const reportsTab = document.getElementById('reports');
    if (reportsTab) {
        reportsTab.innerHTML = `
            <div class="card">
                <h3>Generate Report</h3>
                <div class="form-group">
                    <label for="reportType">Report Type</label>
                    <select id="reportType" required>
                        <option value="inventory-summary">Inventory Summary</option>
                        <option value="material-usage">Material Usage Report</option>
                        <option value="production-status">Production Status</option>
                        <option value="financial-summary">Financial Summary</option>
                        <option value="wip-analysis">Work in Progress Analysis</option>
                        <option value="location-report">Location Distribution</option>
                        <option value="custom">Custom Report</option>
                    </select>
                </div>

                <div id="reportOptions" style="margin-top: 20px;">
                    <!-- Report options will be shown here -->
                </div>

                <div class="form-group">
                    <label for="reportDateRange">Date Range</label>
                    <div style="display: flex; gap: 10px;">
                        <input type="date" id="reportStartDate" placeholder="Start Date">
                        <input type="date" id="reportEndDate" placeholder="End Date">
                    </div>
                </div>

                <div class="form-group">
                    <button onclick="generateReport()">Generate Report</button>
                    <button onclick="exportReport()" id="exportButton" style="display: none;">Export Report</button>
                </div>

                <div id="reportError" class="error"></div>
                <div id="reportSuccess" class="success" style="display: none;"></div>
            </div>

            <div class="card" id="reportOutputContainer" style="display: none;">
                <h3 id="reportTitle">Report Title</h3>
                <div id="reportContent">
                    <!-- Report content will be shown here -->
                </div>
            </div>
        `;

        // Set up report type change handler
        document.getElementById('reportType').addEventListener('change', function() {
            showReportOptions(this.value);
        });

        // Set default dates
        const today = new Date();
        const startDate = new Date(today.getFullYear(), today.getMonth(), 1);
        const endDate = today;

        document.getElementById('reportStartDate').value = startDate.toISOString().split('T')[0];
        document.getElementById('reportEndDate').value = endDate.toISOString().split('T')[0];
    }
}

function showReportOptions(reportType) {
    const optionsContainer = document.getElementById('reportOptions');
    optionsContainer.innerHTML = '';

    switch(reportType) {
        case 'inventory-summary':
            optionsContainer.innerHTML = `
                <div class="form-group">
                    <label>
                        <input type="checkbox" id="includeWIP" checked> Include Work in Progress
                    </label>
                </div>
                <div class="form-group">
                    <label>
                        <input type="checkbox" id="includeFinished" checked> Include Finished Goods
                    </label>
                </div>
                <div class="form-group">
                    <label>
                        <input type="checkbox" id="showLocations" checked> Show by Location
                    </label>
                </div>
            `;
            break;

        case 'material-usage':
            optionsContainer.innerHTML = `
                <div class="form-group">
                    <label for="materialTypeFilter">Filter by Material Type</label>
                    <select id="materialTypeFilter">
                        <option value="all">All Types</option>
                        <option value="fabric">Fabric</option>
                        <option value="thread">Thread</option>
                        <option value="buttons">Buttons</option>
                        <option value="zippers">Zippers</option>
                        <option value="accessories">Accessories</option>
                    </select>
                </div>
                <div class="form-group">
                    <label for="usageThreshold">Show only materials used in last</label>
                    <select id="usageThreshold">
                        <option value="30">30 days</option>
                        <option value="60">60 days</option>
                        <option value="90">90 days</option>
                        <option value="180">180 days</option>
                        <option value="0">All time</option>
                    </select>
                </div>
            `;
            break;

        case 'production-status':
            optionsContainer.innerHTML = `
                <div class="form-group">
                    <label for="productionStageFilter">Filter by Stage</label>
                    <select id="productionStageFilter">
                        <option value="all">All Stages</option>
                        <option value="cutting">Cutting</option>
                        <option value="sewing">Sewing</option>
                        <option value="finishing">Finishing</option>
                        <option value="packing">Packing</option>
                        <option value="completed">Completed</option>
                    </select>
                </div>
                <div class="form-group">
                    <label>
                        <input type="checkbox" id="showDelays" checked> Show delayed orders
                    </label>
                </div>
            `;
            break;

        case 'financial-summary':
            optionsContainer.innerHTML = `
                <div class="form-group">
                    <label for="accountTypeFilter">Filter by Account Type</label>
                    <select id="accountTypeFilter">
                        <option value="all">All Accounts</option>
                        <option value="Income">Income</option>
                        <option value="Expense">Expense</option>
                        <option value="Purchase">Purchases</option>
                        <option value="Sale">Sales</option>
                    </select>
                </div>
                <div class="form-group">
                    <label for="financialView">View as</label>
                    <select id="financialView">
                        <option value="summary">Summary</option>
                        <option value="detailed">Detailed</option>
                        <option value="comparison">Comparison with Previous Period</option>
                    </select>
                </div>
            `;
            break;

        case 'wip-analysis':
            optionsContainer.innerHTML = `
                <div class="form-group">
                    <label for="wipStageFilter">Filter by Stage</label>
                    <select id="wipStageFilter">
                        <option value="all">All Stages</option>
                        <option value="cutting">Cutting</option>
                        <option value="sewing">Sewing</option>
                        <option value="finishing">Finishing</option>
                        <option value="packing">Packing</option>
                    </select>
                </div>
                <div class="form-group">
                    <label for="wipTimeFilter">Show WIP older than</label>
                    <select id="wipTimeFilter">
                        <option value="3">3 days</option>
                        <option value="7">7 days</option>
                        <option value="14">14 days</option>
                        <option value="30">30 days</option>
                        <option value="0">All</option>
                    </select>
                </div>
            `;
            break;

        case 'location-report':
            optionsContainer.innerHTML = `
                <div class="form-group">
                    <label for="locationType">Report Type</label>
                    <select id="locationType">
                        <option value="materials">Materials by Location</option>
                        <option value="wip">WIP by Location</option>
                        <option value="finished">Finished Goods by Location</option>
                        <option value="all">All Inventory by Location</option>
                    </select>
                </div>
                <div class="form-group">
                    <label>
                        <input type="checkbox" id="showQuantities" checked> Show quantities
                    </label>
                </div>
                <div class="form-group">
                    <label>
                        <input type="checkbox" id="showValues" checked> Show values
                    </label>
                </div>
            `;
            break;

        case 'custom':
            optionsContainer.innerHTML = `
                <div class="form-group">
                    <label for="customReportTitle">Report Title</label>
                    <input type="text" id="customReportTitle" placeholder="Give your report a title">
                </div>
                <div class="form-group">
                    <label>Select Data to Include</label>
                    <div style="margin-top: 10px;">
                        <div style="display: flex; flex-wrap: wrap; gap: 10px;">
                            <label><input type="checkbox" checked> Raw Materials</label>
                            <label><input type="checkbox" checked> Work in Progress</label>
                            <label><input type="checkbox" checked> Finished Goods</label>
                            <label><input type="checkbox"> Production Orders</label>
                            <label><input type="checkbox"> Financial Data</label>
                        </div>
                    </div>
                </div>
            `;
            break;
   
