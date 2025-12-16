// frontend/js/pages/volunteerDashboard.js

import { getUser, logout } from '../utils.js'; // Import utilities
import { getOpenRequests, acceptRequest } from '../api/volunteerApi.js'; // Import API functions

// API_URL is assumed to be defined globally via ../js/config.js
const API_URL = window.API_URL || 'http://localhost:5000/api';

const user = getUser();
let socket;

if (!user.id || user.role !== 'volunteer') {
  window.location.href = 'volunteer_login.html';
}

document.getElementById('volunteerName').textContent = user.name || 'Volunteer';

// Load open service requests
async function loadRequests() {
  const container = document.getElementById('requestsContainer');
  const spinner = document.getElementById('loadingSpinner');

  try {
    const result = await getOpenRequests();

    spinner.style.display = 'none';

    if (result.count === 0) {
      container.innerHTML = `
        <div class="empty-state">
          <svg xmlns="http://www.w3.org/2000/svg" width="100" height="100" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <h3>No Requests Available</h3>
          <p>There are no open service requests at the moment. Check back soon!</p>
        </div>
      `;
      return;
    }

    container.innerHTML = result.requests.map(req => `
      <div class="request-card">
        <div class="request-header">
          <h3 style="margin: 0; color: var(--primary-blue);">Request #${req.id.slice(-6)}</h3>
          <span class="badge-new">🔔 New</span>
        </div>

        <div class="location-info">
          <p style="margin: 0.5rem 0;"><strong>📍 Pickup:</strong> ${req.donor.address}</p>
          <p style="margin: 0.5rem 0;"><strong>🏢 Delivery:</strong> ${req.ngo.name} - ${req.ngo.address}</p>
        </div>

        <div style="margin-top: 1rem;">
          <h4 style="margin-bottom: 0.5rem;">Food Items:</h4>
          ${req.items.map(item => `
            <span style="background: var(--gray-100); padding: 0.5rem; border-radius: var(--radius-md); display: inline-block; margin: 0.25rem;">
              ${item.name} (${item.quantity} ${item.unit})
            </span>
          `).join('')}
        </div>

        <div style="margin-top: 1.5rem; display: flex; gap: 1rem; flex-wrap: wrap;">
          <button class="btn btn-primary" onclick="acceptServiceRequest('${req.id}')">
            ✅ Accept Request
          </button>
          <a href="delivery.html?requestId=${req.id}" class="btn btn-secondary">
            🗺️ View on Map
          </a>
        </div>
      </div>
    `).join('');

  } catch (error) {
    spinner.style.display = 'none';
    container.innerHTML = `
      <div class="alert alert-error">
        Failed to load requests: ${error.message}
      </div>
    `;
  }
}

// Accept service request
window.acceptServiceRequest = async function(requestId) {
  if (!confirm('Accept this request? You will be responsible for pickup and delivery.')) {
    return;
  }

  try {
    // Get volunteer location
    const savedLocation = localStorage.getItem('volunteerLocation');
    let location;
    
    if (savedLocation) {
      location = JSON.parse(savedLocation);
    } else {
      const position = await new Promise((resolve, reject) => {
        navigator.geolocation.getCurrentPosition(resolve, reject);
      });
      location = {
        type: 'Point',
        coordinates: [position.coords.longitude, position.coords.latitude]
      };
      localStorage.setItem('volunteerLocation', JSON.stringify(location));
    }

    const result = await acceptRequest(requestId, location);
    
    alert('Request accepted! Redirecting to delivery page...');
localStorage.setItem('currentRequestId', requestId); // Store the ID
window.location.href = 'delivery.html?requestId=' + requestId; // 🚨 FIX: Pass requestId in URL 🚨
    
  } catch (error) {
    alert('Failed to accept request: ' + error.message);
  }
};

// Initialize WebSocket for real-time updates
function initSocket() {
  // io is loaded globally via CDN
  socket = io(WS_URL);

  socket.on('connect', () => {
    console.log('✅ WebSocket connected');
    socket.emit('join', user.id);
  });

  socket.on('service_request:new', (data) => {
    console.log('New service request:', data);
    loadRequests(); // Refresh list
  });
}

// Initialize
loadRequests();
initSocket();

// Logout
document.getElementById('logoutBtn').addEventListener('click', (e) => {
  e.preventDefault();
  if (confirm('Logout?')) {
    if (socket) socket.disconnect();
    logout();
  }
});