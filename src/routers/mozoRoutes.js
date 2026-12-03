
const express = require('express');
const router = express.Router();

const mozoController = require('../controllers/mozoController');

const { verificarToken } = require('../middlewares/authMiddleware');
const { verificarRol } = require('../middlewares/roleMiddleware');

// LISTAR PEDIDOS LISTOS
router.get(
    '/',
    verificarToken,
    verificarRol(1, 2),
    mozoController.listarPedidosListos
);

// BUSCAR PEDIDO POR ID
router.get(
    '/:id',
    verificarToken,
    verificarRol(1, 2),
    mozoController.buscarPedidoPorId
);

// ENTREGAR PEDIDO
router.patch(
    '/:id/entregar',
    verificarToken,
    verificarRol(1, 2),
    mozoController.entregarPedido
);

module.exports = router;
