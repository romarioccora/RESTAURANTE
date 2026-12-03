
const express = require('express');
const router = express.Router();

const { verificarToken } = require('../middlewares/authMiddleware');
const { verificarRol } = require('../middlewares/roleMiddleware');

const usuarioController = require('../controllers/usuarioController');

// INICIAR SESION
router.post('/login', usuarioController.iniciarSesion);

// ROLES OPERATIVOS - SOLO ADMINISTRADOR
router.get('/roles', verificarToken, verificarRol(1), usuarioController.listarRoles);

// LISTAR USUARIOS - SOLO ADMINISTRADOR
router.get(
    '/',
    verificarToken,
    verificarRol(1),
    usuarioController.listarUsuarios
);

// BUSCAR USUARIO - SOLO ADMINISTRADOR
router.get(
    '/:id',
    verificarToken,
    verificarRol(1),
    usuarioController.obtenerUsuario
);

// REGISTRAR USUARIO - SOLO ADMINISTRADOR
router.post(
    '/',
    verificarToken,
    verificarRol(1),
    usuarioController.registrarUsuario
);

module.exports = router;
