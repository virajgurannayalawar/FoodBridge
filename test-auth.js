const baseURL = 'http://localhost:5000/api';

async function testAuth() {
  // Test Signup
  const signupData = {
    role: 'donor',
    name: 'Test Donor',
    email: 'testdonor@example.com',
    phone: '9876543210',
    password: 'password123',
    address: '123 Test Street, Bangalore',
    location: {
      type: 'Point',
      coordinates: [77.5946, 12.9716] // [lng, lat] - Bangalore
    }
  };

  console.log('🧪 Testing signup...');
  const signupRes = await fetch(`${baseURL}/auth/signup`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(signupData)
  });
  const signupResult = await signupRes.json();
  console.log('Signup:', signupRes.status, signupResult);

  if (signupResult.token) {
    // Test Login
    console.log('\n🧪 Testing login...');
    const loginRes = await fetch(`${baseURL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'testdonor@example.com',
        password: 'password123'
      })
    });
    const loginResult = await loginRes.json();
    console.log('Login:', loginRes.status, loginResult);
  }
}

testAuth();
