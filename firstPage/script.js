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
    
    // TODO: Add authentication logic here
    // Show success message with current time
    const now = new Date();
    const timeString = now.toLocaleString();
    alert(`✅ Successful check in today\n\nTime: ${timeString}`);
    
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
    
    // If validation passes, redirect to history page
    window.location.href = "history/history.html";
}

function showError(message) {
    const errorDiv = document.getElementById('errorMessage');
    errorDiv.textContent = message;
    errorDiv.style.display = 'block';
    errorDiv.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

