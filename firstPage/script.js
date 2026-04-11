function goToFirstPage() {
    // Navigate back to first page
    window.location.href = 'firstPage.html';
}

async function handleLogin(event) {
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
    
    // If validation passes, attempt to check in
    try {
        // Send POST request to Flask backend
        const response = await fetch('/api/attendance', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ employee_id: employeeId, type: 'in' })
        });

        const result = await response.json();

        if (response.ok) {
            // Show success message with server time and attendance status
            alert(`✅ Check In Successful\n\nEmployee: ${employeeId}\nServer Time: ${result.server_time}\nStatus: ${result.attendance_status}`);
            sessionStorage.setItem('currentEmployee', employeeId);
        } else {
            // Show error message from server
            showError(`❌ ${result.message}`);
        }
    } catch (error) {
        showError('❌ Server connection failed. Is Flask running?');
        console.error(error);
    }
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


async function handleCheckOut() {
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

    // Check if Employee ID contains invalid characters
    try {
        // Send POST request to Flask backend for check-out
        const response = await fetch('/api/attendance', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ employee_id: employeeId, type: 'out' })
        });

        const result = await response.json();

        if (response.ok) {
            // Show success message with server time
            alert(`✅ Check Out Successful\n\nEmployee: ${employeeId}\nServer Time: ${result.server_time}`);
        } else {
            // Show error message from server
            showError(`❌ ${result.message}`);
        }
    } catch (error) {
        showError('❌ Server connection failed. Is Flask running?');
        console.error(error);
    }
}