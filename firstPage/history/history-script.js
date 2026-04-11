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

// Initialize page
document.addEventListener('DOMContentLoaded', function() {
    // Check if user is admin (from session/localStorage/etc)
    // For now, you can set this based on how you're tracking authentication
    // Example: isAdmin = sessionStorage.getItem('isAdmin') === 'true';
    
    // Hide "All Employees" button if not admin
    const allHistoryBtn = document.getElementById('allHistoryBtn');
    if (!isAdmin) {
        allHistoryBtn.style.display = 'none';
    }
    
    // Set default month filter to current month
    const monthInput = document.getElementById('monthFilter');
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, '0');
    monthInput.value = year + '-' + month;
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

function loadAdminTable() {
    // Read data from localStorage
    const savedData = JSON.parse(localStorage.getItem('attendanceData')) || [];
    const tableBody = document.getElementById('allHistoryTable');
    
    // Clear existing hardcoded mock data
    tableBody.innerHTML = '';
    
    if (savedData.length === 0) {
        tableBody.innerHTML = '<tr><td colspan="7" style="text-align:center;">No attendance records found.</td></tr>';
        return;
    }

    // Populate table with real data
    savedData.forEach(record => {
        let statusClass = record['Status'] === 'Late' ? 'late' : 'present';
        
        // Build table row
        const row = `
            <tr>
                <td>${record['Employee ID']}</td>
                <td>-</td> <td>${record['Date']}</td>
                <td>${record['Check In Time']}</td>
                <td>${record['Check Out Time']}</td>
                <td><span class="status-badge ${statusClass}">${record['Status']}</span></td>
                <td>-</td> </tr>
        `;
        tableBody.innerHTML += row;
    });
}

// Export to Excel/CSV function using Danfo.js
function exportToExcel() {
    const savedData = JSON.parse(localStorage.getItem('attendanceData'));
    
    if (!savedData || savedData.length === 0) {
        alert("❌ No data available to export.");
        return;
    }

    try {
        // Create a DataFrame from the saved data
        const exportDf = new dfd.DataFrame(savedData);
        
        // Use Danfo.js built-in toCSV method (Excel can open CSV natively)
        // This will automatically trigger a file download in the browser
        dfd.toCSV(exportDf, { fileName: "Employee_Attendance_Report.csv", download: true });
        
        alert("✅ Export successful! The file has been downloaded.");
    } catch (error) {
        console.error("Export failed:", error);
        alert("❌ Export failed. Check console for details.");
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