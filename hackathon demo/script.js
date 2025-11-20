// Bind form events on DOM content load
document.addEventListener('DOMContentLoaded', function() {
    bindFormEvents();
    checkAuthStatus();
});

function bindFormEvents() {
    const loginForm = document.getElementById('loginFormElement');
    if (loginForm) {
        loginForm.addEventListener('submit', handleLogin);
    }

    const signupForm = document.getElementById('signupFormElement');
    if (signupForm) {
        signupForm.addEventListener('submit', handleSignup);
    }

    const adminLoginForm = document.getElementById('adminLoginFormElement');
    if (adminLoginForm) {
        adminLoginForm.addEventListener('submit', handleAdminLogin);
    }
}

// Form switching functions
function showLogin() { switchForm('loginForm'); }
function showSignup() { switchForm('signupForm'); }
function showAdminLogin() { switchForm('adminLoginForm'); }

function switchForm(targetFormId) {
    const currentForm = document.querySelector('.form-container.active');
    const targetForm = document.getElementById(targetFormId);
    
    if (currentForm) {
        currentForm.style.animation = 'slideOutLeft 0.4s ease-in forwards';
        setTimeout(() => {
            hideAllForms();
            targetForm.classList.add('active');
            targetForm.style.animation = 'slideInRight 0.6s cubic-bezier(0.175, 0.885, 0.32, 1.275) forwards';
        }, 400);
    } else {
        hideAllForms();
        targetForm.classList.add('active');
    }
}

function hideAllForms() {
    document.querySelectorAll('.form-container').forEach(form => {
        form.classList.remove('active');
        form.style.animation = '';
    });
}

// API base URL
const API_URL = 'http://127.0.0.1:5000/api';

// Login handler
async function handleLogin(e) {
    e.preventDefault();
    const email = document.getElementById('loginEmail').value;
    const password = document.getElementById('loginPassword').value;
    const submitBtn = e.target.querySelector('button[type="submit"]');
    const loadingOverlay = document.querySelector('#loginForm .form-loading-overlay');

    if (!email || !password) {
        showAlert('Please fill in all fields', 'error');
        return;
    }

    showFormLoading(submitBtn, loadingOverlay);

    try {
        const response = await fetch(`${API_URL}/auth/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, password }),
        });

        const data = await response.json();

        if (response.ok) {
            localStorage.setItem('currentUser', JSON.stringify({ username: data.username, email: email, id: data.id }));
            showAlert('Login successful!', 'success');
            setTimeout(() => { window.location.href = 'dashboard.html'; }, 1000);
        } else {
            showAlert(data.error || 'Login failed', 'error');
        }
    } catch (error) {
        showAlert('An error occurred. Please try again.', 'error');
    } finally {
        hideFormLoading(submitBtn, loadingOverlay);
    }
}

// Signup handler
async function handleSignup(e) {
    e.preventDefault();
    
    const username = document.getElementById('signupUsername').value;
    const email = document.getElementById('signupEmail').value;
    const password = document.getElementById('signupPassword').value;

    if (!username || !email || !password) {
        showAlert('Please fill in username, email and password', 'error');
        return;
    }
    
    if (!email.includes('@') || !email.includes('.')) {
        showAlert('Please enter a valid email address', 'error');
        return;
    }

    if (password.length < 6) {
        showAlert('Password must be at least 6 characters long', 'error');
        return;
    }

    try {
        const response = await fetch(`${API_URL}/auth/signup`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username, email, password }),
        });

        const data = await response.json();

        if (response.ok) {
            showAlert('Signup request submitted! Please wait for admin approval.', 'success');
            document.getElementById('signupFormElement').reset();
            setTimeout(() => { showLogin(); }, 1500);
        } else {
            showAlert(data.error || 'Signup failed', 'error');
        }
    } catch (error) {
        showAlert('An error occurred. Please try again.', 'error');
    }
}

// Admin login handler
async function handleAdminLogin(e) {
    e.preventDefault();
    
    const email = document.getElementById('adminEmail').value;
    const password = document.getElementById('adminPassword').value;

    if (!email || !password) {
        showAlert('Please fill in all fields', 'error');
        return;
    }

    try {
        const response = await fetch(`${API_URL}/auth/admin/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, password }),
        });

        const data = await response.json();

        if (response.ok) {
            localStorage.setItem('currentAdmin', JSON.stringify({ username: data.username, role: 'admin' }));
            showAlert('Admin login successful!', 'success');
            setTimeout(() => { window.location.href = 'admin.html'; }, 1000);
        } else {
            showAlert(data.error || 'Admin login failed', 'error');
        }
    } catch (error) {
        showAlert('An error occurred. Please try again.', 'error');
    }
}

// Utility function to show alerts
function showAlert(message, type = 'info') {
    const existingAlert = document.querySelector('.alert');
    if (existingAlert) {
        existingAlert.remove();
    }

    const alert = document.createElement('div');
    alert.className = `alert alert-${type}`;
    alert.style.cssText = `
        position: fixed; top: 20px; right: 20px; padding: 15px 20px;
        border-radius: 8px; color: white; font-weight: 600; z-index: 10000;
        animation: slideInRight 0.3s ease-out; max-width: 300px; word-wrap: break-word;
    `;

    switch (type) {
        case 'success': alert.style.background = 'linear-gradient(135deg, #48bb78, #38a169)'; break;
        case 'error': alert.style.background = 'linear-gradient(135deg, #f56565, #e53e3e)'; break;
        case 'warning': alert.style.background = 'linear-gradient(135deg, #ed8936, #dd6b20)'; break;
        default: alert.style.background = 'linear-gradient(135deg, #4299e1, #3182ce)';
    }

    alert.textContent = message;
    const closeBtn = document.createElement('span');
    closeBtn.innerHTML = '&times;';
    closeBtn.style.cssText = 'float: right; margin-left: 10px; cursor: pointer; font-size: 1.2rem;';
    closeBtn.onclick = () => alert.remove();
    alert.appendChild(closeBtn);
    document.body.appendChild(alert);

    setTimeout(() => { if (alert.parentNode) { alert.remove(); } }, 5000);
}

const style = document.createElement('style');
style.textContent = `@keyframes slideInRight { from { transform: translateX(100%); opacity: 0; } to { transform: translateX(0); opacity: 1; } }`;
document.head.appendChild(style);

function checkAuthStatus() {
    if (localStorage.getItem('currentUser') && window.location.pathname.includes('index.html')) {
        window.location.href = 'dashboard.html';
    }
    if (localStorage.getItem('currentAdmin') && window.location.pathname.includes('index.html')) {
        window.location.href = 'admin.html';
    }
}

function showFormLoading(button, overlay) {
    if (button) { button.classList.add('loading'); button.disabled = true; }
    if (overlay) { overlay.classList.add('active'); }
}

function hideFormLoading(button, overlay) {
    if (button) { button.classList.remove('loading'); button.disabled = false; }
    if (overlay) { overlay.classList.remove('active'); }
}

// Function to update year options - remains unchanged
function updateYearOptions() {
    const courseSelect = document.getElementById('course');
    const yearSelect = document.getElementById('year');
    if (!courseSelect || !yearSelect) return;
    const selectedCourse = courseSelect.value;
    
    yearSelect.innerHTML = '<option value="">Year of Course</option>';
    
    const yearMap = {
        'BCA': 3, 'BBA': 3,
        'MCA': 2, 'MBA': 2,
        'Computer Science': 4, 'Electronics': 4, 'Civil': 4
    };

    if (yearMap[selectedCourse]) {
        for (let i = 1; i <= yearMap[selectedCourse]; i++) {
            const option = document.createElement('option');
            option.value = `${i}${i === 1 ? 'st' : (i === 2 ? 'nd' : (i === 3 ? 'rd' : 'th'))} Year`;
            option.textContent = option.value;
            yearSelect.appendChild(option);
        }
    }
}

