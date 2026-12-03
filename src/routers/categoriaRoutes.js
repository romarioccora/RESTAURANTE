
const express = require('express');
const router = express.Router();

const categoriaController = require('../controllers/categoriaController');

const { verificarToken } = require('../middlewares/authMiddleware');
const { verificarRol } = require('../middlewares/roleMiddleware');

// RUTAS DE CATEGORIAS

// LISTAR CATEGORIAS
router.get('/', verificarToken, verificarRol(1, 2, 3, 4), categoriaController.listarCategorias);

// OBTENER CATEGORIA
router.get('/:id', verificarToken, verificarRol(1, 2, 3, 4), categoriaController.obtenerCategoria);

// REGISTRAR CATEGORIA
router.post('/', verificarToken, verificarRol(1), categoriaController.registrarCategoria);

// ACTUALIZAR CATEGORIA
router.put('/:id', verificarToken, verificarRol(1), categoriaController.actualizarCategoria);

// ELIMINAR CATEGORIA
router.delete('/:id', verificarToken, verificarRol(1), categoriaController.eliminarCategoria);

module.exports = router;
