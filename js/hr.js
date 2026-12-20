// HR Module - Complete Implementation
function initHRModule() {
    // Load all HR data
    loadHRData();

    // Set up HR tab content
    setupHRTab();

    // Set up event listeners for HR operations
    setupHREventListeners();

    // Initialize department structure
    initDepartmentStructure();
}

// Load all HR related data
function loadHRData() {
    // Load employees if not exists
    if (!localStorage.getItem('employees')) {
        const defaultEmployees = [
            {
                id: 'emp-001',
                firstName: 'Maria',
                lastName: 'Garcia',
                email: 'maria.garcia@factory.com',
                phone: '555-111-2222',
                hireDate: '2020-05-15',
                position: 'Production Manager',
                department: 'Production',
                status: 'Active',
                wageType: 'Salary',
                wageAmount: 5500,
                workSchedule: 'Full-time',
                skills: ['Production Management', 'Quality Control', 'Team Leadership'],
                notes: 'Experienced in garment manufacturing'
            },
            {
                id: 'emp-002',
                firstName: 'Carlos',
                lastName: 'Rodriguez',
                email: 'carlos.rodriguez@factory.com',
                phone: '555-333-4444',
                hireDate: '2019-11-20',
                position: 'Cutting Room Supervisor',
                department: 'Cutting',
                status: 'Active',
                wageType: 'Hourly',
                wageAmount: 18.50,
                workSchedule: 'Full-time',
                skills: ['Pattern Making', 'Fabric Cutting', 'Inventory Management'],
                notes: 'Specializes in intricate patterns'
            }
        ];
        localStorage.setItem('employees', JSON.stringify(defaultEmployees));
    }

    // Load departments if not exists
    if (!localStorage.getItem('departments')) {
        const defaultDepartments = [
            {
                id: 'dept-001',
                name: 'Production',
                manager: 'emp-001',
                headcount: 45,
                budget: 120000,
                description: 'Overall production management and coordination'
            },
            {
                id: 'dept-002',
                name: 'Cutting',
                manager: 'emp-002',
                headcount: 12,
                budget: 30000,
                description: 'Fabric cutting and preparation'
            },
            {
                id: 'dept-003',
                name: 'Sewing',
                manager: 'emp-003',
                headcount: 30,
                budget: 80000,
                description: 'Sewing and assembly operations'
            },
            {
                id: 'dept-004',
                name: 'Finishing',
                manager: 'emp-004',
                headcount: 8,
                budget: 25000,
                description: 'Final product finishing and quality checks'
            },
            {
                id: 'dept-005',
                name: 'HR',
                manager: 'emp-005',
                headcount: 3,
                budget: 40000,
                description: 'Human resources and employee management'
            }
        ];
        localStorage.setItem('departments', JSON.stringify(defaultDepartments));
    }

    // Load positions if not exists
    if (!localStorage.getItem('positions')) {
        const defaultPositions = [
            {
                id: 'pos-001',
                title: 'Production Manager',
                department: 'dept-001',
                salaryRange: { min: 5000, max: 6500 },
                hourlyRate: null,
                description: 'Oversees all production operations',
                requirements: ['5+ years experience', 'Production management certification']
            },
            {
                id: 'pos-002',
                title: 'Cutting Room Supervisor',
                department: 'dept-002',
                salaryRange: null,
                hourlyRate: 18.50,
                description: 'Manages fabric cutting operations',
                requirements: ['3+ years cutting experience', 'Pattern making skills']
            },
            {
                id: 'pos-003',
                title: 'Sewing Machine Operator',
                department: 'dept-003',
                salaryRange: null,
                hourlyRate: 15.00,
                description: 'Operates sewing machines',
                requirements: ['Basic sewing skills', 'Attention to detail']
            },
            {
                id: 'pos-004',
                title: 'Quality Control Inspector',
                department: 'dept-003',
                salaryRange: null,
                hourlyRate: 17.50,
                description: 'Performs quality inspections',
                requirements: ['Quality control training', 'Sharp eye for detail']
            }
        ];
        localStorage.setItem('positions', JSON.stringify(defaultPositions));
    }

    // Load attendance if not exists
    if (!localStorage.getItem('attendance')) {
        const defaultAttendance = [];
        localStorage.setItem('attendance', JSON.stringify(defaultAttendance));
    }

    // Load training programs if not exists
    if (!localStorage.getItem('trainingPrograms')) {
        const defaultTraining = [
            {
                id: 'train-001',
                title: 'Sewing Machine Operation',
                description: 'Basic to advanced sewing machine techniques',
                duration: '40 hours',
                instructor: 'Maria Garcia',
                nextSession: '2026-01-15',
                capacity: 20,
                enrolled: 0
            },
            {
                id: 'train-002',
                title: 'Quality Control Certification',
                description: 'Comprehensive quality inspection training',
                duration: '80 hours',
                instructor: 'Carlos Rodriguez',
                nextSession: '2026-02-01',
                capacity: 15,
                enrolled: 0
            }
        ];
        localStorage.setItem('trainingPrograms', JSON.stringify(defaultTraining));
    }

    // Load all HR data
    const employees = JSON.parse(localStorage.getItem('employees'));
    const departments = JSON.parse(localStorage.getItem('departments'));
    const positions = JSON.parse(localStorage.getItem('positions'));
    const attendance = JSON.parse(localStorage.getItem('attendance'));
    const trainingPrograms = JSON.parse(localStorage.getItem('trainingPrograms'));

    renderEmployees(employees);
    renderDepartments(departments);
    renderPositions(positions);
    renderAttendance(attendance);
    renderTrainingPrograms(trainingPrograms);
}

// Set up the HR tab HTML
function setupHRTab() {
    const hrTab = document.getElementById('hr');
    if (!hrTab) {
        // Create new tab if it doesn't exist
        const tabs = document.querySelector('.tabs');
        const tab = document.createElement('div');
        tab.className = 'tab';
        tab.dataset.tab = 'hr';
        tab.textContent = 'Human Resources';
        tab.addEventListener('click', function() {
            document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
            document.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));
            this.classList.add('active');
            document.getElementById('hr').classList.add('active');
        });
        tabs.appendChild(tab);

        // Create tab content
        const tabContent = document.createElement('div');
        tabContent.className = 'tab-content';
        tabContent.id = 'hr';
        document.querySelector('.container').appendChild(tabContent);
    }

    const tabContent = document.getElementById('hr');
    tabContent.innerHTML = `
        <div class="card">
            <h3>Employee Management</h3>
            <div class="form-group">
                <label for="employeeSearch">Search Employees</label>
                <input type="text" id="employeeSearch" placeholder="Search by name or position">
            </div>
            <div class="form-group">
                <label for="departmentFilter">Filter by Department</label>
                <select id="departmentFilter">
                    <option value="all">All Departments</option>
                    <!-- Departments will be populated here -->
                </select>
            </div>
            <div class="form-group">
                <label for="statusFilter">Filter by Status</label>
                <select id="statusFilter">
                    <option value="all">All Statuses</option>
                    <option value="Active">Active</option>
                    <option value="On Leave">On Leave</option>
                    <option value="Terminated">Terminated</option>
                </select>
            </div>
            <table id="employeesTable">
                <thead>
                    <tr>
                        <th>ID</th>
                        <th>Name</th>
                        <th>Position</th>
                        <th>Department</th>
                        <th>Status</th>
                        <th>Hire Date</th>
                        <th>Wage Type</th>
                        <th>Actions</th>
                    </tr>
                </thead>
