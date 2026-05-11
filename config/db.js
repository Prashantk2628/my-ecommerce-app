const mysql = require('mysql2');

const db = mysql.createConnection({
    host: '127.0.0.1',  // <-- CHANGED THIS FROM 'localhost'
    user: 'root',       
    password: '', // <-- Make sure your workbench password is here!
    database: 'ecommerce_db'
});

db.connect((err) => {
    if (err) {
        console.error('Database connection failed: ' + err.stack);
        return;
    }
    console.log('Connected to MySQL database successfully.');
});

module.exports = db;