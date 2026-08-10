const http = require('http');

const data = JSON.stringify({
  name: 'Test Farmer',
  email: 'testfarmer@agri.com',
  password: 'password123',
  role: 'farmer',
  farmName: 'Test Green Acres',
  location: 'Valley',
});

const req = http.request(
  {
    hostname: 'localhost',
    port: 5000,
    path: '/api/auth/register',
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Content-Length': data.length,
    },
  },
  (res) => {
    let body = '';
    res.on('data', (chunk) => (body += chunk));
    res.on('end', () => {
      console.log(`[HTTP STATUS] ${res.statusCode}`);
      console.log(`[HTTP BODY] ${body}`);
    });
  }
);

req.on('error', (e) => {
  console.error(`[HTTP ERROR] ${e.message}`);
});

req.write(data);
req.end();
