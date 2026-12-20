// Initialize accounting module
function initAccountingModule() {
    // Load existing vouchers
    const vouchers = JSON.parse(localStorage.getItem('vouchers')) || [];
    renderVouchers(vouchers);

    // Set up event listeners for accounting tab
    const accountingTab = document.getElementById('accounting');
    if (accountingTab) {
        // Add voucher form (you'll need to add this HTML to your accounting tab)
        accountingTab.innerHTML = `
            <div class="card">
                <h3>Add Voucher</h3>
                <div class="form-group">
                    <label for="voucherType">Type</label>
                    <select id="voucherType">
                        <option value="Income">Income</option>
                        <
