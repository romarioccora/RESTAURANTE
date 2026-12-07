
const mysql = require('mysql2/promise');
const fs = require('fs');
const path = require('path');
const env = require('./env');

// Ruta del certificado SSL
const rutaCertificado = process.env.DB_SSL_CA_PATH ||
    path.join(process.env.USERPROFILE || '', 'Documents', 'ca.pem');

const pool = mysql.createPool({
    host: env.database.host,
    port: env.database.port,
    user: env.database.user,
    password: env.database.password,
    database: env.database.name,

    ssl: {
        ca: fs.readFileSync(rutaCertificado),
        rejectUnauthorized: true
    },

    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
});

module.exports = pool;
