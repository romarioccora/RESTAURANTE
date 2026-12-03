const express = require('express');
const router = express.Router();
const controller = require('../controllers/carritoController');

// El parámetro es sesion_id, no mesa_id.
router.post('/sesion/:sesion_id', controller.obtenerOCrearCarrito);
router.post('/:id/productos', controller.agregarProducto);
router.get('/:id', controller.obtenerCarrito);
router.put('/:id/productos/:producto_id', controller.actualizarCantidad);
router.delete('/:id/productos/:producto_id', controller.eliminarProducto);
router.delete('/:id/productos', controller.vaciarCarrito);
router.patch('/:id/cancelar', controller.cancelarCarrito);
module.exports = router;
