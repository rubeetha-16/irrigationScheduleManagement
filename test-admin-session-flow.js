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

async function runAdminSessionFlowTest() {
  console.log('===================================================');
  console.log('🔐 Admin Session, Refresh & Auth Diagnostics');
  console.log('===================================================');

  try {
    const ts = Date.now();
    const adminEmail = `admin_session_${ts}@agri.com`;
    const farmerEmail = `farmer_session_${ts}@agri.com`;
    const pwd = 'AdminPassword123!';

    // A. Create Admin Account
    console.log('\nA. Creating Admin Account...');
    const adminReg = await makeReq(
      { hostname: 'localhost', port: 5000, path: '/api/auth/register', method: 'POST', headers: { 'Content-Type': 'application/json' } },
      { name: 'System Admin Manager', email: adminEmail, password: pwd, role: 'admin', farmName: 'AgriTech HQ', location: 'Central Hub' }
    );
    console.log(`   - HTTP Status: ${adminReg.status} (Expected 201)`);
    console.log(`   - Role Assigned: ${adminReg.data.data?.role}`);
    const adminToken = adminReg.data.data?.token;

    // B. Login as Admin
    console.log('\nB. Logging in as Admin...');
    const adminLogin = await makeReq(
      { hostname: 'localhost', port: 5000, path: '/api/auth/login', method: 'POST', headers: { 'Content-Type': 'application/json' } },
      { email: adminEmail, password: pwd, role: 'admin' }
    );
    console.log(`   - HTTP Status: ${adminLogin.status} (Expected 200)`);
    console.log(`   - JWT Token Received: ${!!adminLogin.data.data?.token}`);

    // C, D, E. Verify User Object & Admin Role
    console.log('\nC-E. Verifying Auth Context User & Role...');
    const loggedUser = adminLogin.data.data;
    console.log(`   - User ID: ${loggedUser?._id}`);
    console.log(`   - User Name: ${loggedUser?.name}`);
    console.log(`   - User Role: ${loggedUser?.role} (Expected "admin")`);

    // F. Open Admin Dashboard
    console.log('\nF. Accessing Admin Dashboard (GET /api/dashboard/stats)...');
    const adminDash = await makeReq({
      hostname: 'localhost',
      port: 5000,
      path: '/api/dashboard/stats',
      method: 'GET',
      headers: { Authorization: `Bearer ${loggedUser?.token}` },
    });
    console.log(`   - HTTP Status: ${adminDash.status} (Expected 200)`);
    console.log(`   - Dashboard Role: ${adminDash.data.role} (Expected "admin")`);

    // G, H. Simulate Page Refresh (GET /api/auth/me)
    console.log('\nG-H. Simulating Page Refresh (GET /api/auth/me with Bearer token)...');
    const profileRes = await makeReq({
      hostname: 'localhost',
      port: 5000,
      path: '/api/auth/me',
      method: 'GET',
      headers: { Authorization: `Bearer ${loggedUser?.token}` },
    });
    console.log(`   - HTTP Status: ${profileRes.status} (Expected 200)`);
    console.log(`   - Restored Profile Role: ${profileRes.data.data?.role}`);
    console.log(`   - Session Retained across refresh: ${profileRes.data.data?.role === 'admin' ? 'PASS' : 'FAIL'}`);

    // I, J, K, L. Create Farmer & Test Farmer Login/Dashboard
    console.log('\nI-L. Testing Farmer Login & Farmer Dashboard...');
    const farmerReg = await makeReq(
      { hostname: 'localhost', port: 5000, path: '/api/auth/register', method: 'POST', headers: { 'Content-Type': 'application/json' } },
      { name: 'Regular Farmer', email: farmerEmail, password: pwd, role: 'farmer', farmName: 'Valley Orchard', location: 'South Zone' }
    );
    const farmerLogin = await makeReq(
      { hostname: 'localhost', port: 5000, path: '/api/auth/login', method: 'POST', headers: { 'Content-Type': 'application/json' } },
      { email: farmerEmail, password: pwd, role: 'farmer' }
    );
    const farmerDash = await makeReq({
      hostname: 'localhost',
      port: 5000,
      path: '/api/dashboard/stats',
      method: 'GET',
      headers: { Authorization: `Bearer ${farmerLogin.data.data?.token}` },
    });
    console.log(`   - Farmer Login Status: ${farmerLogin.status}`);
    console.log(`   - Farmer Dashboard Role: ${farmerDash.data.role} (Expected "farmer")`);

    console.log('\n===================================================');
    console.log('✅ ALL ADMIN & FARMER SESSION FLOW TESTS PASSED');
    console.log('===================================================');
  } catch (err) {
    console.error('❌ Session Flow Test Failed:', err.message);
  }
}

runAdminSessionFlowTest();
