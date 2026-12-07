
const express = require('express');
const path = require('path');

const { helmetConfig, corsConfig } = require('./config/security');

const app = express();

// ========================================
// RUTAS
// ========================================

const usuarioRoutes = require('./routers/usuarioRoutes');
const mesaRoutes = require('./routers/mesaRoutes');
const categoriaRoutes = require('./routers/categoriaRoutes');
const menuRoutes = require('./routers/menuRoutes');
const detallePedidoRoutes = require('./routers/detallePedidoRoutes');
const pedidoRoutes = require('./routers/pedidoRoutes');
const pagoRoutes = require('./routers/pagoRoutes');
const cocinaRoutes = require('./routers/cocinaRoutes');
const mozoRoutes = require('./routers/mozoRoutes');
const reportesRoutes = require('./routers/reportesRoutes');
const qrRoutes = require('./routers/qrRoutes');
const asistenteRoutes = require('./routers/asistenteRoutes');
const sesionMesaRoutes = require('./routers/sesionMesaRoutes');
const carritoRoutes = require('./routers/carritoRoutes');
const errorMiddleware = require('./middlewares/errorMiddleware');

// ========================================
// SEGURIDAD Y PROCESAMIENTO
// ========================================

app.use(helmetConfig);
app.use(corsConfig);

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ========================================
// ARCHIVOS PUBLICOS
// ========================================

const publicPath = path.join(__dirname, '..', 'public');

app.use(express.static(publicPath));

app.use(
    '/img',
    express.static(path.join(__dirname, '..', 'img'))
);

// ========================================
// VISTAS
// ========================================

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, '..', 'views'));

// ========================================
// INICIO DE SESION
// ========================================

app.get('/', (req, res) => {
    res.sendFile(path.join(publicPath, 'pages', 'login.html'));
});

// ========================================
// ACCESO AL MENU POR TOKEN
// ========================================

app.get('/menu/mesa/:token', (req, res) => {
    res.sendFile(path.join(publicPath, 'pages', 'menu.html'));
});

// ========================================
// COMPROBACION
// ========================================

app.get('/health', (req, res) => {
    res.status(200).json({
        status: 'OK',
        message: 'Servidor funcionando'
    });
});

// ========================================
// API
// ========================================

app.use('/api/usuarios', usuarioRoutes);
app.use('/api/mesas', mesaRoutes);
app.use('/api/categorias', categoriaRoutes);
app.use('/api/menu', menuRoutes);
app.use('/api/detalle-pedidos', detallePedidoRoutes);
app.use('/api/pedidos', pedidoRoutes);
app.use('/api/pagos', pagoRoutes);
app.use('/api/cocina', cocinaRoutes);
app.use('/api/mozo', mozoRoutes);
app.use('/api/reportes', reportesRoutes);
app.use('/api/qr', qrRoutes);
app.use('/api/asistente', asistenteRoutes);
app.use('/api/sesiones', sesionMesaRoutes);
app.use('/api/carritos', carritoRoutes);

// ========================================
// ERRORES
// ========================================

app.use(errorMiddleware);

app.use((req, res) => {
    res.status(404).json({
        status: 'ERROR',
        message: 'Ruta no encontrada'
    });
});

module.exports = app;
