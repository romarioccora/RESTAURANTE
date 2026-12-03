
const express = require('express');
const router = express.Router();

const detallePedidoController = require('../controllers/detallePedidoController');

const { verificarToken } = require('../middlewares/authMiddleware');
const { verificarRol } = require('../middlewares/roleMiddleware');

// LISTAR DETALLES
router.get('/', verificarToken, verificarRol(1, 2, 3, 4), detallePedidoController.obtenerDetalles);

// LISTAR DETALLES POR PEDIDO
router.get('/pedido/:pedidoId', verificarToken, verificarRol(1, 2, 3, 4), detallePedidoController.obtenerDetallesPorPedido);

// BUSCAR DETALLE POR ID
router.get('/:id', verificarToken, verificarRol(1, 2, 3, 4), detallePedidoController.buscarDetallePorId);

// CREAR DETALLE
router.post('/', verificarToken, verificarRol(1, 2), detallePedidoController.crearDetalle);

// ACTUALIZAR DETALLE
router.put('/:id', verificarToken, verificarRol(1, 2), detallePedidoController.actualizarDetalle);

// ELIMINAR DETALLE
router.delete('/:id', verificarToken, verificarRol(1), detallePedidoController.eliminarDetalle);

module.exports = router;
