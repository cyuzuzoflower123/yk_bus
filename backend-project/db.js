const mysql = require('mysql2/promise');

const db = mysql.createPool({
    host: 'localhost',
    user: 'root',
    password: '',
    database: 'yk_company',
});

db.query('SELECT 1')
    .then(() => {
        console.log('MySQL connected to yk_company');
    })
    .catch((err) => {
        console.log('MySQL connection error:', err);
    });

module.exports = db;
