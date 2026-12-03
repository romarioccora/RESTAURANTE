
const express = require('express');
const router = express.Router();

const sesionMesaController = require('../controllers/sesionMesaController');

// CREAR O RECUPERAR SESION MEDIANTE QR
router.post(
    '/',
    sesionMesaController.iniciarSesion
);

// OBTENER SESION ACTIVA DE UNA MESA
router.get(
    '/mesa/:mesa_id',
    sesionMesaController.obtenerSesionActiva
);

// BUSCAR SESION POR CODIGO
router.get(
    '/:codigo',
    sesionMesaController.obtenerSesionPorCodigo
);

module.exports = router;
