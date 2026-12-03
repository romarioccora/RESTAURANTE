
const productoRepository = require('../repositories/productoRepository');

// ========================================
// LISTAR TODOS LOS PRODUCTOS
// ========================================
async function obtenerProductos() {
    return await productoRepository.obtenerProductos();
}

// ========================================
// BUSCAR PRODUCTO POR ID
// ========================================
async function buscarProductoPorId(id) {
    return await productoRepository.buscarProductoPorId(id);
}

// ========================================
// LISTAR PRODUCTOS POR CATEGORIA
// ========================================
async function obtenerProductosPorCategoria(categoria_id) {
    return await productoRepository.obtenerProductosPorCategoria(categoria_id);
}

// ========================================
// BUSCAR PRODUCTOS POR NOMBRE
// ========================================
async function buscarProductosPorNombre(nombre) {
    return await productoRepository.buscarProductosPorNombre(nombre);
}

// ========================================
// REGISTRAR PRODUCTO
// ========================================
async function registrarProducto(producto) {
    return await productoRepository.registrarProducto(producto);
}

// ========================================
// ACTUALIZAR PRODUCTO
// ========================================
async function actualizarProducto(id, producto) {
    return await productoRepository.actualizarProducto(id, producto);
}

// ========================================
// CAMBIAR DISPONIBILIDAD
// ========================================
async function cambiarDisponibilidad(id, disponible) {
    return await productoRepository.cambiarDisponibilidad(id, disponible);
}

// ========================================
// ELIMINAR PRODUCTO
// ========================================
async function eliminarProducto(id) {
    return await productoRepository.eliminarProducto(id);
}

// ========================================
// LISTAR PRODUCTOS PUBLICOS
// ========================================
async function obtenerProductosPublicos() {
    return await productoRepository.obtenerProductosPublicos();
}

// ========================================
// LISTAR PRODUCTOS PUBLICOS POR CATEGORIA
// ========================================
async function obtenerProductosPublicosPorCategoria(categoria_id) {
    return await productoRepository.obtenerProductosPublicosPorCategoria(categoria_id);
}

// ========================================
// EXPORTAR FUNCIONES
// ========================================
module.exports = {
    obtenerProductos,
    buscarProductoPorId,
    obtenerProductosPorCategoria,
    buscarProductosPorNombre,
    registrarProducto,
    actualizarProducto,
    cambiarDisponibilidad,
    eliminarProducto,
    obtenerProductosPublicos,
    obtenerProductosPublicosPorCategoria
};
