// frontend/js/utils.js

// Token management
export function getToken() {
    return localStorage.getItem('token');
}

export function getUser() {
    return JSON.parse(localStorage.getItem('user') || '{}');
}

export function logout() {
    // Note: The logout path should point to the root index.html
    localStorage.clear();
    window.location.href = '../index.html'; 
}

// Date formatting
export function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-IN', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
}

// Status badge colors
export function getStatusBadgeClass(status) {
    const statusMap = {
        'waiting_ngo': 'badge-yellow',
        'ngo_assigned': 'badge-blue',
        'waiting_volunteer': 'badge-yellow',
        'volunteer_assigned': 'badge-blue',
        'picked_up': 'badge-green',
        'delivered': 'badge-green'
    };
    return statusMap[status] || 'badge-blue';
}

// Status display text
export function getStatusText(status) {
    const statusMap = {
        'waiting_ngo': 'Waiting for NGO',
        'ngo_assigned': 'NGO Confirmed',
        'waiting_volunteer': 'Finding Volunteer',
        'volunteer_assigned': 'Volunteer Assigned',
        'picked_up': 'Food Picked Up',
        'delivered': 'Delivered ✅'
    };
    return statusMap[status] || status;
}