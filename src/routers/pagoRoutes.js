
const express = require('express');
const router = express.Router();

const pagoController = require('../controllers/pagoController');

const { verificarToken } = require('../middlewares/authMiddleware');
const { verificarRol } = require('../middlewares/roleMiddleware');

// LISTAR PAGOS
router.get('/', verificarToken, verificarRol(1, 4), pagoController.obtenerPagos);

// BUSCAR PAGOS POR PEDIDO
router.get('/pedido/:pedido_id', verificarToken, verificarRol(1, 2, 4), pagoController.buscarPagosPorPedido);

// BUSCAR PAGO POR ID
router.get('/:id', verificarToken, verificarRol(1, 4), pagoController.buscarPagoPorId);

// REGISTRAR PAGO
router.post('/', verificarToken, verificarRol(1, 2, 4), pagoController.crearPago);

// CONFIRMAR PAGO (ADMINISTRADOR Y CAJERO)
router.patch('/:id/confirmar', verificarToken, verificarRol(1, 4), pagoController.confirmarPago);

// RECHAZAR PAGO (ADMINISTRADOR Y CAJERO)
router.patch('/:id/rechazar', verificarToken, verificarRol(1, 4), pagoController.rechazarPago);

module.exports = router;

