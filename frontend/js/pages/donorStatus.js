// frontend/js/pages/donorStatus.js

import { getUser, getToken, logout } from '../utils.js'; // 🚨 MUST BE PRESENT 🚨

// API_URL is assumed to be defined globally via ../js/config.js
const API_URL = window.API_URL || 'http://localhost:5000/api';

const donationId = localStorage.getItem('currentDonationId');
const user = getUser();
let socket;

if (!donationId || !user.id || user.role !== 'donor') { // Check for donor role
    window.location.href = 'donate.html';
}

// Fetch donation status
async function fetchDonationStatus() {
    try {
        const token = getToken();
        // This endpoint requires authorization by the Donor, NGO, or Volunteer
        const response = await fetch(`${API_URL}/donor/donation/${donationId}`, {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });

        const data = await response.json();
        
        if (!response.ok) {
            // This captures the 403 Forbidden error and shows it to the user
            throw new Error(data.error || 'Failed to fetch status');
        }

        updateUI(data.donation);
    } catch (error) {
        console.error('Fetch error:', error);
        alert('Failed to load donation status: ' + error.message); // Show error in alert
        // If the fetch fails, it prevents WebSocket updates from running updateUI
    }
}

// Update UI based on status
function updateUI(donation) {
    const status = donation.status;

    // Reset progress steps for update
    document.getElementById('progressNGO').classList.remove('completed', 'active');
    document.getElementById('progressVolunteer').classList.remove('completed', 'active');
    document.getElementById('progressPickup').classList.remove('completed', 'active');
    document.getElementById('progressDelivered').classList.remove('completed', 'active');
    
    document.getElementById('ngoCard').style.display = 'none';
    document.getElementById('volunteerCard').style.display = 'none';
    document.getElementById('deliveryComplete').style.display = 'none';

    // Update progress tracker based on current status
    if (status === 'ngo_assigned' || status === 'waiting_volunteer' ||
        status === 'volunteer_assigned' || status === 'picked_up' || status === 'delivered') {
        document.getElementById('progressNGO').classList.add('completed');
        document.getElementById('ngoCard').style.display = 'block';
        
        if (donation.ngo) {
            document.getElementById('ngoName').textContent = donation.ngo.name;
            document.getElementById('ngoManager').textContent = donation.ngo.managerName || '-';
            document.getElementById('ngoPhone').textContent = donation.ngo.phone;
            document.getElementById('ngoEmail').textContent = donation.ngo.email;
        }
    }

    if (status === 'volunteer_assigned' || status === 'picked_up' || status === 'delivered') {
        document.getElementById('progressVolunteer').classList.add('completed');
        document.getElementById('volunteerCard').style.display = 'block';
        
        if (donation.volunteer) {
            document.getElementById('volunteerName').textContent = donation.volunteer.name;
            document.getElementById('volunteerPhone').textContent = donation.volunteer.phone;
            document.getElementById('volunteerEmail').textContent = donation.volunteer.email;
        }
    }
    
    if (status === 'picked_up' || status === 'delivered') {
        document.getElementById('progressPickup').classList.add('completed');
    }

    if (status === 'delivered') {
        document.getElementById('progressDelivered').classList.add('completed');
        document.getElementById('deliveryComplete').style.display = 'block';
    }
}

// Initialize WebSocket
function initSocket() {
    // io is loaded globally via CDN
    socket = io(window.WS_URL);

    socket.on('connect', () => {
        console.log('✅ WebSocket connected');
        socket.emit('join', user.id);
    });

    // Listeners for real-time updates (trigger refresh)
    socket.on('donation:ngo_assigned', (data) => {
        console.log('NGO assigned:', data);
        fetchDonationStatus(); // Refresh UI
    });

    socket.on('donation:volunteer_assigned', (data) => {
        console.log('Volunteer assigned:', data);
        fetchDonationStatus(); // Refresh UI
    });

    socket.on('donation:picked_up', (data) => {
        console.log('Picked up:', data);
        fetchDonationStatus(); // Refresh UI
    });

    socket.on('donation:delivered', (data) => {
        console.log('Delivered:', data);
        fetchDonationStatus(); // Refresh UI
    });
}

// Initialize
fetchDonationStatus();
initSocket();

// Logout handlers
document.getElementById('logoutBtn').addEventListener('click', (e) => {
    e.preventDefault();
    if (confirm('Logout?')) {
        if (socket) socket.disconnect();
        localStorage.clear();
        window.location.href = '../index.html';
    }
});

document.getElementById('logoutBtnComplete')?.addEventListener('click', (e) => {
    e.preventDefault();
    if (socket) socket.disconnect();
    localStorage.clear();
    window.location.href = '../index.html';
});