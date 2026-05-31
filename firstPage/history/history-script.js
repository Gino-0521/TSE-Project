// Global variable to track admin status (default to false)
function goToFirstPage() {
    // Navigate back to first page
    window.location.href = '../firstPage.html';
}


// === Personal History Page Logic ===
document.addEventListener('DOMContentLoaded', function() {
    // 1. Get current employee info from sessionStorage (set during login)
    let currentEmployee = sessionStorage.getItem('currentEmployee');
    let userRole = sessionStorage.getItem('userRole'); 
    let userName = sessionStorage.getItem('userName') || 'Unknown'; 

    // If no employee info is found, redirect back to login page
    if (!currentEmployee || userRole !== 'staff') {
        alert('❌ Unauthorized access. Please log in as a staff member to view attendance history.');
        window.location.href = '../firstPage.html';
        return;
    }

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


    // 3. Load personal history records for the current employee by default on page load
    loadMyHistory('all');
});

// Load personal history records (supports 'all' or 'week' filtering)
async function loadMyHistory(filterType = 'all') {
    const tableBody = document.getElementById('myHistoryTable');
    const currentEmployee = sessionStorage.getItem('currentEmployee');
    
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
    // If the 'month' filter is selected, filter records by the specified month
    else if (filterType === 'month' && targetMonth) {
            myData = myData.filter(record => {
                return record['Date'].startsWith(targetMonth);
            });
        }
    // If no data is found, show a message
    if (myData.length === 0) {
        tableBody.innerHTML = '<tr><td colspan="5" style="text-align:center;">No records found for this period.</td></tr>';
        return;
    }

    // Render the real data into the table
    myData.forEach(record => {
        // Determine status badge class based on attendance status
        let statusClass = 'present';
        if (record['Status'] === 'Late') statusClass = 'late';
        if (record['Status'] === 'Absent') statusClass = 'absent';
        if (record['Status'] === 'Manual Entry') statusClass = 'manual-entry';
        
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


// Click event handler for the "Show This Month" button
function filterMyHistory() {
    const monthFilter = document.getElementById('monthFilter').value;
    if (!monthFilter) {
        alert('Please select a month to filter');
        return;
    }
    loadMyHistory('month', monthFilter);
}


// Click event handler for the "Show This Week" button
function filterThisWeek() {
    loadMyHistory('week');
    alert("Showing records for the last 7 days.");
}