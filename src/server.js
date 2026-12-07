
const http = require('http');
const path = require('path');
const express = require('express');
const { Server } = require('socket.io');
const app = require('./app');
const env = require('./config/env');
const configurarSockets = require('./sockets/socket');

// ========================================
// SERVIDOR HTTP
// ========================================

const server = http.createServer(app);

// ========================================
// PUBLICAR IMAGENES DE PRODUCTOS
// ========================================

app.use(
    '/uploads',
    express.static(path.join(__dirname, 'uploads'))
);

// ========================================
// SOCKET.IO
// ========================================

const io = new Server(server, {
    cors: {
        origin: process.env.CLIENT_URL || '*',
        methods: ['GET', 'POST']
    }
});

configurarSockets(io);

app.set('io', io);

// ========================================
// INICIAR SERVIDOR
// ========================================


const PORT = env.port;

server.listen(PORT, async () => {
    console.log(`Servidor funcionando en http://localhost:${PORT}`);
    console.log(`Imagenes disponibles en http://localhost:${PORT}/uploads/`);

    try {
        const db = require('./config/database');
        const connection = await db.getConnection();

        console.log('Conexion a TiDB Cloud establecida correctamente');

        connection.release();
    } catch (error) {
        console.error('Error de conexion a TiDB Cloud:', error.message);
    }
});


// ========================================
// MANEJO DE ERRORES
// ========================================

server.on('error', (error) => {
    console.error('Error en el servidor:', error.message);
});

// ========================================
// CERRAR SERVIDOR
// ========================================

process.on('SIGINT', () => {
    io.close(() => {
        server.close(() => {
            console.log('Servidor cerrado correctamente');
            process.exit(0);
        });
    });
});


module.exports = server;
