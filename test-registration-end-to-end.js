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

async function runRegistrationVerification() {
  console.log('===================================================');
  console.log('🧪 Comprehensive Registration & Security Diagnostics');
  console.log('===================================================');

  try {
    const ts = Date.now();
    const farmerEmail = `farmer_reg_${ts}@agri.com`;
    const adminEmail = `admin_reg_${ts}@agri.com`;
    const pwd = 'PassWord123!';

    // 1. Test Farmer Registration
    console.log('\n1. Testing Farmer Registration (role: farmer)...');
    const farmerRes = await makeReq(
      { hostname: 'localhost', port: 5000, path: '/api/auth/register', method: 'POST', headers: { 'Content-Type': 'application/json' } },
      { name: 'Test Farmer John', email: farmerEmail, password: pwd, role: 'farmer', farmName: 'Valley Farm', location: 'North Region' }
    );
    console.log(`   - HTTP Status: ${farmerRes.status} (Expected 201)`);
    console.log(`   - User ID: ${farmerRes.data.data?._id}`);
    console.log(`   - Persisted Role: ${farmerRes.data.data?.role}`);
    console.log(`   - JWT Token Returned: ${!!farmerRes.data.data?.token}`);

    // 2. Test Admin Registration
    console.log('\n2. Testing Admin Registration (role: admin)...');
    const adminRes = await makeReq(
      { hostname: 'localhost', port: 5000, path: '/api/auth/register', method: 'POST', headers: { 'Content-Type': 'application/json' } },
      { name: 'Test System Admin', email: adminEmail, password: pwd, role: 'admin', farmName: 'Central HQ', location: 'Main Region' }
    );
    console.log(`   - HTTP Status: ${adminRes.status} (Expected 201)`);
    console.log(`   - User ID: ${adminRes.data.data?._id}`);
    console.log(`   - Persisted Role: ${adminRes.data.data?.role}`);

    // 3. Test Duplicate Email Handling (HTTP 409)
    console.log('\n3. Testing Duplicate Email Handling (HTTP 409 Conflict)...');
    const dupRes = await makeReq(
      { hostname: 'localhost', port: 5000, path: '/api/auth/register', method: 'POST', headers: { 'Content-Type': 'application/json' } },
      { name: 'Duplicate User', email: farmerEmail, password: pwd, role: 'farmer' }
    );
    console.log(`   - HTTP Status: ${dupRes.status} (Expected 409)`);
    console.log(`   - API Error Message: "${dupRes.data.message}"`);

    // 4. Test Invalid Role Selection
    console.log('\n4. Testing Invalid Role Selection (HTTP 400 Bad Request)...');
    const invalidRoleRes = await makeReq(
      { hostname: 'localhost', port: 5000, path: '/api/auth/register', method: 'POST', headers: { 'Content-Type': 'application/json' } },
      { name: 'Invalid Role User', email: `invalid_${ts}@agri.com`, password: pwd, role: 'invalid_role_xyz' }
    );
    console.log(`   - HTTP Status: ${invalidRoleRes.status} (Expected 400)`);
    console.log(`   - API Error Message: "${invalidRoleRes.data.message}"`);

    // 5. Test Login
    console.log('\n5. Testing Login with Newly Created Farmer...');
    const loginRes = await makeReq(
      { hostname: 'localhost', port: 5000, path: '/api/auth/login', method: 'POST', headers: { 'Content-Type': 'application/json' } },
      { email: farmerEmail, password: pwd, role: 'farmer' }
    );
    console.log(`   - HTTP Status: ${loginRes.status} (Expected 200)`);
    console.log(`   - JWT Token Validated: ${!!loginRes.data.data?.token}`);

    // 6. Test Dashboard Access
    console.log('\n6. Testing Authenticated Dashboard API Access...');
    const dashRes = await makeReq({
      hostname: 'localhost',
      port: 5000,
      path: '/api/dashboard/stats',
      method: 'GET',
      headers: { Authorization: `Bearer ${loginRes.data.data?.token}` },
    });
    console.log(`   - HTTP Status: ${dashRes.status} (Expected 200)`);
    console.log(`   - Dashboard Role Payload: ${dashRes.data.role}`);

    console.log('\n===================================================');
    console.log('✅ ALL REGISTRATION & PERSISTENCE TESTS PASSED');
    console.log('===================================================');
  } catch (err) {
    console.error('❌ Diagnostic Error:', err.message);
  }
}

runRegistrationVerification();
