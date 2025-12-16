const baseURL = 'http://localhost:5000/api';
let donorToken, ngoToken, volunteerToken, donationId, requestId;

async function fullFlowTest() {
  // 1. Create donor
  console.log('1️⃣ Creating donor...');
  const donorRes = await fetch(`${baseURL}/auth/signup`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      role: 'donor',
      name: 'Restaurant Owner',
      email: 'donor' + Date.now() + '@test.com',
      phone: '9876543210',
      password: 'test123',
      address: 'MG Road, Bangalore',
      location: { type: 'Point', coordinates: [77.5946, 12.9716] }
    })
  });
  const donor = await donorRes.json();
  donorToken = donor.token;
  console.log('✅ Donor created:', donor.user.name);

  // 2. Create NGO
  console.log('\n2️⃣ Creating NGO...');
  const ngoRes = await fetch(`${baseURL}/auth/signup`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      role: 'ngo',
      name: 'Food For All NGO',
      email: 'ngo' + Date.now() + '@test.com',
      phone: '9876543211',
      password: 'test123',
      address: 'Indiranagar, Bangalore',
      ngoManagerName: 'NGO Manager',
      location: { type: 'Point', coordinates: [77.6408, 12.9784] }
    })
  });
  const ngo = await ngoRes.json();
  ngoToken = ngo.token;
  console.log('✅ NGO created:', ngo.user.name);

  // 3. Create volunteer
  console.log('\n3️⃣ Creating volunteer...');
  const volRes = await fetch(`${baseURL}/auth/signup`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      role: 'volunteer',
      name: 'Volunteer Driver',
      email: 'vol' + Date.now() + '@test.com',
      phone: '9876543212',
      password: 'test123',
      address: 'Koramangala, Bangalore',
      location: { type: 'Point', coordinates: [77.6269, 12.9352] }
    })
  });
  const volunteer = await volRes.json();
  volunteerToken = volunteer.token;
  console.log('✅ Volunteer created:', volunteer.user.name);

  // 4. Donor creates donation
  console.log('\n4️⃣ Donor creating donation...');
  const donationRes = await fetch(`${baseURL}/donor/donation`, {
    method: 'POST',
    headers: { 
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${donorToken}`
    },
    body: JSON.stringify({
      items: [
        { name: 'Rice', quantity: 5, unit: 'kg', expiryHours: 24 },
        { name: 'Dal', quantity: 2, unit: 'kg', expiryHours: 24 }
      ],
      donorLocation: { type: 'Point', coordinates: [77.5946, 12.9716] },
      source: 'restaurant'
    })
  });
  const donation = await donationRes.json();
  donationId = donation.donationId;
  console.log('✅ Donation created:', donationId);

  // 5. NGO lists nearby donations
  console.log('\n5️⃣ NGO listing nearby donations...');
  const listRes = await fetch(`${baseURL}/ngo/donations?nearLng=77.6408&nearLat=12.9784&maxDistance=10000`, {
    headers: { 'Authorization': `Bearer ${ngoToken}` }
  });
  const donations = await listRes.json();
  console.log(`✅ Found ${donations.count} donations`);

  // 6. NGO confirms donation
  console.log('\n6️⃣ NGO confirming donation...');
  const confirmRes = await fetch(`${baseURL}/ngo/confirm`, {
    method: 'POST',
    headers: { 
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${ngoToken}`
    },
    body: JSON.stringify({
      donationId: donationId,
      ngoLocation: { type: 'Point', coordinates: [77.6408, 12.9784] }
    })
  });
  const confirmed = await confirmRes.json();
  console.log('✅ Donation confirmed, volunteers notified:', confirmed.volunteersNotified);

  // 7. Volunteer lists requests
  console.log('\n7️⃣ Volunteer listing requests...');
  const reqRes = await fetch(`${baseURL}/volunteer/requests`, {
    headers: { 'Authorization': `Bearer ${volunteerToken}` }
  });
  const requests = await reqRes.json();
  requestId = requests.requests[0]?.id;
  console.log(`✅ Found ${requests.count} requests`);

  // 8. Volunteer accepts request
  console.log('\n8️⃣ Volunteer accepting request...');
  const acceptRes = await fetch(`${baseURL}/volunteer/accept`, {
    method: 'POST',
    headers: { 
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${volunteerToken}`
    },
    body: JSON.stringify({ requestId })
  });
  const accepted = await acceptRes.json();
  console.log('✅ Request accepted');

  // 9. Volunteer confirms pickup
  console.log('\n9️⃣ Volunteer confirming pickup...');
  const pickupRes = await fetch(`${baseURL}/volunteer/pickup`, {
    method: 'POST',
    headers: { 
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${volunteerToken}`
    },
    body: JSON.stringify({ donationId })
  });
  await pickupRes.json();
  console.log('✅ Pickup confirmed');

  // 10. Volunteer confirms delivery
  console.log('\n🔟 Volunteer confirming delivery...');
  const deliverRes = await fetch(`${baseURL}/volunteer/deliver`, {
    method: 'POST',
    headers: { 
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${volunteerToken}`
    },
    body: JSON.stringify({ donationId })
  });
  const delivered = await deliverRes.json();
  console.log('✅ Delivery confirmed! Meals saved:', delivered.mealsImpact);

  // 11. Check metrics
  console.log('\n📊 Checking global metrics...');
  const metricsRes = await fetch(`${baseURL}/metrics`);
  const metrics = await metricsRes.json();
  console.log('Metrics:', metrics);
}

fullFlowTest().catch(console.error);
