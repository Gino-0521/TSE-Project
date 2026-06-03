let allRecords = [];
let adminRecords = [];
let employeeRecords = [];
let currentEditingRecordId = null;
let currentViewMode = 'both';
let currentTimePeriodFilter = 'all';

// Initialize the dashboard
async function initializeDashboard() {
    // Check if admin is logged in
    const adminId = sessionStorage.getItem('adminId');
    const adminName = sessionStorage.getItem('adminName');
    
    if (!adminId || !adminName) {
        window.location.href = 'admin-login.html';
        return;
    }
    
    // Display admin welcome message
    document.getElementById('adminWelcome').textContent = `Welcome, ${adminName}!`;
    
    // Load attendance records
    await loadAttendanceRecords();
}

// Load all attendance records from backend
async function loadAttendanceRecords() {
    try {
        const response = await fetch('/api/admin/attendance');
        const data = await response.json();
        
        allRecords = data;
        
        // Separate records by role
        adminRecords = allRecords.filter(record => {
            // Check if employee is an admin
            return record.employee_id && record.employee_id.includes('ADMIN');
        });
        employeeRecords = allRecords.filter(record => {
            return record.employee_id && !record.employee_id.includes('ADMIN');
        });
        
        displayRecords();
    } catch (error) {
        alert('❌ Failed to load records. Please refresh the page.');
        console.error('Error loading records:', error);
    }
}

// Display records in appropriate view mode
function displayRecords() {
    if (currentViewMode === 'both') {
        displayBothTables();
    } else if (currentViewMode === 'admin') {
        displayAdminOnlyTable();
    } else if (currentViewMode === 'employee') {
        displayEmployeeOnlyTable();
    }
}

// Display both tables side by side
function displayBothTables() {
    const adminTableBody = document.getElementById('adminTableBody');
    const employeeTableBody = document.getElementById('employeeTableBody');
    const adminEmptyMsg = document.getElementById('adminEmptyMessage');
    const employeeEmptyMsg = document.getElementById('employeeEmptyMessage');
    
    // Filter admin records
    const filteredAdminRecords = filterRecordsBySearch(adminRecords);
    displayTableRecords(filteredAdminRecords, adminTableBody, adminEmptyMsg);
    
    // Filter employee records
    const filteredEmployeeRecords = filterRecordsBySearch(employeeRecords);
    displayTableRecords(filteredEmployeeRecords, employeeTableBody, employeeEmptyMsg);
}

// Display admin records in full width table
function displayAdminOnlyTable() {
    const adminTableBody = document.getElementById('adminTableFullBody');
    const adminEmptyMsg = document.getElementById('adminOnlyEmptyMessage');
    
    const filteredAdminRecords = filterRecordsBySearch(adminRecords);
    displayTableRecords(filteredAdminRecords, adminTableBody, adminEmptyMsg);
}

// Display employee records in full width table
function displayEmployeeOnlyTable() {
    const employeeTableBody = document.getElementById('employeeTableFullBody');
    const employeeEmptyMsg = document.getElementById('employeeOnlyEmptyMessage');
    
    const filteredEmployeeRecords = filterRecordsBySearch(employeeRecords);
    displayTableRecords(filteredEmployeeRecords, employeeTableBody, employeeEmptyMsg);
}

// Set view mode
function setViewMode(mode) {
    currentViewMode = mode;
    
    // Update button styles
    const buttons = document.querySelectorAll('.btn-view-mode');
    buttons.forEach(btn => {
        btn.classList.remove('active');
        // Check if button's onclick attribute includes the current mode
        if (btn.getAttribute('onclick') && btn.getAttribute('onclick').includes(mode)) {
            btn.classList.add('active');
        }
    });
    
    // Hide all views first
    const viewIds = ['bothTablesView', 'adminOnlyView', 'employeeOnlyView', 'manageUsersView'];
    viewIds.forEach(id => {
        const el = document.getElementById(id);
        if (el) el.style.display = 'none';
    });

    // Show the selected view and refresh data if necessary
    if (mode === 'both') {
        const el = document.getElementById('bothTablesView');
        if (el) el.style.display = 'block';
        if (typeof displayRecords === 'function') displayRecords();
        
    } else if (mode === 'admin') {
        const el = document.getElementById('adminOnlyView');
        if (el) el.style.display = 'block';
        if (typeof displayRecords === 'function') displayRecords();
        
    } else if (mode === 'employee') {
        const el = document.getElementById('employeeOnlyView');
        if (el) el.style.display = 'block';
        if (typeof displayRecords === 'function') displayRecords();
        
    } else if (mode === 'manage-users') {
        const el = document.getElementById('manageUsersView');
        if (el) el.style.display = 'block';
        
        // safely call loadAllUsers if it exists
        if (typeof loadAllUsers === 'function') {
            loadAllUsers();
        } else {
            alert("❌ Failed to load user management section. Please refresh the page.");
        }
    }
}

// Helper function to filter records by search and date
function filterRecordsBySearch(records) {
    const searchTerm = document.getElementById('searchInput')
                        .value.toLowerCase();
    const dateFilter = document.getElementById('dateFilter')
                        .value;
    const today = new Date();
    
    return records.filter(record => {
        const matchesSearch = !searchTerm || 
            record.employee_id.toLowerCase()
              .includes(searchTerm) || 
            record.name.toLowerCase()
              .includes(searchTerm);
        
        const matchesDate = !dateFilter || 
          record.date === dateFilter;
        
        // Apply time period filter
        let matchesTimePeriod = true;
        if (currentTimePeriodFilter !== 'all') {
            const recordDate = new Date(record.date);
            
            if (currentTimePeriodFilter === 'week') {
                const oneWeekAgo = new Date(today);
                oneWeekAgo.setDate(today.getDate() - 7);
                matchesTimePeriod = recordDate >= oneWeekAgo && 
                  recordDate <= today;
            } 
            else if (currentTimePeriodFilter === 'month') {
                const currentMonth = 
                  String(today.getMonth() + 1)
                    .padStart(2, '0');
                const currentYear = today.getFullYear();
                const monthYear = 
                  `${currentYear}-${currentMonth}`;
                matchesTimePeriod = 
                  record.date.startsWith(monthYear);
            } 
            else if (currentTimePeriodFilter === 'year') {
                const currentYear = today.getFullYear();
                matchesTimePeriod = 
                  record.date.startsWith(
                    String(currentYear)
                  );
            }
        }
        
        return matchesSearch && matchesDate && 
          matchesTimePeriod;
    });
}

// Helper function to display records in a table
function displayTableRecords(records, tableBody, emptyMsg) {
    tableBody.innerHTML = '';
    
    if (records.length === 0) {
        emptyMsg.style.display = 'block';
        return;
    }
    
    emptyMsg.style.display = 'none';
    
    records.forEach(record => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${record.employee_id}</td>
            <td>${record.name}</td>
            <td>${record.date}</td>
            <td>${record.check_in_time}</td>
            <td>${record.check_out_time}</td>
            <td><span class="status-badge status-${record.status.toLowerCase().replace(' ', '-')}">${record.status}</span></td>
            <td>${record.updated_by ? record.updated_by : '-'}</td>
            <td>
                <button class="btn btn-edit" onclick="openEditModal(${record.id})">✏️ Edit</button>
                <button class="btn btn-delete" onclick="deleteRecord(${record.id})">🗑️ Delete</button>
            </td>
        `;
        tableBody.appendChild(row);
    });
}

// Filter table based on search and date
function filterTable() {
    displayRecords();
}

// Clear all filters
function clearFilters() {
    document.getElementById('searchInput').value = '';
    document.getElementById('dateFilter').value = '';
    displayRecords();
}

// Open edit modal
function openEditModal(recordId) {
    const record = allRecords.find(r => r.id === recordId);
    
    if (!record) {
        alert('❌ Record not found');
        return;
    }
    
    currentEditingRecordId = recordId;
    
    // Populate modal fields
    document.getElementById('editEmployeeId').value = record.employee_id;
    document.getElementById('editEmployeeName').value = record.name;
    document.getElementById('editDate').value = record.date;
    document.getElementById('editCheckInTime').value = record.check_in_time !== '-' ? record.check_in_time : '';
    document.getElementById('editCheckOutTime').value = record.check_out_time !== '-' ? record.check_out_time : '';
    document.getElementById('editStatus').value = record.status;
    
    // Show modal
    document.getElementById('editModal').style.display = 'block';
}

// Close edit modal
function closeEditModal() {
    document.getElementById('editModal').style.display = 'none';
    currentEditingRecordId = null;
}

// Save changes to record
async function saveChanges() {
    const adminId = sessionStorage.getItem('adminId');
    
    const checkInTime = document.getElementById('editCheckInTime').value || '-';
    const checkOutTime = document.getElementById('editCheckOutTime').value || '-';
    const status = document.getElementById('editStatus').value;
    
    if (!checkInTime && !checkOutTime) {
        alert('❌ Please enter at least one time value');
        return;
    }
    
    try {
        const response = await fetch(`/api/admin/attendance/${currentEditingRecordId}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                check_in_time: checkInTime,
                check_out_time: checkOutTime,
                status: status,
                admin_id: adminId
            })
        });
        
        const data = await response.json();
        
        if (response.ok) {
            alert('✅ Record updated successfully');
            closeEditModal();
            await loadAttendanceRecords();
        } else {
            alert(`❌ ${data.message}`);
        }
    } catch (error) {
        alert('❌ Failed to update record');
        console.error('Error updating record:', error);
    }
}

// Delete record
async function deleteRecord(recordId) {
    if (!confirm('Are you sure you want to delete this record? This action cannot be undone.')) {
        return;
    }
    
    try {
        const response = await fetch(`/api/admin/attendance/${recordId}`, {
            method: 'DELETE'
        });
        
        const data = await response.json();
        
        if (response.ok) {
            alert('✅ Record deleted successfully');
            await loadAttendanceRecords();
        } else {
            alert(`❌ ${data.message}`);
        }
    } catch (error) {
        alert('❌ Failed to delete record');
        console.error('Error deleting record:', error);
    }
}

// Filter records by time period
function filterByTimePeriod(period) {
    currentTimePeriodFilter = period;
    
    // Update button styles
    const buttons = document.querySelectorAll(
      '.view-mode-section:last-of-type .btn-view-mode'
    );
    buttons.forEach(btn => btn.classList.remove('active'));
    event.target.classList.add('active');
    
    // Refresh the display
    displayRecords();
    
    // Show confirmation message
    const periodNames = {
        'week': 'This Week',
        'month': 'This Month',
        'year': 'This Year',
        'all': 'All Time'
    };
    console.log(
      `Filtered to: ${periodNames[period]}`
    );
}

// Export to Excel
function exportToExcel() {
    const exportType = document.getElementById('exportType').value;
    
    // Create a link and trigger download
    const link = document.createElement('a');
    link.href = `/api/admin/export-excel?type=${exportType}`;
    link.download = `attendance_report_${exportType}_${new Date().toISOString().split('T')[0]}.xlsx`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
}

// Logout
function handleLogout() {
    if (confirm('Are you sure you want to logout?')) {
        sessionStorage.removeItem('adminId');
        sessionStorage.removeItem('adminName');
        window.location.href = 'admin-login.html';
    }
}

// Go to home page
function goToHome() {
    if (confirm('Are you sure you want to leave the admin dashboard?')) {
        sessionStorage.removeItem('adminId');
        sessionStorage.removeItem('adminName');
        window.location.href = '../firstPage.html';
    }
}

// Close modal when clicking outside of it
window.onclick = function(event) {
    const modal = document.getElementById('editModal');
    if (event.target == modal) {
        closeEditModal();
    }
}

// Initialize dashboard when page loads
document.addEventListener('DOMContentLoaded', initializeDashboard);


// ==================== Manage Users Section ====================
async function loadAllUsers() {
    try {
        const response = await fetch('/api/admin/users');
        const users = await response.json();
        
        const tbody = document.getElementById('usersTableBody');
        tbody.innerHTML = '';
        
        users.forEach(user => {
            const roleBadge = user.role === 'admin' ? 
                '<span class="status-badge status-manual-entry">Admin</span>' : 
                '<span class="status-badge status-on-time">Staff</span>';

            const row = document.createElement('tr');
            row.innerHTML = `
                <td>${user.id}</td>
                <td><strong>${user.employee_id}</strong></td>
                <td>${user.name}</td>
                <td>${roleBadge}</td>
                <td>
                    <button class="btn btn-delete" onclick="deleteUserAccount('${user.employee_id}')" 
                    ${user.employee_id === 'ADMIN01' ? 'disabled style="opacity:0.5; cursor:not-allowed;"' : ''}>
                        Delete
                    </button>
                </td>
            `;
            tbody.appendChild(row);
        });
    } catch (error) {
        console.error('Error loading users:', error);
    }
}

// Open add user modal
function openAddUserModal() {
    document.getElementById('newEmpId').value = '';
    document.getElementById('newEmpName').value = '';
    document.getElementById('newEmpPassword').value = '';
    document.getElementById('newEmpRole').value = 'staff';
    document.getElementById('addUserModal').style.display = 'block';
}

// Close add user modal
function closeAddUserModal() {
    document.getElementById('addUserModal').style.display = 'none';
}

// Submit new user to backend
async function submitNewUser() {
    const empId = document.getElementById('newEmpId').value.trim();
    const name = document.getElementById('newEmpName').value.trim();
    const password = document.getElementById('newEmpPassword').value.trim();
    const role = document.getElementById('newEmpRole').value;

    if (!empId || !name || !password) {
        alert('Please fill in all fields');
        return;
    }

    try {
        const response = await fetch('/api/admin/users', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                employee_id: empId,
                name: name,
                password: password,
                role: role
            })
        });
        
        const data = await response.json();
        
        if (response.ok) {
            alert('✅ ' + data.message);
            closeAddUserModal();
            loadAllUsers(); 
        } else {
            alert('❌ ' + data.message);
        }
    } catch (error) {
        alert('❌ Failed to create user');
        console.error(error);
    }
}

// Delete user
async function deleteUserAccount(empId) {
    if (!confirm(`Are you sure you want to permanently delete account ${empId}?`)) {
        return;
    }

    try {
        const response = await fetch(`/api/admin/users/${empId}`, {
            method: 'DELETE'
        });
        
        const data = await response.json();
        
        if (response.ok) {
            alert('✅ ' + data.message);
            loadAllUsers(); // Refresh table
        } else {
            alert('❌ ' + data.message);
        }
    } catch (error) {
        alert('❌ Failed to delete user');
        console.error(error);
    }
}

// Ensure clicking outside the modal also closes the add user modal
window.addEventListener('click', function(event) {
    const addModal = document.getElementById('addUserModal');
    if (event.target == addModal) {
        closeAddUserModal();
    }
});
