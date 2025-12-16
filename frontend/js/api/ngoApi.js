// frontend/js/api/ngoApi.js

// API_URL is assumed to be defined globally via ../js/config.js
const API_URL = window.API_URL || 'http://localhost:5000/api';

// Get nearby donations
export async function getNearbyDonations(lng, lat, maxDistance = 50000) {
    try {
        const token = localStorage.getItem('token');
        const response = await fetch(
            `${API_URL}/ngo/donations?nearLng=${lng}&nearLat=${lat}&maxDistance=${maxDistance}`,
            {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            }
        );
        const data = await response.json();
        if (!response.ok) {
            throw new Error(data.error || 'Failed to fetch donations');
        }
        return data;
    } catch (error) {
        throw error;
    }
}

// Confirm donation
export async function confirmDonation(donationId, ngoLocation) {
    try {
        const token = localStorage.getItem('token');
        const response = await fetch(`${API_URL}/ngo/confirm`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({
                donationId,
                ngoLocation
            })
        });
        const data = await response.json();
        if (!response.ok) {
            throw new Error(data.error || 'Confirmation failed');
        }
        return data;
    } catch (error) {
        throw error;
    }
}