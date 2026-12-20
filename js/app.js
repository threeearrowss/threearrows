// Initialize the application
document.addEventListener('DOMContentLoaded', function() {
    // Load data from localStorage
    loadData();

    // Set up tab switching
    setupTabs();

    // Initialize all modules
    initAccountingModule();
    initInventoryModule();

    // Update dashboard summary
    updateDashboard();
});

// Set up tab functionality
function setupTabs() {
    const tabs = document.querySelectorAll('.tab');
    tabs.forEach(tab => {
        tab.addEventListener('click', function() {
            tabs.forEach(t => t.classList.remove('active'));
            document.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));

            this.classList.add('active');
            document.getElementById(this.dataset.tab).classList.add('active');
        });
    });
}

// Update dashboard summary
function updateDashboard() {
    const rawMaterials = JSON.parse(localStorage.getItem('rawMaterials')) || [];
    const wipItems = JSON.parse(localStorage.getItem('wipItems')) || [];
    const finishedGoods = JSON.parse(localStorage.getItem('finishedGoods')) || [];
    const productionOrders = JSON.parse(localStorage.getItem('productionOrders')) || [];

    document.getElementById('rawMaterialsCount').textContent = rawMaterials.length;
    document.getElementById('wipCount').textContent = wipItems.length;
    document.getElementById('finishedGoodsCount').textContent = finishedGoods.length;
    document.getElementById('productionOrdersCount').textContent = productionOrders.length;

    // Calculate total value (simplified)
    const totalValue = calculateTotalInventoryValue();
    document.getElementById('totalValue').textContent = `$${totalValue.toFixed(2)}`;
}

// Calculate total inventory value
function calculateTotalInventoryValue() {
    const rawMaterials = JSON.parse(localStorage.getItem('rawMaterials')) || [];
    const finishedGoods = JSON.parse(localStorage.getItem('finishedGoods')) || [];

    let total = 0;

    rawMaterials.forEach(item => {
        total += item.quantity * (item.costPerUnit || 0);
    });

    finishedGoods.forEach(item => {
        total += item.quantity * (item.costPerUnit || 0);
    });

    return total;
}

// Load all data from localStorage
function loadData() {
    // Initialize empty arrays if they don't exist
    if (!localStorage.getItem('vouchers')) {
        localStorage.setItem('vouchers', JSON.stringify([]));
    }
    if (!localStorage.getItem('rawMaterials')) {
        localStorage.setItem('rawMaterials', JSON.stringify([]));
    }
    if (!localStorage.getItem('wipItems')) {
        localStorage.setItem('wipItems', JSON.stringify([]));
    }
    if (!localStorage.getItem('finishedGoods')) {
        localStorage.setItem('finishedGoods', JSON.stringify([]));
    }
    if (!localStorage.getItem('productionOrders')) {
        localStorage.setItem('productionOrders', JSON.stringify([]));
    }
}
