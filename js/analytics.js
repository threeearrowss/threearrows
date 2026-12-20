// Analytics Module - Complete Implementation
function initAnalyticsModule() {
    // Load all analytics data
    loadAnalyticsData();

    // Set up analytics tab content
    setupAnalyticsTab();

    // Set up event listeners for analytics operations
    setupAnalyticsEventListeners();

    // Initialize dashboard charts
    initDashboardCharts();
}

// Load all analytics related data
function loadAnalyticsData() {
    // Load performance metrics if not exists
    if (!localStorage.getItem('performanceMetrics')) {
        const defaultMetrics = {
            production: {
                totalItemsProduced: 0,
                dailyAverage: 0,
                monthlyTrend: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
                efficiency: 0
            },
            quality: {
                passRate: 0,
                defectRate: 0,
                reworkRate: 0,
                qualityIssues: []
            },
            inventory: {
                turnoverRatio: 0,
                stockValue: 0,
                lowStockItems: [],
                obsoleteItems: []
            },
            financial: {
                revenue: 0,
                costOfGoods: 0,
                grossProfit: 0,
                profitMargin: 0,
                expenses: []
            },
            labor: {
                productivity: 0,
                overtimeHours: 0,
                absenteeismRate: 0
            }
        };
        localStorage.setItem('performanceMetrics', JSON.stringify(defaultMetrics));
    }

    // Load KPIs if not exists
    if (!localStorage.getItem('kpis')) {
        const defaultKPIs = [
            {
                id: 'kpi-001',
                name: 'Production Output',
                target: 500,
                current: 0,
                trend: 'increasing',
                description: 'Number of garments produced per day',
                unit: 'units/day'
            },
            {
                id: 'kpi-002',
                name: 'Quality Pass Rate',
                target: 99.5,
                current: 0,
                trend: 'stable',
                description: 'Percentage of products passing quality control',
                unit: '%'
            },
            {
                id: 'kpi-003',
                name: 'Inventory Turnover',
                target: 6,
                current: 0,
                trend: 'decreasing',
                description: 'Number of times inventory is sold/replaced',
                unit: 'times/year'
            },
            {
                id: 'kpi-004',
                name: 'Labor Productivity',
                target: 12,
                current: 0,
                trend: 'increasing',
                description: 'Units produced per labor hour',
                unit: 'units/hour'
            },
            {
                id: 'kpi-005',
                name: 'Gross Profit Margin',
                target: 35,
                current: 0,
                trend: 'stable',
                description: 'Percentage of revenue remaining after COGS',
                unit: '%'
            }
        ];
        localStorage.setItem('kpis', JSON.stringify(defaultKPIs));
    }

    // Load reports if not exists
    if (!localStorage.getItem('reports')) {
        const defaultReports = [];
        localStorage.setItem('reports', JSON.stringify(defaultReports));
    }

    // Update metrics from other modules
    updatePerformanceMetrics();

    // Load all analytics data
    const performanceMetrics = JSON.parse(localStorage.getItem('performanceMetrics'));
    const kpis = JSON.parse(localStorage.getItem('kpis'));
    const reports = JSON.parse(localStorage.getItem('reports'));

    renderPerformanceMetrics(performanceMetrics);
    renderKPIs(kpis);
    renderReports(reports);
}

// Update performance metrics from other modules
function updatePerformanceMetrics() {
    // Get current data from all modules
    const productionOrders = JSON.parse(localStorage.getItem('productionOrders')) || [];
    const wipItems = JSON.parse(localStorage.getItem('wipItems')) || [];
    const finishedGoods = JSON.parse(localStorage.getItem('finishedGoods')) || [];
    const qualityRecords = JSON.parse(localStorage.getItem('qualityRecords')) || [];
    const rawMaterials = JSON.parse(localStorage.getItem('rawMaterials')) || [];
    const employees = JSON.parse(localStorage.getItem('employees')) || [];
    const attendance = JSON.parse(localStorage.getItem('attendance')) || [];
    const vouchers = JSON.parse(localStorage.getItem('vouchers')) || [];

    // Calculate production metrics
    const completedOrders = productionOrders.filter(o => o.status === 'completed');
    const today = new Date();
    const startOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);

    const metrics = {
        production: {
            totalItemsProduced: completedOrders.reduce((sum, order) => sum + order.quantity, 0),
            dailyAverage: completedOrders.length > 0 ?
                Math.round(completedOrders.reduce((sum, order) => sum + order.quantity, 0) /
                          (completedOrders.length * 30)) : 0,
            monthlyTrend: Array(12).fill(0), // Placeholder - would calculate from history
            efficiency: wipItems.length > 0 ?
                Math.round((completedOrders.reduce((sum, order) => sum + order.quantity, 0) /
                          (wipItems.reduce((sum, item) => sum + item.quantity, 0) + 1)) * 100) : 0
        },
        quality: {
            passRate: qualityRecords.length > 0 ?
                Math.round(qualityRecords.filter(r => r.status === 'passed').length /
                          qualityRecords.length * 100) : 0,
            defectRate: qualityRecords.length > 0 ?
                Math.round(qualityRecords.filter(r => r.status === 'failed').length /
                          qualityRecords.length * 100) : 0,
            reworkRate: qualityRecords.length > 0 ?
                Math.round(qualityRecords.filter(r => r.status === 'rework').length /
                          qualityRecords.length * 100) : 0,
            qualityIssues: qualityRecords.filter(r => r.status !== 'passed').slice(0, 5)
        },
        inventory: {
            turnoverRatio: rawMaterials.length > 0 ?
                Math.round((finishedGoods.reduce((sum, item) => sum + item.quantity, 0) /
                          (rawMaterials.reduce((sum, item) => sum + item.quantity, 0) / 12))) : 0,
            stockValue: rawMaterials.reduce((sum, item) => sum + (item.quantity * item.costPerUnit), 0) +
                        finishedGoods.reduce((sum, item) => sum + (item.quantity * item.unitCost), 0),
            lowStockItems: rawMaterials.filter(m => m.quantity < m.reorderLevel).slice(0, 5),
            obsoleteItems: [] // Would calculate from expiration dates
        },
        financial: {
            revenue: vouchers.filter(v => v.type === 'Sale').reduce((sum, voucher) =>
                sum + voucher.entries.filter(e => e.accountType === 'Revenue').reduce((s, entry) => s + entry.amount, 0), 0),
            costOfGoods: vouchers.filter(v => v.type === 'Purchase').reduce((sum, voucher) =>
                sum + voucher.entries.filter(e => e.accountType === 'Cost of Goods Sold').reduce((s, entry) => s + entry.amount, 0), 0),
            grossProfit: 0, // Calculated below
            profitMargin: 0, // Calculated below
            expenses: vouchers.filter(v => v.type === 'Expense').slice(0, 5)
        },
        labor: {
            productivity: employees.length > 0 ?
                Math.round(completedOrders.reduce((sum, order) => sum + order.quantity, 0) /
                          (employees.reduce((sum, emp) => sum + (emp.workSchedule === 'Full-time' ? 40 : 20), 0) / 30)) : 0,
            overtimeHours: attendance.filter(a => a.overtime > 0).reduce((sum, a) => sum + a.overtime, 0),
            absenteeismRate: attendance.length > 0 ?
                Math.round(attendance.filter(a => a.status === 'Absent').length /
                          attendance.length * 100) : 0
        }
    };

    // Calculate derived financial metrics
    const totalRevenue = metrics.financial.revenue;
    const totalCOGS = metrics.financial.costOfGoods;
    metrics.financial.grossProfit = totalRevenue - totalCOGS;
    metrics.financial.profitMargin = totalRevenue > 0 ?
        Math.round((metrics.financial.grossProfit / totalRevenue) * 100) : 0;

    // Save updated metrics
    const existingMetrics = JSON.parse(localStorage.getItem('performanceMetrics')) || {};
    localStorage.setItem('performanceMetrics', JSON.stringify({...existingMetrics, ...metrics}));
}

// Set up the analytics tab HTML
function setupAnalyticsTab() {
    const analyticsTab = document.getElementById('analytics');
    if (!analyticsTab) {
        // Create new tab if it doesn't exist
        const tabs = document.querySelector('.tabs
