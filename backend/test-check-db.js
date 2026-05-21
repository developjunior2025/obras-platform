const mysql = require('c:/Users/username/pruebas/obras-platform/backend/node_modules/mysql2');

const connection = mysql.createConnection({
  host: 'localhost',
  port: 3307,
  user: 'root',
  password: 'obras2024',
  database: 'obras_platform'
});

connection.connect((err) => {
  if (err) {
    console.error('Error connecting:', err);
    return;
  }
  
  connection.query('SELECT * FROM res_users', (err, users) => {
    if (err) {
      console.error('Error querying users:', err);
      connection.end();
      return;
    }
    console.log('--- USERS ---');
    console.log(users.map(u => ({ id: u.id, login: u.login, partner_id: u.partner_id })));

    connection.query('SELECT * FROM res_partner', (err, partners) => {
      if (err) {
        console.error('Error querying partners:', err);
      } else {
        console.log('--- PARTNERS ---');
        console.log(partners.map(p => ({ id: p.id, name: p.name, email: p.email, vat: p.vat })));
      }
      connection.end();
    });
  });
});
