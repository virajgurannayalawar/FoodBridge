// frontend/js/pages/donorSignup.js

import { signup } from '../api/authApi.js';

document.getElementById('signupForm').addEventListener('submit', async (e) => {
    e.preventDefault();

    const submitBtn = document.getElementById('submitBtn');
    const errorAlert = document.getElementById('errorAlert');

    // Disable button during submission
    submitBtn.disabled = true;
    submitBtn.textContent = 'Creating Account...';
    errorAlert.style.display = 'none';

    try {
        // Get location from browser
        const position = await new Promise((resolve, reject) => {
            navigator.geolocation.getCurrentPosition(resolve, reject);
        });

        const userData = {
            role: 'donor',
            name: document.getElementById('name').value.trim(),
            email: document.getElementById('email').value.trim(),
            phone: document.getElementById('phone').value.trim(),
            address: document.getElementById('address').value.trim(),
            password: document.getElementById('password').value,
            location: {
                type: 'Point',
                // CRITICAL: MongoDB uses [lng, lat], browser returns [lat, lng]
                coordinates: [position.coords.longitude, position.coords.latitude]
            }
        };

        const result = await signup(userData);

        // Store token and user data in localStorage
        localStorage.setItem('token', result.token);
        localStorage.setItem('user', JSON.stringify(result.user));

        // Redirect to donate page
        window.location.href = 'donate.html';

    } catch (error) {
        errorAlert.textContent = error.message || 'Signup failed. Please try again.';
        errorAlert.style.display = 'block';
        submitBtn.disabled = false;
        submitBtn.textContent = 'Create Account';
    }
});