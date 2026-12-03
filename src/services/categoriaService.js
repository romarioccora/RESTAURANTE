const categoriaModel = require('../models/categoriaModel');

// LISTAR CATEGORIAS
async function obtenerCategorias() {
    return await categoriaModel.obtenerCategorias();
}

// BUSCAR CATEGORIA POR ID
async function buscarCategoriaPorId(id) {
    return await categoriaModel.buscarCategoriaPorId(id);
}

// REGISTRAR CATEGORIA
async function registrarCategoria(categoria) {
    return await categoriaModel.registrarCategoria(categoria);
}

// ACTUALIZAR CATEGORIA
async function actualizarCategoria(id, categoria) {
    return await categoriaModel.actualizarCategoria(id, categoria);
}

// LISTAR CATEGORIAS ACTIVAS PARA MENU PUBLICO
async function obtenerCategoriasActivas() {
    return await categoriaModel.obtenerCategoriasActivas();
}

// ELIMINAR CATEGORIA
async function eliminarCategoria(id) {
    return await categoriaModel.eliminarCategoria(id);
}

module.exports = {
    obtenerCategorias,
    buscarCategoriaPorId,
    registrarCategoria,
    actualizarCategoria,
    obtenerCategoriasActivas,
    eliminarCategoria
};