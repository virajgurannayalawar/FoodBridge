// frontend/js/pages/ngoList.js

import { getUser, getToken, logout } from '../utils.js';
import { getNearbyDonations, confirmDonation } from '../api/ngoApi.js'; 

// API_URL is assumed to be defined globally via ../js/config.js
const API_URL = window.API_URL || 'http://localhost:5000/api';

const user = getUser();
if (!user.id || user.role !== 'ngo') {
    window.location.href = 'ngo_login.html';
}

// 🚨 FIX: Safely retrieve and set the NGO name display element 🚨
const ngoNameElement = document.getElementById('ngoNameDisplay');
if (ngoNameElement) {
    ngoNameElement.textContent = user.name || 'NGO';
}


// Get NGO location
async function getNGOLocation() {
    // Try to get from localStorage first
    const savedLocation = localStorage.getItem('ngoLocation');
    if (savedLocation) {
        return JSON.parse(savedLocation);
    }
    // Otherwise get from browser
    return new Promise((resolve, reject) => {
        navigator.geolocation.getCurrentPosition(
            (position) => {
                const location = {
                    type: 'Point',
                    // CRITICAL: MongoDB uses [lng, lat], geolocation uses [lat, lng]
                    coordinates: [position.coords.longitude, position.coords.latitude]
                };
                localStorage.setItem('ngoLocation', JSON.stringify(location));
                resolve(location);
            },
            (error) => {
                console.error("Geolocation failed:", error);
                reject(new Error("Geolocation failed. Please enable location permissions."));
            }
        );
    });
}

// Load and display donations
async function loadDonations() {
    const container = document.getElementById('donationsContainer');
    const spinner = document.getElementById('loadingSpinner');
    try {
        const location = await getNGOLocation();
        const [lng, lat] = location.coordinates;
        const result = await getNearbyDonations(lng, lat);
        spinner.style.display = 'none';
        
        if (result.count === 0) {
            container.innerHTML = `
                <div class="empty-state">
                    <svg xmlns="http://www.w3.org/2000/svg" width="100" height="100" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4" />
                    </svg>
                    <h3>No Donations Available</h3>
                    <p>There are no pending donations near your location at the moment.</p>
                </div>
            `;
            return;
        }
        
        container.innerHTML = result.donations.map(donation => `
            <div class="donation-card">
                <div class="donation-header">
                    <h3 style="margin: 0; color: var(--primary-blue);">Donation #${donation.id.slice(-6)}</h3>
                    <span class="donation-distance">📍 ${donation.distanceKm} km away</span>
                </div>
                <div class="donation-items">
                    ${donation.items.map(item => `
                        <div class="donation-item">
                            <span><strong>${item.name}</strong></span>
                            <span>${item.quantity} ${item.unit} • ${item.expiryHours}h</span>
                        </div>
                    `).join('')}
                </div>
                <div class="donation-footer">
                    <div class="donor-info">
                        <p style="margin: 0;"><strong>Source:</strong> ${donation.source}</p>
                        <p style="margin: 0;"><strong>Donor:</strong> ${donation.donor.name}</p>
                        <p style="margin: 0;"><strong>Address:</strong> ${donation.donor.address}</p>
                    </div>
                    <button class="btn btn-primary" onclick="selectDonation('${donation.id}', '${JSON.stringify(location).replace(/"/g, '&quot;')}')">
                        Confirm Receipt
                    </button>
                </div>
            </div>
        `).join('');
    } catch (error) {
        spinner.style.display = 'none';
        container.innerHTML = `
            <div class="alert alert-error">
                Failed to load donations: ${error.message}
            </div>
        `;
    }
}

// Select and confirm donation
window.selectDonation = async function(donationId, ngoLocationString) {
    if (!confirm('Confirm this donation? Volunteers will be notified to pick up the food.')) {
        return;
    }
    
    try {
        const ngoLocation = JSON.parse(ngoLocationString);
        const result = await confirmDonation(donationId, ngoLocation);

        alert(`Donation confirmed! ${result.volunteersNotified} volunteers have been notified.`);

        // Save donation ID and redirect
        localStorage.setItem('currentNGODonationId', donationId);
        window.location.href = 'ngo_response.html';

    } catch (error) {
        alert('Failed to confirm donation: ' + error.message);
    }
};

// Initialize
loadDonations();

// Logout handler
document.getElementById('logoutBtn').addEventListener('click', (e) => {
    e.preventDefault();
    if (confirm('Logout?')) {
        logout();
    }
});