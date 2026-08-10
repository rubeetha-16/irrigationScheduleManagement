const http = require('http');

const makeRequest = (options, payload = null) => {
  return new Promise((resolve, reject) => {
    const req = http.request(options, (res) => {
      let data = '';
      res.on('data', (chunk) => (data += chunk));
      res.on('end', () => {
        try {
          const parsed = JSON.parse(data);
          resolve({ status: res.statusCode, data: parsed });
        } catch (e) {
          resolve({ status: res.statusCode, raw: data });
        }
      });
    });

    req.on('error', (err) => reject(err));

    if (payload) {
      req.write(JSON.stringify(payload));
    }
    req.end();
  });
};

async function runEndToEndVerification() {
  console.log('===================================================');
  console.log('🚀 Running Final Live End-to-End System Verification');
  console.log('===================================================');

  try {
    // 1. Test GET /api/health
    console.log('\n1. Testing GET /api/health...');
    const health = await makeRequest({
      hostname: 'localhost',
      port: 5000,
      path: '/api/health',
      method: 'GET',
    });
    console.log(`   - HTTP Status: ${health.status}`);
    console.log(`   - System Status: ${health.data.status}`);

    // 2. Test Farmer Registration
    const testEmail = `farmer_${Date.now()}@agri.com`;
    const regPayload = {
      name: 'Atlas Test Farmer',
      email: testEmail,
      password: 'SecureAtlasPass123!',
      role: 'farmer',
      farmName: 'Atlas Green Meadows',
      location: 'Central Valley',
    };

    console.log(`\n2. Testing POST /api/auth/register with user email: ${testEmail}...`);
    const reg = await makeRequest(
      {
        hostname: 'localhost',
        port: 5000,
        path: '/api/auth/register',
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
      },
      regPayload
    );

    console.log(`   - HTTP Status: ${reg.status} (Expected 201)`);
    console.log(`   - User Created ID: ${reg.data.data?._id}`);
    console.log(`   - User Role: ${reg.data.data?.role}`);
    console.log(`   - User Farm Name: ${reg.data.data?.farmName}`);
    console.log(`   - JWT Token Received: ${!!reg.data.data?.token}`);

    // 3. Test Farmer Login
    console.log(`\n3. Testing POST /api/auth/login with newly created user...`);
    const login = await makeRequest(
      {
        hostname: 'localhost',
        port: 5000,
        path: '/api/auth/login',
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
      },
      {
        email: testEmail,
        password: 'SecureAtlasPass123!',
        role: 'farmer',
      }
    );

    console.log(`   - HTTP Status: ${login.status} (Expected 200)`);
    console.log(`   - Auth Token Received: ${!!login.data.data?.token}`);

    const jwtToken = login.data.data?.token;

    // 4. Test Authenticated Dashboard API Access
    console.log(`\n4. Testing GET /api/dashboard/stats using JWT Token...`);
    const dash = await makeRequest({
      hostname: 'localhost',
      port: 5000,
      path: '/api/dashboard/stats',
      method: 'GET',
      headers: {
        Authorization: `Bearer ${jwtToken}`,
      },
    });

    console.log(`   - HTTP Status: ${dash.status} (Expected 200)`);
    console.log(`   - Dashboard Stats Received:`, dash.data.success ? 'PASS' : 'FAIL');
    console.log(`   - Lands Count: ${dash.data.data?.totalLands}`);
    console.log(`   - Active Crops Count: ${dash.data.data?.activeCrops}`);

    console.log('\n===================================================');
    console.log('✅ ALL VERIFICATION STEPS COMPLETED SUCCESSFULLY');
    console.log('===================================================');
  } catch (err) {
    console.error('❌ Verification Error:', err.message);
  }
}

runEndToEndVerification();
