 // frontend/js/pages/deliveryLogic.js

// CRITICAL: Import utilities and API functions
import { getUser, getToken } from '../utils.js';
import { markPickedUp, markDelivered } from '../api/volunteerApi.js';

// API_URL is assumed to be defined globally via ../js/config.js
const API_URL = window.API_URL || 'http://localhost:5000/api';

const urlParams = new URLSearchParams(window.location.search);
const requestId = urlParams.get('requestId');
const user = getUser();
let map;
let pickupMarker, deliveryMarker;
let currentDonationId; // CRITICAL ADDITION

if (!requestId || !user.id) {
    window.location.href = 'dashboard.html';
}

// --- Data Fetching Logic: To retrieve ServiceRequest details ---
async function loadRequestDetails() {
    try {
        const token = getToken();
        // The single request endpoint fetch
        const response = await fetch(`${API_URL}/volunteer/requests/${requestId}`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });

        const data = await response.json();
        const request = data.request;

        if (!response.ok || !request) {
            throw new Error(data.error || 'Request details not found.');
        }

        // CRITICAL FIX: Store the donationId
        currentDonationId = request.donationId;

        // Extract coordinates. Remember GeoJSON is [lng, lat]. Leaflet uses [lat, lng].
        const pickupCoords = [request.pickupLocation.coordinates[1], request.pickupLocation.coordinates[0]];
        const deliveryCoords = [request.deliveryLocation.coordinates[1], request.deliveryLocation.coordinates[0]];

        // Initialize map
        initMap(pickupCoords, deliveryCoords);

        // Update address text
        const pickupAddr = document.getElementById('pickupAddress');
        const deliveryAddr = document.getElementById('deliveryAddress');
        if (pickupAddr) pickupAddr.textContent = request.donor.address || 'Loading...';
        if (deliveryAddr) deliveryAddr.textContent = request.ngo.address || 'Loading...';

        // Update UI based on status
        updateUI(request.status);

    } catch (error) {
        console.error('Delivery Load Error:', error);
        alert(`Failed to load request details: ${error.message}`);
    }
}

// --- Map Initialization Logic ---
function initMap(pickupCoords, deliveryCoords) {
    map = L.map('map').setView(pickupCoords, 13);

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        maxZoom: 19,
        attribution: '© OpenStreetMap'
    }).addTo(map);

    // Pickup marker (red)
    L.marker(pickupCoords, {
        icon: L.icon({
            iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-red.png',
            iconSize: [25, 41],
            iconAnchor: [12, 41]
        })
    }).addTo(map).bindPopup('📦 Pickup Location');

    // Delivery marker (green)
    L.marker(deliveryCoords, {
        icon: L.icon({
            iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-green.png',
            iconSize: [25, 41],
            iconAnchor: [12, 41]
        })
    }).addTo(map).bindPopup('🏢 Delivery Location');

    // Draw route line
    L.polyline([pickupCoords, deliveryCoords], {
        color: '#2563eb',
        weight: 3,
        opacity: 0.7
    }).addTo(map);

    // Fit bounds
    map.fitBounds([pickupCoords, deliveryCoords], { padding: [50, 50] });
}

// --- UI Update Logic (SAFE VERSION) ---
function updateUI(status) {
    // Safely get elements
    const actionButtons = document.getElementById('actionButtons');
    const deliveryComplete = document.getElementById('deliveryComplete');
    const progressPickup = document.getElementById('progressPickup');
    const progressDelivery = document.getElementById('progressDelivery');
    const progressComplete = document.getElementById('progressComplete');
    const pickupBtn = document.getElementById('pickupBtn');
    const deliverBtn = document.getElementById('deliverBtn');

    // Hide action buttons initially
    if (actionButtons) actionButtons.style.display = 'none';
    if (deliveryComplete) deliveryComplete.style.display = 'none';

    // Reset progress steps (only if they exist)
    if (progressPickup) {
        progressPickup.classList.remove('completed', 'active');
    }
    if (progressDelivery) {
        progressDelivery.classList.remove('completed', 'active');
    }
    if (progressComplete) {
        progressComplete.classList.remove('completed', 'active');
    }

    if (status === 'accepted') {
        // Show pickup button
        if (progressPickup) progressPickup.classList.add('active');
        if (actionButtons) actionButtons.style.display = 'flex';
        if (pickupBtn) pickupBtn.style.display = 'block';
        if (deliverBtn) deliverBtn.style.display = 'none';
    }

    if (status === 'picked_up') {
        // Show delivery button
        if (progressPickup) {
            progressPickup.classList.remove('active');
            progressPickup.classList.add('completed');
        }
        if (progressDelivery) progressDelivery.classList.add('active');
        if (actionButtons) actionButtons.style.display = 'flex';
        if (pickupBtn) pickupBtn.style.display = 'none';
        if (deliverBtn) deliverBtn.style.display = 'block';
    }

    if (status === 'delivered') {
        // Show completion section
        if (progressPickup) progressPickup.classList.add('completed');
        if (progressDelivery) {
            progressDelivery.classList.remove('active');
            progressDelivery.classList.add('completed');
        }
        if (progressComplete) progressComplete.classList.add('completed');
        if (deliveryComplete) deliveryComplete.style.display = 'block';
        if (actionButtons) actionButtons.style.display = 'none';
    }
}

// --- Action Button Logic ---
window.confirmPickup = async function() {
    if (!confirm('Confirm that you have picked up the food?')) return;
    if (!currentDonationId) {
        return alert('Error: Donation ID not loaded.');
    }

    try {
        await markPickedUp(currentDonationId);
        updateUI('picked_up');
        alert('Pickup confirmed! Now deliver the food to the NGO.');
    } catch (error) {
        alert(`Failed to confirm pickup: ${error.message}`);
    }
};

window.confirmDelivery = async function() {
    if (!confirm('Confirm that you have delivered the food to the NGO?')) return;
    if (!currentDonationId) {
        return alert('Error: Donation ID not loaded.');
    }

    try {
        await markDelivered(currentDonationId);
        updateUI('delivered');
        alert('Delivery complete! Thank you for your service.');
    } catch (error) {
        alert(`Failed to confirm delivery: ${error.message}`);
    }
};

// --- Initialization ---
loadRequestDetails();

// Logout handlers
document.getElementById('logoutBtn')?.addEventListener('click', (e) => {
    e.preventDefault();
    if (confirm('Logout?')) {
        localStorage.clear();
        window.location.href = '../index.html';
    }
});

document.getElementById('logoutBtnComplete')?.addEventListener('click', (e) => {
    e.preventDefault();
    localStorage.clear();
    window.location.href = '../index.html';
});
