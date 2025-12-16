 // frontend/js/pages/ngoStatus.js

import { getUser, getToken, logout } from '../utils.js';

// API_URL is assumed to be defined globally via ../js/config.js
const API_URL = window.API_URL || 'http://localhost:5000/api';

const donationId = localStorage.getItem('currentNGODonationId');
const user = getUser();
let socket;

if (!donationId || !user.id || user.role !== 'ngo') {
    window.location.href = 'receive.html';
}

// Helper function to update the UI based on status
function updateStatusUI(donation) {
  const status = donation.status;

  // Reset progress steps
  document.getElementById('progressVolunteer').classList.remove('completed', 'active');
  document.getElementById('progressPickup').classList.remove('completed', 'active');
  document.getElementById('progressDelivered').classList.remove('completed', 'active');
  document.getElementById('volunteerCard').style.display = 'none';
  document.getElementById('deliveryComplete').style.display = 'none';

  // Update Donor Info - Check if donorId exists and has name property
  if (donation.donorId && donation.donorId.name) {
    document.getElementById('donorInfo').innerHTML = `
      <p><strong>Name:</strong> ${donation.donorId.name}</p>
      <p><strong>Phone:</strong> ${donation.donorId.phone || 'N/A'}</p>
      <p><strong>Email:</strong> ${donation.donorId.email || 'N/A'}</p>
    `;
  } else {
    document.getElementById('donorInfo').innerHTML = `<p>Loading donor details...</p>`;
  }

  // Update progress based on status
  if (status === 'volunteer_assigned' || status === 'picked_up' || status === 'delivered') {
    document.getElementById('progressVolunteer').classList.add('completed');
    document.getElementById('volunteerCard').style.display = 'block';

    // Update Volunteer Info - Check if volunteerId exists
    if (donation.volunteerId && donation.volunteerId.name) {
      document.getElementById('volunteerInfo').innerHTML = `
        <p><strong>Name:</strong> ${donation.volunteerId.name}</p>
        <p><strong>Phone:</strong> ${donation.volunteerId.phone || 'N/A'}</p>
        <p><strong>Email:</strong> ${donation.volunteerId.email || 'N/A'}</p>
      `;
    } else {
      document.getElementById('volunteerInfo').innerHTML = `<p>Waiting for volunteer...</p>`;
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

// Fetch donation details using NGO endpoint
async function fetchDonationDetails() {
    try {
        const token = getToken();
        console.log('🔍 Fetching donation details for:', donationId);
        
        const response = await fetch(`${API_URL}/ngo/donation/${donationId}`, {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });
        
        console.log('📡 Response status:', response.status);
        
        const data = await response.json();
        console.log('📦 Response data:', data);
        
        if (!response.ok) {
            throw new Error(data.error || 'Failed to fetch status');
        }

        console.log('✅ Updating UI with donation:', data.donation);
        updateStatusUI(data.donation);

    } catch (error) {
        console.error('❌ NGO Status Fetch Error:', error);
        document.getElementById('donorInfo').innerHTML = `<p style="color: var(--error);">Error loading details: ${error.message}</p>`;
    }
}

// Initialize WebSocket
function initSocket() {
    socket = io(window.WS_URL);

    socket.on('connect', () => {
        console.log('✅ WebSocket connected');
        socket.emit('join', user.id);
    });

    // Listeners for real-time updates (trigger refresh)
    socket.on('donation:volunteer_assigned', (data) => {
        console.log('Volunteer assigned:', data);
        fetchDonationDetails(); // Trigger re-fetch to update UI
    });

    socket.on('donation:picked_up', (data) => {
        console.log('Picked up:', data);
        fetchDonationDetails(); // Trigger re-fetch to update UI
    });

    socket.on('donation:delivered', (data) => {
        console.log('Delivered:', data);
        fetchDonationDetails(); // Trigger re-fetch to update UI
    });
}

// Initialize
console.log('🚀 Initializing NGO Status page...');
console.log('📋 Donation ID:', donationId);
console.log('👤 User:', user);
fetchDonationDetails();
initSocket();

// Logout Handlers
document.getElementById('logoutBtn').addEventListener('click', (e) => {
    e.preventDefault();
    if (confirm('Logout?')) {
        if (socket) socket.disconnect();
        logout();
    }
});

document.getElementById('logoutBtnComplete')?.addEventListener('click', (e) => {
    e.preventDefault();
    if (socket) socket.disconnect();
    logout();
});
