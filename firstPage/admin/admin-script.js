function goToFirstPage() {
    // Navigate back to first page
    window.location.href = '../firstPage.html';
}

function handleAdminLogin(event) {
    event.preventDefault();
    
    const adminUsername = document.getElementById('adminUsername').value.trim();
    const adminPassword = document.getElementById('adminPassword').value.trim();
    const errorDiv = document.getElementById('errorMessage');
    
    // Clear previous error messages
    errorDiv.textContent = '';
    errorDiv.style.display = 'none';
    
    // Validate Admin Username
    if (adminUsername === '') {
        showError('❌ Please enter admin username');
        return;
    }
    
    if (adminUsername.length < 3) {
        showError('❌ Admin username must be at least 3 characters long');
        return;
    }
    
    // Check if username contains invalid characters (only alphanumeric and dash allowed)
    if (!/^[a-zA-Z0-9\-_]+$/.test(adminUsername)) {
        showError('❌ Admin username can only contain letters, numbers, dashes, and underscores');
        return;
    }
    
    // Validate Admin Password
    if (adminPassword === '') {
        showError('❌ Please enter admin password');
        return;
    }
    
    if (adminPassword.length < 6) {
        showError('❌ Admin password must be at least 6 characters long');
        return;
    }
    
    if (adminPassword.length > 50) {
        showError('❌ Admin password must not exceed 50 characters');
        return;
    }
    
    // TODO: Add admin authentication logic here
    // For now, redirect to admin dashboard
    console.log('Admin login with username:', adminUsername);
    window.location.href = 'admin-dashboard.html';
}

function showError(message) {
    const errorDiv = document.getElementById('errorMessage');
    errorDiv.textContent = message;
    errorDiv.style.display = 'block';
    errorDiv.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}
