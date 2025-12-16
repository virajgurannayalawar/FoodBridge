// frontend/js/api/volunteerApi.js

// API_URL is assumed to be defined globally via ../js/config.js
const API_URL = window.API_URL || 'http://localhost:5000/api';

// Get open service requests
export async function getOpenRequests() {
    try {
        const token = localStorage.getItem('token');
        const response = await fetch(`${API_URL}/volunteer/requests`, {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.error || 'Failed to fetch requests');
        }

        return data;
    } catch (error) {
        throw error;
    }
}

// Accept service request
export async function acceptRequest(requestId, volunteerLocation) {
    try {
        const token = localStorage.getItem('token');
        const response = await fetch(`${API_URL}/volunteer/accept`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({
                requestId,
                volunteerLocation
            })
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.error || 'Failed to accept request');
        }

        return data;
    } catch (error) {
        throw error;
    }
}

// Mark food as picked up
export async function markPickedUp(donationId) {
    try {
        const token = localStorage.getItem('token');
        const response = await fetch(`${API_URL}/volunteer/pickup`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({ donationId })
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.error || 'Failed to mark pickup');
        }

        return data;
    } catch (error) {
        throw error;
    }
}

// Mark food as delivered
export async function markDelivered(donationId) {
    try {
        const token = localStorage.getItem('token');
        const response = await fetch(`${API_URL}/volunteer/deliver`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({ donationId })
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.error || 'Failed to mark delivery');
        }

        return data;
    } catch (error) {
        throw error;
    }
}