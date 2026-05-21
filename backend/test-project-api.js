async function testProject() {
  const baseUrl = 'http://localhost:3000';
  
  // 1. Log in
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

  // 2. Create project (POST /project/projects)
  console.log('Creating a project...');
  try {
    const res = await fetch(`${baseUrl}/project/projects`, {
      method: 'POST',
      headers: { 
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`
      },
      body: JSON.stringify({
        name: 'Edificio Residencial Las Palmas Test',
        amount_budget: 1500000,
        state: 'draft',
        active: true
      })
    });
    const result = await res.json();
    console.log('Create project status:', res.status);
    console.log('Create project response:', JSON.stringify(result, null, 2));
  } catch (err) {
    console.error('Create project failed:', err.message);
  }

  // 3. Get projects (GET /project/projects)
  console.log('Querying GET /project/projects...');
  try {
    const res = await fetch(`${baseUrl}/project/projects`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    const result = await res.json();
    console.log('GET /project/projects Status:', res.status);
    console.log('GET /project/projects Body:', JSON.stringify(result, null, 2));
  } catch (err) {
    console.error('GET /project/projects FAILED:', err.message);
  }
}

testProject();
