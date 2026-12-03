
const express = require('express');
const router = express.Router();

const qrController = require('../controllers/qrController');

const { verificarToken } = require('../middlewares/authMiddleware');
const { verificarRol } = require('../middlewares/roleMiddleware');

// ========================================
// RUTAS PUBLICAS PARA CLIENTES
// ========================================

// LISTAR QR DE MESAS DISPONIBLES
router.get(
    '/publicos',
    qrController.listarQRPublicos
);

// OBTENER MENU MEDIANTE TOKEN QR
router.get(
    '/menu/:token',
    qrController.obtenerMenuPorQR
);

// ========================================
// RUTAS PRIVADAS PARA ADMINISTRADOR
// ========================================

// GENERAR QR DE UNA MESA
router.get(
    '/mesa/:id',
    verificarToken,
    verificarRol(1),
    qrController.generarQR
);

// GENERAR QR DE TODAS LAS MESAS
router.post(
    '/todas',
    verificarToken,
    verificarRol(1),
    qrController.generarQRTodasLasMesas
);

module.exports = router;
