const mysql = require('mysql2');

const connection = mysql.createConnection({
  host: 'localhost',
  port: 3307,
  user: 'root',
  password: 'obras2024',
  database: 'obras_platform'
});

connection.connect((err) => {
  if (err) {
    console.error('Error connecting to MySQL: ', err);
    process.exit(1);
  }
  console.log('Connected to MySQL successfully!');

  // Query account_move
  connection.query('SELECT * FROM account_move', (err, results) => {
    if (err) {
      console.error('Error querying account_move: ', err);
    } else {
      console.log('Invoices in database:', results);
    }
    connection.end();
  });
});
