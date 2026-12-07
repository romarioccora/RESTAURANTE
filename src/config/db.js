
const mysql = require('mysql2/promise');
const fs = require('fs');
const env = require('./env');

const pool = mysql.createPool({
    host: env.database.host,
    port: env.database.port,
    user: env.database.user,
    password: env.database.password,
    database: env.database.name,

    ssl: {
        ca: fs.readFileSync(
            process.env.DB_SSL_CA_PATH || '/etc/secrets/ca.pem'
        ),
        rejectUnauthorized: true
    },

    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
});

module.exports = pool;
