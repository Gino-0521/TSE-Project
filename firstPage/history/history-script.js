// Determine if user is admin (you would get this from session/authentication)
let isAdmin = true; // Set to true for testing, replace with actual logic

function goToFirstPage() {
    // Navigate back to first page
    window.location.href = '../firstPage.html';
}


// Function to switch to "My History" view
function switchToMyHistory() {
    const myHistoryView = document.getElementById('myHistoryView');
    const allHistoryView = document.getElementById('allHistoryView');
    const myHistoryBtn = document.getElementById('myHistoryBtn');
    const allHistoryBtn = document.getElementById('allHistoryBtn');
    
    myHistoryView.classList.add('active');
    allHistoryView.classList.remove('active');
    myHistoryBtn.classList.add('active');
    allHistoryBtn.classList.remove('active');
}

// Function to switch to "All Employees" view (Admin only)
function switchToAllHistory() {
    // Check if user is admin
    if (!isAdmin) {
        alert('You do not have permission to view all employees\' attendance history. This view is restricted to administrators only.');
        return;
    }
    
    const myHistoryView = document.getElementById('myHistoryView');
    const allHistoryView = document.getElementById('allHistoryView');
    const myHistoryBtn = document.getElementById('myHistoryBtn');
    const allHistoryBtn = document.getElementById('allHistoryBtn');
    
    myHistoryView.classList.remove('active');
    allHistoryView.classList.add('active');
    myHistoryBtn.classList.remove('active');
    allHistoryBtn.classList.add('active');
}

// Filter employee's own history
function filterMyHistory() {
    const monthFilter = document.getElementById('monthFilter').value;
    
    if (!monthFilter) {
        alert('Please select a month to filter');
        return;
    }
    
    // TODO: Implement filter logic
    console.log('Filtering my history by month:', monthFilter);
    alert('Filtering history by: ' + monthFilter + '\n(This would filter based on selected month)');
}

// Filter all employees' history (Admin only)
function filterAllHistory() {
    if (!isAdmin) {
        alert('You do not have permission to perform this action.');
        return;
    }
    
    const employeeFilter = document.getElementById('employeeFilter').value;
    const monthFilter = document.getElementById('monthFilterAll').value;
    
    if (!employeeFilter && !monthFilter) {
        alert('Please enter a search criteria');
        return;
    }
    
    // TODO: Implement filter logic
    console.log('Filtering all employees with:', { employeeFilter, monthFilter });
    alert('Filtering attendance records with:\nEmployee: ' + (employeeFilter || 'All') + '\nMonth: ' + (monthFilter || 'All'));
}

document.addEventListener('DOMContentLoaded', function() {
    // 1. Get current employee info from sessionStorage (set during login)
    let currentEmployee = sessionStorage.getItem('currentEmployee') || 'Unknown';
    let userRole = sessionStorage.getItem('userRole') || 'staff'; 
    let userName = sessionStorage.getItem('userName') || 'Unknown'; // 获取真实姓名

    // 2. Display employee ID and name at the top of the page
    const empIdSpan = document.getElementById('myEmployeeId');
    if (empIdSpan) {
        empIdSpan.textContent = currentEmployee;
    }
    
    //Show employee name if available
    const empNameSpan = document.getElementById('myEmployeeName'); 
    if (empNameSpan) {
        empNameSpan.textContent = userName;
    }

    // ==========================================
    // 3. Show/hide admin-only buttons based on user role
    // ==========================================
    const btnById = document.getElementById('allHistoryBtn');
    const btnByClick = document.querySelector('button[onclick*="all"]');

    if (userRole === 'admin') {
        // Show admin-only buttons
        if (btnById) btnById.style.display = 'inline-block';
        if (btnByClick) btnByClick.style.display = 'inline-block';
        console.log("Welcome Admin! Buttons shown.");
    } else {
        // Hide admin-only buttons for non-admin users
        if (btnById) btnById.style.display = 'none';
        if (btnByClick) btnByClick.style.display = 'none';
        console.log("Welcome Staff. Buttons hidden.");
    }

    // 4. Load personal history records for the current employee by default on page load
    loadMyHistory('all');
});

// Optional: Function to set admin status (call this from your authentication system)
function setAdminStatus(adminStatus) {
    isAdmin = adminStatus;
    const allHistoryBtn = document.getElementById('allHistoryBtn');
    if (!isAdmin) {
        allHistoryBtn.style.display = 'none';
    } else {
        allHistoryBtn.style.display = 'block';
    }
}


// === Admin Data Load & Export Logic ===

// Load data into Admin Table when page loads
document.addEventListener('DOMContentLoaded', function() {
    loadAdminTable();
});

async function loadAdminTable() {
    const tableBody = document.getElementById('allHistoryTable');
    tableBody.innerHTML = '<tr><td colspan="7" style="text-align:center;">Loading records from database...</td></tr>';
    
    try {
        // Fetch ALL data from your Flask database (No employee_id parameter needed for Admin)
        const response = await fetch('/api/history');
        const savedData = await response.json();

    // Clear existing hardcoded mock data
    tableBody.innerHTML = '';
    
    if (savedData.length === 0) {
        tableBody.innerHTML = '<tr><td colspan="7" style="text-align:center;">No attendance records found.</td></tr>';
        return;
    }

    // Populate table with real data
    savedData.forEach(record => {
        let statusClass = record['Status'] === 'Late' ? 'late' : 'present';
        
        // Calculate duration if checked out
        let duration = '-';
        if (record['Check In Time'] !== '-' && record['Check Out Time'] !== '-') {
            const t1 = new Date(`1970-01-01T${record['Check In Time']}Z`);
            const t2 = new Date(`1970-01-01T${record['Check Out Time']}Z`);
            let diffHours = (t2 - t1) / (1000 * 60 * 60);
            if (diffHours > 0) {
                duration = `${diffHours.toFixed(1)}h`;
            }
        }

        // Build table row
        const row = `
            <tr>
                <td>${record['Employee ID']}</td>
                <td>${record['Name']}</td>
                <td>${record['Date']}</td>
                <td>${record['Check In Time']}</td>
                <td>${record['Check Out Time']}</td>
                <td><span class="status-badge ${statusClass}">${record['Status']}</span></td>
                <td>-</td> </tr>
        `;
        tableBody.innerHTML += row;
    });
    } catch (error) {
        console.error("Failed to load admin history:", error);
        tableBody.innerHTML = '<tr><td colspan="7" style="text-align:center; color:red;">❌ Error loading data from server.</td></tr>';
    }
}

//  Export to Excel using Real Database Data 
async function exportToExcel() {
    try {
        // Fetch fresh data from DB right before exporting
        const response = await fetch('/api/history');
        const savedData = await response.json();
    
        if (!savedData || savedData.length === 0) {
            alert("❌ No data available to export.");
            return;
        }
        
        // 2. Convert JSON to CSV format manually (No Danfo.js needed)
        const headers = Object.keys(savedData[0]);
        const csvRows = [];

        // Add header row
        csvRows.push(headers.join(','));

        // Add data rows
        for (const row of savedData) {
            const values = headers.map(header => {
                let val = row[header] === null ? '-' : row[header];
                // Wrap values in quotes to handle any commas inside the data
                return `"${val}"`; 
            });
            csvRows.push(values.join(','));
        }

        // Create a Blob from the CSV data
        const csvContent = csvRows.join('\n');
        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.setAttribute('href', url);
        link.setAttribute('download', 'Employee_Attendance_Report.csv');
        link.style.visibility = 'hidden';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);

        alert("✅ Export successful! The file has been downloaded.");
    } catch (error) {
        console.error("Failed to fetch data for export:", error);
        alert("❌ Failed to fetch data for export.");
        return;
    }
}


// === Core Logic for My History View ===

// Get the currently logged-in employee ID, default to 'Unknown' if not found
let currentEmployee = sessionStorage.getItem('currentEmployee') || 'Unknown';

document.addEventListener('DOMContentLoaded', function() {
    // 1. Display the current employee's ID at the top of the page
    const empIdSpan = document.getElementById('myEmployeeId');
    if (empIdSpan) {
        empIdSpan.textContent = currentEmployee;
    }

    // 2. Load all history records for the current employee by default on page load
    loadMyHistory('all');
});

// Load personal history records (supports 'all' or 'week' filtering)
async function loadMyHistory(filterType = 'all') {
    const tableBody = document.getElementById('myHistoryTable');
    tableBody.innerHTML = '<tr><td colspan="5" style="text-align:center;">Loading records...</td></tr>';
    
    try {
        // Fetch real data from your Flask database
        const response = await fetch(`/api/history?employee_id=${currentEmployee}`);
        let myData = await response.json();

        tableBody.innerHTML = ''; // Clear loading text

    // If the 'week' filter is selected
    if (filterType === 'week') {
        const today = new Date();
        const oneWeekAgo = new Date(today);
        oneWeekAgo.setDate(today.getDate() - 7); // Get the date 7 days ago
        
        myData = myData.filter(record => {
            const recordDate = new Date(record['Date']);
            return recordDate >= oneWeekAgo && recordDate <= today;
        });
    }

    // If no data is found, show a message
    if (myData.length === 0) {
        tableBody.innerHTML = '<tr><td colspan="5" style="text-align:center;">No records found for this period.</td></tr>';
        return;
    }

    // Render the real data into the table
    myData.forEach(record => {
        let statusClass = record['Status'] === 'Late' ? 'late' : 'present';
        
        // Calculate simple work duration (if checked out)
        let duration = '-';
        if (record['Check In Time'] !== '-' && record['Check Out Time'] !== '-') {
            const t1 = new Date(`1970-01-01T${record['Check In Time']}Z`);
            const t2 = new Date(`1970-01-01T${record['Check Out Time']}Z`);
            let diffHours = (t2 - t1) / (1000 * 60 * 60);
            if (diffHours > 0) {
                duration = `${diffHours.toFixed(1)}h`; // Format to one decimal place, e.g., 8.5h
            }
        }

        const row = `
            <tr>
                <td>${record['Date']}</td>
                <td>${record['Check In Time']}</td>
                <td>${record['Check Out Time']}</td>
                <td><span class="status-badge ${statusClass}">${record['Status']}</span></td>
                <td>${duration}</td>
            </tr>
        `;
        tableBody.innerHTML += row;
    });
    } catch (error) {
        console.error("Failed to load history:", error);
        tableBody.innerHTML = '<tr><td colspan="5" style="text-align:center; color:red;">❌ Error loading data from server.</td></tr>';
    }
}

// Click event handler for the "Show This Week" button
function filterThisWeek() {
    loadMyHistory('week');
    alert("Showing records for the last 7 days.");
}