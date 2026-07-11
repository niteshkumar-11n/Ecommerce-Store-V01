const http = require('http');

const loginOptions = {
  hostname: 'localhost',
  port: 5000,
  path: '/api/auth/login',
  method: 'POST',
  headers: {
    'Content-Type': 'application/json'
  }
};

const loginReq = http.request(loginOptions, (res) => {
  let data = '';
  res.on('data', chunk => data += chunk);
  res.on('end', () => {
    const token = JSON.parse(data).token;
    console.log('Got token:', token);
    
    const updateOptions = {
      hostname: 'localhost',
      port: 5000,
      path: '/api/auth/profile',
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      }
    };
    
    const updateReq = http.request(updateOptions, (res2) => {
      let data2 = '';
      console.log('Update Status:', res2.statusCode);
      res2.on('data', chunk => data2 += chunk);
      res2.on('end', () => {
        console.log('Update Response:', data2);
      });
    });
    
    updateReq.write(JSON.stringify({ name: 'Admin', email: 'admin@shopease.com', phone: '1234567890', address: '123 Main St' }));
    updateReq.end();
  });
});

loginReq.write(JSON.stringify({ email: 'admin@shopease.com', password: 'admin123' }));
loginReq.end();
