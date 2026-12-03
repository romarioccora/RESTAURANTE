
const express = require('express');
const router = express.Router();

const menuController = require('../controllers/menuController');

const { verificarToken } = require('../middlewares/authMiddleware');
const { verificarRol } = require('../middlewares/roleMiddleware');
const uploadImagen = require('../middlewares/uploadImagen');

// ========================================
// MENU DIGITAL PUBLICO
// ========================================

router.get(
    '/publico/categorias',
    menuController.listarCategoriasPublicas
);

router.get(
    '/publico/productos',
    menuController.listarProductosPublicos
);

router.get(
    '/publico/categoria/:categoria_id',
    menuController.listarProductosPublicosPorCategoria
);

// ========================================
// OPERACIONES PROTEGIDAS
// ========================================

// LISTAR PRODUCTOS
router.get(
    '/',
    verificarToken,
    verificarRol(1, 2, 3, 4),
    menuController.listarProductos
);

// BUSCAR PRODUCTOS
router.get(
    '/buscar',
    verificarToken,
    verificarRol(1, 2, 3, 4),
    menuController.buscarProductoPorNombre
);

// LISTAR POR CATEGORIA
router.get(
    '/categoria/:categoria_id',
    verificarToken,
    verificarRol(1, 2, 3, 4),
    menuController.listarProductosPorCategoria
);

// REGISTRAR PRODUCTO CON IMAGEN
router.post(
    '/',
    verificarToken,
    verificarRol(1),
    uploadImagen.single('imagen'),
    menuController.crearProducto
);

// MODIFICAR PRODUCTO CON IMAGEN
router.put(
    '/:id',
    verificarToken,
    verificarRol(1),
    uploadImagen.single('imagen'),
    menuController.modificarProducto
);

// ACTUALIZAR DISPONIBILIDAD
router.patch(
    '/:id/disponibilidad',
    verificarToken,
    verificarRol(1, 3),
    menuController.actualizarDisponibilidad
);

// ELIMINAR PRODUCTO
router.delete(
    '/:id',
    verificarToken,
    verificarRol(1),
    menuController.eliminarProducto
);

// OBTENER PRODUCTO POR ID
router.get(
    '/:id',
    verificarToken,
    verificarRol(1, 2, 3, 4),
    menuController.obtenerProducto
);

module.exports = router;
