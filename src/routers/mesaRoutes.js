const express = require('express');
const router = express.Router();

const mesaController = require('../controllers/mesaController');
const { verificarToken } = require('../middlewares/authMiddleware');
const { verificarRol } = require('../middlewares/roleMiddleware');

// VALIDAR QR DE MESA (PÚBLICO)
router.get('/qr', mesaController.buscarMesaPorCodigoQR);

// LISTAR MESAS
router.get('/', verificarToken, verificarRol(1, 2), mesaController.listarMesas);

// OBTENER MESA
router.get('/:id', verificarToken, verificarRol(1, 2), mesaController.obtenerMesa);

// CREAR MESA
router.post('/', verificarToken, verificarRol(1), mesaController.crearMesa);

// MODIFICAR MESA
router.put('/:id', verificarToken, verificarRol(1), mesaController.modificarMesa);

// ELIMINAR MESA
router.delete('/:id', verificarToken, verificarRol(1), mesaController.eliminarMesa);

// CAMBIAR ESTADO DE MESA
router.patch(
    '/:id/estado',
    verificarToken,
    verificarRol(1),
    mesaController.cambiarEstadoMesa
);

module.exports = router;