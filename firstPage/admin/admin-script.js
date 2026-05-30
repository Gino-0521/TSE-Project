function goToFirstPage() {
    // Navigate back to first page
    window.location.href = '../firstPage.html';
}

async function handleAdminLogin(event) {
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
    
    // Call backend API for admin authentication
    try {
        const loginRes = await fetch('/api/admin/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ admin_id: adminUsername, password: adminPassword })
        });
        
        const loginData = await loginRes.json();
        
        if (loginRes.ok) {
            // Store admin info in sessionStorage
            sessionStorage.setItem('adminId', loginData.admin_id);
            sessionStorage.setItem('adminName', loginData.admin_name);
            
            // Redirect to admin dashboard
            window.location.href = 'admin-dashboard.html';
        } else {
            showError(`❌ ${loginData.message}`);
        }
    } catch (error) {
        showError('❌ Server connection failed. Is Flask running?');
        console.error(error);
    }
}

function showError(message) {
    const errorDiv = document.getElementById('errorMessage');
    errorDiv.textContent = message;
    errorDiv.style.display = 'block';
    errorDiv.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}
