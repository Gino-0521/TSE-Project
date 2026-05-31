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

    // ==========================================
    // Input validation before calling backend API
    // ==========================================
    if (employeeId === '') {
        showError('❌ Please enter your Employee ID');
        return;
    }

    if (employeeId.length < 3) {
        showError('❌ Employee ID must be at least 3 characters long');
        return;
    }

    if (!/^[a-zA-Z0-9\-]+$/.test(employeeId)) {
        showError('❌ Employee ID can only contain letters, numbers, and dashes');
        return;
    }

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

    // ==========================================
    // Input validation passed, now proceed to call backend API for login and check-in
    // ==========================================
    try {
        // First step: Verify login credentials with backend
        const loginRes = await fetch('/api/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ employee_id: employeeId, password: password })
        });
        
        const loginData = await loginRes.json();

        // If login fails (e.g., wrong password), show error and stop
        if (!loginRes.ok) {
            showError(`❌ ${loginData.message}`);
            return; // Stop execution if login fails
        }

        // Check if the logged-in user is a staff member (not admin)
        if (loginData.role !== 'staff') {
            showError('❌ Permission error: This portal is for regular employees only!');
            return;
        }

        // Login successful, store user info in sessionStorage for later use
        sessionStorage.setItem('currentEmployee', loginData.employee_id);
        sessionStorage.setItem('userRole', loginData.role);
        sessionStorage.setItem('userName', loginData.name);

        // Second step: Perform check-in after successful login
        const checkInRes = await fetch('/api/attendance', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ employee_id: employeeId, type: 'in' })
        });
        
        const checkInData = await checkInRes.json();

        if (checkInRes.ok) {
            // Check-in successful, show success message and clear the form
            const successMessage = `✅ Welcome ${loginData.name}!\nCheck In Successful at ${checkInData.server_time}\nStatus: ${checkInData.attendance_status}`;
            showSuccess(successMessage);
            
            // Clear the input fields
            document.getElementById('employeeId').value = '';
            document.getElementById('password').value = '';
        } else {
            // Check-in failed (e.g., already checked in), show error message from server
            showError(`❌ ${checkInData.message}`);
        }
    } catch (error) {
        showError('❌ Front-end crash or server offline. Check console.');
        console.error("Detailed error:", error);
    }
}

function redirectToAdmin() {
    // Replace with your admin portal URL
    window.location.href = 'admin-login.html';
}

async function goToHistory() {
    // Validate input before accessing history
    const employeeId = document.getElementById('employeeId').value.trim();
    const password = document.getElementById('password').value.trim();
    const errorDiv = document.getElementById('errorMessage');

    // Clear previous error messages
    errorDiv.textContent = '';
    errorDiv.style.display = 'none';

    // ==========================================
    // Input validation before allowing access to history page
    // ==========================================
    if (employeeId === '') {
        showError('❌ Please enter your Employee ID');
        return;
    }
    if (employeeId.length < 3) {
        showError('❌ Employee ID must be at least 3 characters long');
        return;
    }
    if (!/^[a-zA-Z0-9\-]+$/.test(employeeId)) {
        showError('❌ Employee ID can only contain letters, numbers, and dashes');
        return;
    }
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

    // ==========================================
    // Input validation passed, now verify credentials with backend before showing history
    // ==========================================
    try {
        // Verify login credentials with backend before allowing access to history page
        const loginRes = await fetch('/api/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ employee_id: employeeId, password: password })
        });
        
        const loginData = await loginRes.json();

        // If login fails (e.g., wrong password), show error and stop
        if (!loginRes.ok) {
            showError(`❌ ${loginData.message}`);
            return;
        }

        // Check if the logged-in user is a staff member (not admin)
        if (loginData.role !== 'staff') {
            showError('❌ Permission error: You are not a staff member, unable to view staff attendance history!');
            return;
        }

        // Login successful, store user info in sessionStorage for later use in history page
        sessionStorage.setItem('currentEmployee', loginData.employee_id);
        sessionStorage.setItem('userRole', loginData.role);
        sessionStorage.setItem('userName', loginData.name);

        // Credentials verified, now navigate to history page
        window.location.href = "history/history.html";
        
    } catch (error) {
        showError('❌ Front-end crash or server offline. Check console.');
        console.error("Detailed error:", error);
    }
}

function showError(message) {
    const errorDiv = document.getElementById('errorMessage');
    errorDiv.textContent = message;
    errorDiv.style.display = 'block';
    errorDiv.style.color = '#d32f2f';
    errorDiv.style.backgroundColor = '#ffebee';
    errorDiv.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

function showSuccess(message) {
    const errorDiv = document.getElementById('errorMessage');
    errorDiv.textContent = message;
    errorDiv.style.display = 'block';
    errorDiv.style.color = '#2e7d32';
    errorDiv.style.backgroundColor = '#e8f5e9';
    errorDiv.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    
    // Auto-hide success message after 4 seconds
    setTimeout(() => {
        errorDiv.style.display = 'none';
    }, 4000);
}


async function handleCheckOut(event) {
    if (event) event.preventDefault();

    const employeeId = document.getElementById('employeeId').value.trim();
    const password = document.getElementById('password').value.trim();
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
        const loginRes = await fetch('/api/login', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ employee_id: employeeId, password: password })
        });

        const loginData = await loginRes.json();

        if (!loginRes.ok) {
            showError(`❌ ${loginData.message}`);
            return;
        }

        // Now perform the check-out call
        const checkOutRes = await fetch('/api/attendance', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ employee_id: employeeId, type: 'out' }) // 明确发送 type: 'out'
        });
        const checkOutData = await checkOutRes.json();

        if (checkOutRes.ok) {
            alert(`✅ Goodbye ${loginData.name}!\nCheck Out Successful at ${checkOutData.server_time}`);
        } else {
            // Show error message from server if check-out fails (e.g., not checked in yet)
            showError(`❌ ${checkOutData.message}`);
        }
    } catch (error) {
        showError('❌ Server connection failed. Is Flask running?');
        console.error(error);
    }
}