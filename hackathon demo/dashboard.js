// Dashboard JavaScript
let currentUser = null;
let cart = [];
const API_URL = 'http://127.0.0.1:5000/api';

document.addEventListener('DOMContentLoaded', function() {
    initializeDashboard();
});

async function initializeDashboard() {
    const userData = localStorage.getItem('currentUser');
    if (!userData) {
        window.location.href = 'index.html';
        return;
    }
    currentUser = JSON.parse(userData);
    
    document.getElementById('welcomeUser').textContent = `Welcome, ${currentUser.username}!`;
    
    bindDashboardEvents();
    
    // Load initial data
    await loadDashboardStats();
    await loadMyIssues();
    await loadLostFoundItems();
    await loadAvailableRides();
}

function bindDashboardEvents() {
    document.getElementById('issueForm')?.addEventListener('submit', handleIssueSubmit);
    document.getElementById('feedbackForm')?.addEventListener('submit', handleFeedbackSubmit);
    document.getElementById('lostItemForm')?.addEventListener('submit', handleLostItemSubmit);
    document.getElementById('foundItemForm')?.addEventListener('submit', handleFoundItemSubmit);
    document.getElementById('offerRideForm')?.addEventListener('submit', handleOfferRideSubmit);
}

// Navigation
function showSection(sectionId) {
    const currentSection = document.querySelector('.content-section.active');
    const targetSection = document.getElementById(sectionId);
    if (currentSection === targetSection) return;

    if (currentSection) {
        currentSection.style.animation = 'sectionSlideOut 0.3s ease-in forwards';
        setTimeout(() => {
            document.querySelectorAll('.content-section').forEach(s => s.classList.remove('active'));
            targetSection.classList.add('active');
            targetSection.style.animation = 'sectionSlideIn 0.5s cubic-bezier(0.4, 0, 0.2, 1) forwards';
            updateMenuItems(sectionId);
        }, 300);
    } else {
        targetSection.classList.add('active');
        updateMenuItems(sectionId);
    }
}

function updateMenuItems(sectionId) {
    document.querySelectorAll('.menu-item').forEach(item => item.classList.remove('active'));
    const targetMenuItem = document.querySelector(`[onclick="showSection('${sectionId}')"]`);
    if (targetMenuItem) {
        targetMenuItem.classList.add('active');
    }
}

// Data Fetching
async function fetchData(endpoint, options = {}) {
    try {
        const response = await fetch(`${API_URL}/dashboard${endpoint}`, options);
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

// Dashboard Stats
async function loadDashboardStats() {
    // This can be optimized with a dedicated stats endpoint later
    const [issues, orders] = await Promise.all([
        fetchData(`/issues?student_id=${currentUser.id}`),
        fetchData(`/cafeteria/orders?student_id=${currentUser.id}`)
    ]);

    if (issues) {
        const pendingIssues = issues.filter(i => i.status === 'pending').length;
        const resolvedIssues = issues.filter(i => i.status === 'resolved').length;
        document.getElementById('totalIssues').textContent = issues.length;
        document.getElementById('pendingIssues').textContent = pendingIssues;
        document.getElementById('resolvedIssues').textContent = resolvedIssues;
    }
    if (orders) {
        document.getElementById('totalOrders').textContent = orders.length;
    }
}

// Issue Management
async function handleIssueSubmit(e) {
    e.preventDefault();
    const payload = {
        student_id: currentUser.id,
        category: document.getElementById('issueCategory').value,
        description: document.getElementById('issueDescription').value,
    };

    if (!payload.category || !payload.description) {
        showAlert('Please fill all fields.', 'error');
        return;
    }

    const result = await fetchData('/issues', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
    });

    if (result) {
        showAlert('Issue submitted!', 'success');
        e.target.reset();
        loadMyIssues();
        loadDashboardStats();
    }
}

async function loadMyIssues() {
    const issues = await fetchData(`/issues?student_id=${currentUser.id}`);
    const myIssuesList = document.getElementById('myIssuesList');
    myIssuesList.innerHTML = issues && issues.length > 0 ?
        issues.map(i => `
            <div class="issue-card">
                <h4>${i.category}</h4>
                <p>${i.description}</p>
                <span class="issue-status status-${i.status.replace('_', '')}">${i.status}</span>
            </div>
        `).join('') : '<p>No issues reported yet.</p>';
}

// Cafeteria
function addToCart(itemName, price) {
    const existingItem = cart.find(item => item.name === itemName);
    if (existingItem) {
        existingItem.quantity++;
    } else {
        cart.push({ name: itemName, price, quantity: 1 });
    }
    updateCartDisplay();
    showAlert(`${itemName} added to cart.`, 'success');
}

function removeFromCart(itemName) {
    cart = cart.filter(item => item.name !== itemName);
    updateCartDisplay();
}

function updateCartDisplay() {
    const cartItemsEl = document.getElementById('cartItems');
    const cartTotalEl = document.getElementById('cartTotal');
    if (cart.length === 0) {
        cartItemsEl.innerHTML = '<p>Your cart is empty.</p>';
        cartTotalEl.textContent = '0';
        return;
    }
    cartItemsEl.innerHTML = cart.map(item => `
        <div class="cart-item">
            <span>${item.name} x ${item.quantity}</span>
            <span>₹${item.price * item.quantity}</span>
            <button onclick="removeFromCart('${item.name}')">Remove</button>
        </div>
    `).join('');
    cartTotalEl.textContent = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
}

async function placeOrder() {
    if (cart.length === 0) {
        showAlert('Cart is empty.', 'error');
        return;
    }
    
    // In a real app, you'd send the whole cart. Here we send one item at a time.
    for (const item of cart) {
        const payload = {
            student_id: currentUser.id,
            item: item.name,
            quantity: item.quantity
        };
        await fetchData('/cafeteria/order', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });
    }

    showAlert('Order placed successfully!', 'success');
    cart = [];
    updateCartDisplay();
    loadDashboardStats();
}

// Feedback
async function handleFeedbackSubmit(e) {
    e.preventDefault();
    const payload = {
        student_id: currentUser.id,
        feedback_text: document.getElementById('feedbackText').value
    };
    if (!payload.feedback_text) {
        showAlert('Please enter feedback.', 'error');
        return;
    }
    const result = await fetchData('/feedback', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
    });

    if (result) {
        showAlert('Feedback submitted!', 'success');
        e.target.reset();
    }
}

// Lost and Found
async function handleLostItemSubmit(e) {
    e.preventDefault();
    await reportLostFound('lost', {
        item_name: document.getElementById('lostItemName').value,
        description: document.getElementById('lostItemDesc').value,
    }, e.target);
}

async function handleFoundItemSubmit(e) {
    e.preventDefault();
    await reportLostFound('found', {
        item_name: document.getElementById('foundItemName').value,
        description: document.getElementById('foundItemDesc').value,
    }, e.target);
}

async function reportLostFound(status, data, form) {
    const payload = { student_id: currentUser.id, status, ...data };
    if (!payload.item_name || !payload.description) {
        showAlert('Please fill all fields.', 'error');
        return;
    }
    const result = await fetchData('/lost-found', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
    });
    if (result) {
        showAlert(`Item reported as ${status}!`, 'success');
        form.reset();
        loadLostFoundItems();
    }
}

async function loadLostFoundItems() {
    const items = await fetchData('/lost-found');
    const listEl = document.getElementById('lostFoundItems');
    listEl.innerHTML = items && items.length > 0 ?
        items.map(i => `
            <div class="lf-item ${i.status}">
                <h4>${i.item_name} (${i.status})</h4>
                <p>${i.description}</p>
            </div>
        `).join('') : '<p>No items reported yet.</p>';
}

// Transport
async function handleOfferRideSubmit(e) {
    e.preventDefault();
    const payload = {
        student_id: currentUser.id,
        destination: document.getElementById('rideTo').value,
        time: document.getElementById('rideDateTime').value,
        seats: document.getElementById('rideSeats').value,
    };
    if (!payload.destination || !payload.time || !payload.seats) {
        showAlert('Please fill all fields.', 'error');
        return;
    }
    const result = await fetchData('/transport/offer-ride', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
    });
    if (result) {
        showAlert('Ride offered!', 'success');
        e.target.reset();
        loadAvailableRides();
    }
}

async function loadAvailableRides() {
    const rides = await fetchData('/transport/rides');
    const availableRidesEl = document.getElementById('availableRides');
    if (rides) {
        const driverRides = rides.filter(r => r.role === 'driver' && r.student_id !== currentUser.id);
        availableRidesEl.innerHTML = driverRides.length > 0 ?
            driverRides.map(r => `
                <div class="ride-card">
                    <p>${r.destination} at ${r.time}</p>
                    <button onclick="bookRide(${r.id})">Book Ride</button>
                </div>
            `).join('') : '<p>No rides available.</p>';
    }
}

async function bookRide(rideId) {
    const result = await fetchData(`/transport/book-ride/${rideId}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ student_id: currentUser.id })
    });

    if (result) {
        showAlert('Ride booked!', 'success');
        loadAvailableRides();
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

function logout() {
    localStorage.removeItem('currentUser');
    window.location.href = 'index.html';
}

function showLFTab(tab) {}
function showTransportTab(tab) {}
function setRating(r) {}
