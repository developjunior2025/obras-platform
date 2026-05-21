async function testInvoice() {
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

  // 2. Create invoice (POST /accounting/invoices)
  console.log('Creating an invoice...');
  try {
    const res = await fetch(`${baseUrl}/accounting/invoices`, {
      method: 'POST',
      headers: { 
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`
      },
      body: JSON.stringify({
        name: 'INV-TEST-001',
        move_type: 'out_invoice',
        partner_id: 3,
        amount_total: 15000,
        amount_residual: 15000,
        invoice_date: '2026-05-20',
        invoice_date_due: '2026-06-20',
        state: 'draft'
      })
    });
    const result = await res.json();
    console.log('Create invoice status:', res.status);
    console.log('Create invoice response:', JSON.stringify(result, null, 2));
  } catch (err) {
    console.error('Create invoice failed:', err.message);
  }
}

testInvoice();
