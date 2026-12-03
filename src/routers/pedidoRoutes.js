
const express = require('express');
const router = express.Router();

const pedidoController = require('../controllers/pedidoController');

const { verificarToken } = require('../middlewares/authMiddleware');
const { verificarRol } = require('../middlewares/roleMiddleware');

// PEDIDOS DESDE QR (PÚBLICO)
router.post('/publico', pedidoController.registrarPedidoPublico);
router.post('/desde-carrito', pedidoController.registrarPedidoDesdeCarrito);

// CONSULTAR PEDIDOS: ADMIN, MOZO Y COCINA
router.get(
    '/',
    verificarToken,
    verificarRol(1, 2, 3),
    pedidoController.obtenerPedidos
);

// BUSCAR PEDIDO
router.get(
    '/:id',
    verificarToken,
    verificarRol(1, 2, 3),
    pedidoController.buscarPedidoPorId
);

// REGISTRAR PEDIDO: ADMIN Y MOZO
router.post(
    '/',
    verificarToken,
    verificarRol(1, 2),
    pedidoController.registrarPedido
);

// ACTUALIZAR ESTADO: ADMIN Y COCINA
router.put(
    '/:id/estado',
    verificarToken,
    verificarRol(1, 3),
    pedidoController.actualizarEstado
);

// ELIMINAR PEDIDO: SOLO ADMIN
router.delete(
    '/:id',
    verificarToken,
    verificarRol(1),
    pedidoController.eliminarPedido
);

module.exports = router;
