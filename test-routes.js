async function testRoutes() {
  const baseURL = 'http://localhost:5000';
  
  const tests = [
    { route: '/health', method: 'GET' },
    { route: '/api/auth/signup', method: 'POST' },
    { route: '/api/auth/login', method: 'POST' },
    { route: '/api/donor/donation', method: 'POST' },
    { route: '/api/ngo/donations', method: 'GET' },
    { route: '/api/volunteer/requests', method: 'GET' },
    { route: '/api/metrics', method: 'GET' }
  ];
  
  for (const { route, method } of tests) {
    try {
      const response = await fetch(baseURL + route, {
        method: method,
        headers: { 'Content-Type': 'application/json' },
        body: method === 'POST' ? JSON.stringify({}) : undefined
      });
      const data = await response.json();
      const icon = response.status === 200 ? '✅' : '❌';
      console.log(`${icon} ${method} ${route} => ${response.status}`, data);
    } catch (error) {
      console.log(`❌ ${method} ${route} =>`, error.message);
    }
  }
}

testRoutes();
