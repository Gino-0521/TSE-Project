// ====== Core Attendance Logic Start ======
// Try to load existing data from localStorage, otherwise start empty
let attendanceRecords = JSON.parse(localStorage.getItem('attendanceData')) || []; 
let df = null; 

document.addEventListener('DOMContentLoaded', () => {
    if (typeof dfd !== 'undefined' && attendanceRecords.length > 0) {
        df = new dfd.DataFrame(attendanceRecords);
    }
});

function addAttendance(employeeId, type) {
    const now = new Date();
    const dateStr = now.toISOString().split('T')[0]; 
    const timeStr = now.toTimeString().split(' ')[0]; 

    if (type === 'in') {
        const status = timeStr > '09:00:00' ? 'Late' : 'On Time';
        
        attendanceRecords.push({
            'Employee ID': employeeId, 
            'Date': dateStr,
            'Check In Time': timeStr,
            'Check Out Time': '-', // Default dash
            'Status': status
        });
        console.log(`${employeeId} checked in successfully!`);

    } else if (type === 'out') {
        let record = attendanceRecords.find(r => r['Employee ID'] === employeeId && r['Date'] === dateStr);
        if (record) {
            record['Check Out Time'] = timeStr;
            console.log(`${employeeId} checked out successfully!`);
        } else {
            console.error(`Record not found!`);
            return; // Exit if no check-in record
        }
    }
    
    // Save to LocalStorage so Admin page can read it later
    localStorage.setItem('attendanceData', JSON.stringify(attendanceRecords));
    
    if (typeof dfd !== 'undefined') {
        df = new dfd.DataFrame(attendanceRecords);
    }
}
// ====== Core Attendance Logic End ======
function goToFirstPage() {
    // Navigate back to first page
    window.location.href = 'firstPage.html';
}

function handleLogin(event) {
    event.preventDefault();
    
    const employeeId = document.getElementById('employeeId').value.trim();
    const password = document.getElementById('password').value.trim();
    const errorDiv = document.getElementById('errorMessage');
    
    // Clear previous error messages
    errorDiv.textContent = '';
    errorDiv.style.display = 'none';
    
    // Validate Employee ID
    if (employeeId === '') {
        showError('❌ Please enter your Employee ID');
        return;
    }
    
    if (employeeId.length < 3) {
        showError('❌ Employee ID must be at least 3 characters long');
        return;
    }
    
    // Check if Employee ID contains invalid characters (only alphanumeric and dash allowed)
    if (!/^[a-zA-Z0-9\-]+$/.test(employeeId)) {
        showError('❌ Employee ID can only contain letters, numbers, and dashes');
        return;
    }
    
    // Validate Password
    if (password === '') {
        showError('❌ Please enter your Password');
        return;
    }
    
    if (password.length < 4) {
        showError('❌ Password must be at least 4 characters long');
        return;
    }
    
    if (password.length > 50) {
        showError('❌ Password must not exceed 50 characters');
        return;
    }
    
    addAttendance(employeeId, 'in');
    // TODO: Add authentication logic here
    // Show success message with current time
    const now = new Date();
    const timeString = now.toLocaleString();
    alert(`✅ Check In Successful\n\nEmployee: ${employeeId}\nTime: ${timeString}`);
    
    // Return to home page
    window.location.href = 'firstPage.html';
}

function redirectToAdmin() {
    // Replace with your admin portal URL
    window.location.href = 'admin-login.html';
}

function goToHistory() {
    // Validate input before accessing history
    const employeeId = document.getElementById('employeeId').value.trim();
    const password = document.getElementById('password').value.trim();
    const errorDiv = document.getElementById('errorMessage');
    
    // Clear previous error messages
    errorDiv.textContent = '';
    errorDiv.style.display = 'none';
    
    // Validate Employee ID
    if (employeeId === '') {
        showError('❌ Please enter your Employee ID');
        return;
    }
    
    if (employeeId.length < 3) {
        showError('❌ Employee ID must be at least 3 characters long');
        return;
    }
    
    // Check if Employee ID contains invalid characters
    if (!/^[a-zA-Z0-9\-]+$/.test(employeeId)) {
        showError('❌ Employee ID can only contain letters, numbers, and dashes');
        return;
    }
    
    // Validate Password
    if (password === '') {
        showError('❌ Please enter your Password');
        return;
    }
    
    if (password.length < 4) {
        showError('❌ Password must be at least 4 characters long');
        return;
    }
    
    if (password.length > 50) {
        showError('❌ Password must not exceed 50 characters');
        return;
    }
    
    // Store the current employee ID in sessionStorage so history page can access it
    sessionStorage.setItem('currentEmployee', employeeId);

    // If validation passes, redirect to history page
    window.location.href = "history/history.html";
}

function showError(message) {
    const errorDiv = document.getElementById('errorMessage');
    errorDiv.textContent = message;
    errorDiv.style.display = 'block';
    errorDiv.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}


function handleCheckOut() {
    const employeeId = document.getElementById('employeeId').value.trim();
    const errorDiv = document.getElementById('errorMessage');
    
    // Clear previous error messages
    errorDiv.textContent = '';
    errorDiv.style.display = 'none';
    
    // Basic validation to make sure ID is entered before checking out
    if (employeeId === '') {
        showError('❌ Please enter your Employee ID to check out');
        return;
    }

    // Call the check-out logic
    addAttendance(employeeId, 'out');

    // Show success message with current time
    const now = new Date();
    const timeString = now.toLocaleString();
    alert(`✅ Check Out Successful\n\nEmployee: ${employeeId}\nTime: ${timeString}`);
}