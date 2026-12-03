
const productoModel = require('../models/productoModel')

//LISTAR TODOS LOS PRODUCTOS
async function obtenerProductos() {
    return await productoModel.obtenerProductos()
}

//BUSCAR PRODUCTO POR ID
async function buscarProductoPorId(id) {
    return await productoModel.buscarProductoPorId(id)
}

//LISTAR PRODUCTOS POR CATEGORIA
async function obtenerProductosPorCategoria(categoria_id) {
    return await productoModel.obtenerProductosPorCategoria(categoria_id)
}

//REGISTRAR PRODUCTO
async function registrarProducto(producto) {
    return await productoModel.registrarProducto(producto)
}

//ACTUALIZAR PRODUCTO
async function actualizarProducto(id, producto) {
    return await productoModel.actualizarProducto(id, producto)
}

//CAMBIAR DISPONIBILIDAD DEL PRODUCTO
async function cambiarDisponibilidad(id, disponible) {
    return await productoModel.cambiarDisponibilidad(id, disponible)
}

// BUSCAR PRODUCTOS POR NOMBRE
async function buscarProductosPorNombre(nombre) {
    return await productoModel.buscarProductosPorNombre(nombre)
}

//ELIMINAR PRODUCTO
async function eliminarProducto(id) {
    return await productoModel.eliminarProducto(id)
}
// LISTAR PRODUCTOS PUBLICOS
async function obtenerProductosPublicos() {
    return await productoModel.obtenerProductosPublicos()
}

// LISTAR PRODUCTOS PUBLICOS POR CATEGORIA
async function obtenerProductosPublicosPorCategoria(categoria_id) {
    return await productoModel.obtenerProductosPublicosPorCategoria(categoria_id);
}

module.exports = {
    obtenerProductos,
    buscarProductoPorId,
    obtenerProductosPorCategoria,
    registrarProducto,
    actualizarProducto,
     obtenerProductosPublicos,
    cambiarDisponibilidad,
    buscarProductosPorNombre,
    eliminarProducto,
    obtenerProductosPublicosPorCategoria
}
