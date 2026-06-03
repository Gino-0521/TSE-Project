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

// ==========================================
// Password Change Modal Functions
// ==========================================
function openChangePasswordModal() {
    const modal = document.getElementById('changePasswordModal');
    modal.classList.add('active');
    // Pre-fill the admin username if already entered
    const currentAdminId = document.getElementById('adminUsername').value;
    if (currentAdminId) {
        document.getElementById('changePasswordEmployeeId').value = currentAdminId;
    }
}

function closeChangePasswordModal() {
    const modal = document.getElementById('changePasswordModal');
    modal.classList.remove('active');
    // Clear the form
    document.getElementById('changePasswordForm').reset();
    document.getElementById('changePasswordError').textContent = '';
    document.getElementById('changePasswordError').style.display = 'none';
}

// Close modal when clicking outside of it
window.onclick = function(event) {
    const modal = document.getElementById('changePasswordModal');
    if (event.target === modal) {
        closeChangePasswordModal();
    }
}

async function handleChangePassword(event) {
    event.preventDefault();

    const adminId = document.getElementById('changePasswordEmployeeId').value.trim();
    const currentPassword = document.getElementById('currentPassword').value.trim();
    const newPassword = document.getElementById('newPassword').value.trim();
    const confirmPassword = document.getElementById('confirmPassword').value.trim();
    const errorDiv = document.getElementById('changePasswordError');

    // Clear previous error messages
    errorDiv.textContent = '';
    errorDiv.style.display = 'none';

    // ==========================================
    // Input validation
    // ==========================================
    if (adminId === '') {
        showChangePasswordError('❌ Please enter your admin username');
        return;
    }

    if (currentPassword === '') {
        showChangePasswordError('❌ Please enter your current password');
        return;
    }

    if (newPassword === '') {
        showChangePasswordError('❌ Please enter your new password');
        return;
    }

    if (newPassword.length < 4) {
        showChangePasswordError('❌ New password must be at least 4 characters long');
        return;
    }

    if (newPassword.length > 50) {
        showChangePasswordError('❌ New password must not exceed 50 characters long');
        return;
    }

    if (confirmPassword === '') {
        showChangePasswordError('❌ Please confirm your new password');
        return;
    }

    if (newPassword !== confirmPassword) {
        showChangePasswordError('❌ New passwords do not match');
        return;
    }

    if (currentPassword === newPassword) {
        showChangePasswordError('❌ New password cannot be the same as current password');
        return;
    }

    // ==========================================
    // Send change password request to backend
    // ==========================================
    try {
        const response = await fetch('/api/change-password', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                employee_id: adminId,
                current_password: currentPassword,
                new_password: newPassword,
                confirm_password: confirmPassword
            })
        });

        const data = await response.json();

        if (response.ok) {
            // Password change successful
            showChangePasswordSuccess('✅ Password changed successfully! Please log in again with your new password.');
            // Close modal after 3 seconds
            setTimeout(() => {
                closeChangePasswordModal();
            }, 3000);
        } else {
            // Password change failed
            showChangePasswordError(`❌ ${data.message}`);
        }
    } catch (error) {
        showChangePasswordError('❌ Front-end crash or server offline. Check console.');
        console.error("Detailed error:", error);
    }
}

function showChangePasswordError(message) {
    const errorDiv = document.getElementById('changePasswordError');
    errorDiv.textContent = message;
    errorDiv.style.display = 'block';
    errorDiv.style.color = '#d32f2f';
    errorDiv.style.backgroundColor = '#ffebee';
}

function showChangePasswordSuccess(message) {
    const errorDiv = document.getElementById('changePasswordError');
    errorDiv.textContent = message;
    errorDiv.style.display = 'block';
    errorDiv.style.color = '#2e7d32';
    errorDiv.style.backgroundColor = '#e8f5e9';
}
