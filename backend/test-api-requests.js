async function testApi() {
  const baseUrl = 'http://localhost:3000';
  
  // 1. Try logging in
  console.log('Logging in...');
  let token = '';
  const loginRes = await fetch(`${baseUrl}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      login: 'test_prod_user@obras.app',
      password: 'password123'
    })
  });
  const data = await loginRes.json();
  token = data.access_token || data.token;

  // 2. Create a product template (POST /product/templates)
  console.log('Creating a product template...');
  try {
    const res = await fetch(`${baseUrl}/product/templates`, {
      method: 'POST',
      headers: { 
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`
      },
      body: JSON.stringify({
        name: 'Excavación de Zanjas Test',
        type: 'service',
        list_price: 450.00
      })
    });
    const result = await res.json();
    console.log('Create response status:', res.status);
    console.log('Create response body:', JSON.stringify(result, null, 2));
  } catch (err) {
    console.error('Create failed:', err.message);
  }

  // 3. Query /product/templates
  console.log('Querying GET /product/templates...');
  try {
    const res = await fetch(`${baseUrl}/product/templates`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    const result = await res.json();
    console.log('GET /product/templates Status:', res.status);
    console.log('GET /product/templates Body:', JSON.stringify(result, null, 2));
  } catch (err) {
    console.error('GET /product/templates FAILED:', err.message);
  }
}

testApi();
