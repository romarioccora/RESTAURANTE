
const express = require('express');
const router = express.Router();

const cocinaController = require('../controllers/cocinaController');

const { verificarToken } = require('../middlewares/authMiddleware');
const { verificarRol } = require('../middlewares/roleMiddleware');

// LISTAR PEDIDOS PARA COCINA
router.get(
    '/',
    verificarToken,
    verificarRol(1, 3),
    cocinaController.listarPedidosCocina
);

// BUSCAR PEDIDO POR ID
router.get(
    '/:id',
    verificarToken,
    verificarRol(1, 3),
    cocinaController.buscarPedidoPorId
);

// ACTUALIZAR ESTADO DEL PEDIDO
router.patch(
    '/:id/estado',
    verificarToken,
    verificarRol(1, 3),
    cocinaController.actualizarEstadoPedido
);

module.exports = router;
