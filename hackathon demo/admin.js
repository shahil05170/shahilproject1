// Admin Panel JavaScript
let currentAdmin = null;
const API_URL = 'http://127.0.0.1:5000/api';

document.addEventListener('DOMContentLoaded', function() {
    initializeAdminPanel();
});

async function initializeAdminPanel() {
    const adminData = localStorage.getItem('currentAdmin');
    if (!adminData) {
        window.location.href = 'index.html';
        return;
    }
    currentAdmin = JSON.parse(adminData);
    
    document.getElementById('welcomeAdmin').textContent = `Welcome, ${currentAdmin.username}!`;
    
    // Load initial data
    await loadAdminStats();
    await loadPendingSignups();
    await loadAllIssues();
    await loadAllStudents();
    await loadAllFeedback();
    await loadAllOrders();
    await loadAllLostFoundItems();
    // Analytics can be loaded after main data
    loadAnalytics(); 
}

// Navigation
function showAdminSection(sectionId) {
    // Logic for showing sections with animations remains the same
    const currentSection = document.querySelector('.content-section.active');
    const targetSection = document.getElementById(`admin-${sectionId}`);
    if (currentSection === targetSection) return;

    if (currentSection) {
        currentSection.style.animation = 'sectionSlideOut 0.3s ease-in forwards';
        setTimeout(() => {
            document.querySelectorAll('.content-section').forEach(s => s.classList.remove('active'));
            targetSection.classList.add('active');
            targetSection.style.animation = 'sectionSlideIn 0.5s cubic-bezier(0.4, 0, 0.2, 1) forwards';
            updateAdminMenuItems(sectionId);
        }, 300);
    } else {
        targetSection.classList.add('active');
        targetSection.style.animation = 'sectionSlideIn 0.5s cubic-bezier(0.4, 0, 0.2, 1) forwards';
        updateAdminMenuItems(sectionId);
    }
}

function updateAdminMenuItems(sectionId) {
    document.querySelectorAll('.menu-item').forEach(item => item.classList.remove('active'));
    const targetMenuItem = document.querySelector(`[onclick="showAdminSection('${sectionId}')"]`);
    if (targetMenuItem) {
        targetMenuItem.classList.add('active');
    }
}

// Data Loading Functions
async function fetchData(endpoint) {
    try {
        const response = await fetch(`${API_URL}/admin${endpoint}`);
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        return await response.json();
    } catch (error) {
        showAlert(`Failed to fetch data from ${endpoint}`, 'error');
        console.error(error);
        return [];
    }
}

async function loadAdminStats() {
    const [issues, students, orders, pending, feedback] = await Promise.all([
        fetchData('/issues'),
        fetchData('/students'),
        fetchData('/orders'),
        fetchData('/pending-signups'),
        fetchData('/feedback')
    ]);

    const pendingIssues = issues.filter(i => i.status === 'pending').length;
    const progressIssues = issues.filter(i => i.status === 'in_progress').length;
    const resolvedIssues = issues.filter(i => i.status === 'resolved').length;
    
    document.getElementById('adminTotalIssues').textContent = issues.length;
    document.getElementById('adminPendingIssues').textContent = pendingIssues;
    document.getElementById('adminProgressIssues').textContent = progressIssues;
    document.getElementById('adminResolvedIssues').textContent = resolvedIssues;
    document.getElementById('totalStudents').textContent = students.length;
    document.getElementById('adminTotalOrders').textContent = orders.length;
    document.getElementById('pendingSignups').textContent = pending.length;
    document.getElementById('totalFeedback').textContent = feedback.length;
}

async function loadPendingSignups() {
    const signups = await fetchData('/pending-signups');
    displayPendingSignups(signups);
}

async function loadAllIssues() {
    const issues = await fetchData('/issues');
    displayIssues(issues);
}

async function loadAllStudents() {
    const students = await fetchData('/students');
    displayStudents(students);
}

async function loadAllFeedback() {
    const feedback = await fetchData('/feedback');
    displayFeedback(feedback);
}

async function loadAllOrders() {
    const orders = await fetchData('/orders');
    displayOrders(orders);
}

async function loadAllLostFoundItems() {
    const items = await fetchData('/lost-found');
    displayLostFoundItems(items);
}

// Display Functions
function displayPendingSignups(signups) {
    const pendingList = document.getElementById('pendingSignupsList');
    pendingList.innerHTML = signups.length === 0 ? '<p>No pending signup requests</p>' :
        signups.map(s => `
            <div class="pending-signup-card">
                <h4>${s.username} (${s.email})</h4>
                <div class="pending-actions">
                    <button onclick="approveSignup(${s.id})" class="btn btn-sm btn-approve">Approve</button>
                    <button onclick="rejectSignup(${s.id})" class="btn btn-sm btn-reject">Reject</button>
                </div>
            </div>
        `).join('');
}

function displayIssues(issues) {
    const issuesList = document.getElementById('adminIssuesList');
    issuesList.innerHTML = issues.length === 0 ? '<p>No issues</p>' :
        issues.map(i => `
            <div class="issue-card">
                <h4>${i.category}: ${i.description}</h4>
                <p>Status: ${i.status}</p>
                <select onchange="updateIssueStatus(${i.id}, this.value)">
                    <option value="pending" ${i.status === 'pending' ? 'selected' : ''}>Pending</option>
                    <option value="in_progress" ${i.status === 'in_progress' ? 'selected' : ''}>In Progress</option>
                    <option value="resolved" ${i.status === 'resolved' ? 'selected' : ''}>Resolved</option>
                </select>
                <button onclick="deleteIssue(${i.id})">Delete</button>
            </div>
        `).join('');
}

function displayStudents(students) {
    const studentsList = document.getElementById('studentsList');
    studentsList.innerHTML = students.length === 0 ? '<p>No students</p>' :
        students.map(s => `
            <div class="student-card ${s.status === 'blocked' ? 'blocked-card' : ''}">
                <h4>${s.username} (${s.email})</h4>
                <p>Status: ${s.status}</p>
                <button onclick="blockStudent(${s.id})">Block</button>
                <button onclick="unblockStudent(${s.id})">Unblock</button>
                <button onclick="removeStudent(${s.id})">Remove</button>
            </div>
        `).join('');
}

function displayFeedback(feedbackItems) {
    const feedbackList = document.getElementById('feedbackList');
    feedbackList.innerHTML = feedbackItems.length === 0 ? '<p>No feedback</p>' :
        feedbackItems.map(f => `
            <div class="feedback-card">
                <p>${f.feedback_text}</p>
                <small>By student ID: ${f.student_id}</small>
            </div>
        `).join('');
}

function displayOrders(orders) {
    const ordersList = document.getElementById('ordersList');
    ordersList.innerHTML = orders.length === 0 ? '<p>No orders</p>' :
        orders.map(o => `
            <div class="order-card">
                <p>${o.quantity}x ${o.item} for student ${o.student_id}</p>
                <p>Status: ${o.status}</p>
                <select onchange="updateOrderStatus(${o.id}, this.value)">
                    <option value="pending" ${o.status === 'pending' ? 'selected' : ''}>Pending</option>
                    <option value="preparing" ${o.status === 'preparing' ? 'selected' : ''}>Preparing</option>
                    <option value="ready" ${o.status === 'ready' ? 'selected' : ''}>Ready</option>
                    <option value="delivered" ${o.status === 'delivered' ? 'selected' : ''}>Delivered</option>
                </select>
            </div>
        `).join('');
}

function displayLostFoundItems(items) {
    const lostList = document.getElementById('adminLostItems');
    const foundList = document.getElementById('adminFoundItems');
    const lostItems = items.filter(i => i.status === 'lost');
    const foundItems = items.filter(i => i.status === 'found');

    lostList.innerHTML = lostItems.length === 0 ? '<p>No lost items</p>' :
        lostItems.map(i => `
            <div class="lf-item lost">
                <h4>${i.item_name}</h4>
                <p>${i.description}</p>
                <button onclick="deleteLostFoundItem(${i.id})">Delete</button>
            </div>
        `).join('');
    
    foundList.innerHTML = foundItems.length === 0 ? '<p>No found items</p>' :
        foundItems.map(i => `
            <div class="lf-item found">
                <h4>${i.item_name}</h4>
                <p>${i.description}</p>
                <button onclick="deleteLostFoundItem(${i.id})">Delete</button>
            </div>
        `).join('');
}

// Action Functions
async function postData(endpoint, body) {
    try {
        const response = await fetch(`${API_URL}/admin${endpoint}`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(body),
        });
        if (!response.ok) {
            const data = await response.json();
            throw new Error(data.error || 'Request failed');
        }
        return await response.json();
    } catch (error) {
        showAlert(error.message, 'error');
        return null;
    }
}

async function deleteData(endpoint) {
    try {
        const response = await fetch(`${API_URL}/admin${endpoint}`, { method: 'DELETE' });
        if (!response.ok) {
            const data = await response.json();
            throw new Error(data.error || 'Delete request failed');
        }
        return await response.json();
    } catch (error) {
        showAlert(error.message, 'error');
        return null;
    }
}

async function approveSignup(userId) {
    const result = await postData(`/approve-signup/${userId}`, {});
    if (result) {
        showAlert('User approved!', 'success');
        loadPendingSignups();
        loadAllStudents();
    }
}

async function rejectSignup(userId) {
    if (confirm('Are you sure?')) {
        const result = await postData(`/reject-signup/${userId}`, {});
        if (result) {
            showAlert('Signup rejected.', 'info');
            loadPendingSignups();
        }
    }
}

async function updateIssueStatus(issueId, status) {
    const result = await postData(`/update-issue-status/${issueId}`, { status });
    if (result) {
        showAlert('Issue status updated.', 'success');
        loadAllIssues();
    }
}

async function deleteIssue(issueId) {
    if (confirm('Are you sure?')) {
        const result = await deleteData(`/issues/${issueId}`);
        if (result) {
            showAlert('Issue deleted.', 'info');
            loadAllIssues();
        }
    }
}

async function blockStudent(userId) {
    if (confirm('Are you sure you want to block this student?')) {
        const result = await postData(`/block-student/${userId}`, {});
        if (result) {
            showAlert('Student blocked.', 'warning');
            loadAllStudents();
        }
    }
}

async function unblockStudent(userId) {
    if (confirm('Are you sure you want to unblock this student?')) {
        const result = await postData(`/unblock-student/${userId}`, {});
        if (result) {
            showAlert('Student unblocked.', 'success');
            loadAllStudents();
        }
    }
}

async function removeStudent(userId) {
    if (confirm('Are you sure? This will delete the student permanently.')) {
        const result = await deleteData(`/students/${userId}`);
        if (result) {
            showAlert('Student removed.', 'info');
            loadAllStudents();
        }
    }
}

async function updateOrderStatus(orderId, status) {
    const result = await postData(`/update-order-status/${orderId}`, { status });
    if (result) {
        showAlert('Order status updated.', 'success');
        loadAllOrders();
    }
}

async function deleteLostFoundItem(itemId) {
    if (confirm('Are you sure?')) {
        const result = await deleteData(`/lost-found/${itemId}`);
        if (result) {
            showAlert('Item deleted.', 'info');
            loadAllLostFoundItems();
        }
    }
}

// Utility
function showAlert(message, type = 'info') {
    const alert = document.createElement('div');
    alert.className = `alert alert-${type}`;
    alert.textContent = message;
    document.body.appendChild(alert);
    setTimeout(() => alert.remove(), 5000);
}

function formatDate(dateString) {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    return date.toLocaleString();
}

function logout() {
    localStorage.removeItem('currentAdmin');
    window.location.href = 'index.html';
}
// placeholder for filter and search functions
function filterIssues(){}
function searchStudents(){}
function filterFeedback(){}
function filterOrders(){}
function showLFAdminTab(tab){}
function loadAnalytics(){}
