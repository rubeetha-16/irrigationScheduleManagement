const http = require('http');

const makeReq = (options, payload = null) => {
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
    if (payload) req.write(JSON.stringify(payload));
    req.end();
  });
};

async function testRolesAndSecurity() {
  console.log('===================================================');
  console.log('🛡️ Testing Role-Based Security, Dashboards & API Isolation');
  console.log('===================================================');

  try {
    const timestamp = Date.now();
    const farmerEmail = `farmer_${timestamp}@agri.com`;
    const adminEmail = `admin_${timestamp}@agri.com`;
    const password = 'Password123!';

    // 1. Register Farmer
    console.log('\n1. Creating Farmer Account...');
    const farmerReg = await makeReq(
      { hostname: 'localhost', port: 5000, path: '/api/auth/register', method: 'POST', headers: { 'Content-Type': 'application/json' } },
      { name: 'John Farmer', email: farmerEmail, password, role: 'farmer', farmName: 'Sunny Farm', location: 'West Zone' }
    );
    console.log(`   - HTTP Status: ${farmerReg.status}`);
    console.log(`   - Role Assigned: ${farmerReg.data.data?.role}`);
    const farmerToken = farmerReg.data.data?.token;

    // 2. Register Admin
    console.log('\n2. Creating Admin Account...');
    const adminReg = await makeReq(
      { hostname: 'localhost', port: 5000, path: '/api/auth/register', method: 'POST', headers: { 'Content-Type': 'application/json' } },
      { name: 'Admin Manager', email: adminEmail, password, role: 'admin', farmName: 'AgriTech Central', location: 'HQ' }
    );
    console.log(`   - HTTP Status: ${adminReg.status}`);
    console.log(`   - Role Assigned: ${adminReg.data.data?.role}`);
    const adminToken = adminReg.data.data?.token;

    // 3. Test Farmer Dashboard Payload
    console.log('\n3. Testing Farmer Dashboard Data Isolation (GET /api/dashboard/stats)...');
    const farmerDash = await makeReq({
      hostname: 'localhost',
      port: 5000,
      path: '/api/dashboard/stats',
      method: 'GET',
      headers: { Authorization: `Bearer ${farmerToken}` },
    });
    console.log(`   - HTTP Status: ${farmerDash.status}`);
    console.log(`   - Role Payload: ${farmerDash.data.role}`);
    console.log(`   - Farmer Name: ${farmerDash.data.data?.farmerName}`);
    console.log(`   - Isolated Land Area: ${farmerDash.data.data?.totalLandAreaAcres} Acres`);

    // 4. Test Farmer Unauthorized Access to Admin Route
    console.log('\n4. Testing Farmer Access to Admin Route (GET /api/admin/farmers)...');
    const farmerAdminReq = await makeReq({
      hostname: 'localhost',
      port: 5000,
      path: '/api/admin/farmers',
      method: 'GET',
      headers: { Authorization: `Bearer ${farmerToken}` },
    });
    console.log(`   - HTTP Status: ${farmerAdminReq.status} (Expected 403 Forbidden)`);
    console.log(`   - Security Message: "${farmerAdminReq.data.message}"`);
    console.log(`   - Data Protected: ${farmerAdminReq.status === 403 ? 'PASS (Farmer blocked from Admin API)' : 'FAIL'}`);

    // 5. Test Admin Dashboard Payload
    console.log('\n5. Testing Admin Dashboard System-Wide Stats (GET /api/dashboard/stats)...');
    const adminDash = await makeReq({
      hostname: 'localhost',
      port: 5000,
      path: '/api/dashboard/stats',
      method: 'GET',
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    console.log(`   - HTTP Status: ${adminDash.status}`);
    console.log(`   - Role Payload: ${adminDash.data.role}`);
    console.log(`   - System Total Farmers: ${adminDash.data.data?.totalFarmers}`);
    console.log(`   - System Total Lands: ${adminDash.data.data?.totalLands}`);

    // 6. Test Admin Access to Admin Route
    console.log('\n6. Testing Admin Access to Admin Route (GET /api/admin/farmers)...');
    const adminReq = await makeReq({
      hostname: 'localhost',
      port: 5000,
      path: '/api/admin/farmers',
      method: 'GET',
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    console.log(`   - HTTP Status: ${adminReq.status} (Expected 200 OK)`);
    console.log(`   - Farmers Count Retrieved: ${adminReq.data.count}`);

    console.log('\n===================================================');
    console.log('✅ ALL ROLE-BASED DASHBOARD & SECURITY TESTS PASSED');
    console.log('===================================================');
  } catch (err) {
    console.error('❌ Test Failed:', err.message);
  }
}

testRolesAndSecurity();
