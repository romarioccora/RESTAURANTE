
const express = require('express');
const router = express.Router();

const reportesController = require('../controllers/reportesController');

const { verificarToken } = require('../middlewares/authMiddleware');
const { verificarRol } = require('../middlewares/roleMiddleware');

// VENTAS DEL DIA
router.get(
    '/ventas-dia',
    verificarToken,
    verificarRol(1, 4),
    reportesController.ventasDelDia
);

// VENTAS POR RANGO DE FECHAS
router.get(
    '/ventas-fecha',
    verificarToken,
    verificarRol(1, 4),
    reportesController.ventasPorFecha
);

// PRODUCTOS MAS VENDIDOS
router.get(
    '/productos-mas-vendidos',
    verificarToken,
    verificarRol(1, 4),
    reportesController.productosMasVendidos
);

// PEDIDOS POR ESTADO
router.get(
    '/pedidos-estado',
    verificarToken,
    verificarRol(1, 3, 4),
    reportesController.pedidosPorEstado
);

// VENTAS POR METODO DE PAGO
router.get(
    '/ventas-metodo-pago',
    verificarToken,
    verificarRol(1, 4),
    reportesController.ventasPorMetodoPago
);

module.exports = router;
