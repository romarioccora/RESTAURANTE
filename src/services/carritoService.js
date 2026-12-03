const carritoModel = require('../models/carritoModel');
const sesionMesaService = require('./sesionMesaService');
const productoModel = require('../models/productoModel');

async function obtenerOCrearCarrito(sesion_id) {
    const id = Number(sesion_id);
    if (!Number.isInteger(id) || id <= 0) throw new Error('La sesión indicada no es válida');
    const sesion = await sesionMesaService.buscarSesionPorId(id);
    if (!sesion || sesion.estado !== 'activa') throw new Error('La sesión no existe o no está activa');
    let carrito = await carritoModel.buscarCarritoActivo(id);
    if (!carrito) {
        const carritoId = await carritoModel.crearCarrito(id);
        if (!carritoId) throw new Error('No se pudo crear el carrito para esta sesión');
        carrito = await carritoModel.buscarCarritoPorId(carritoId);
    }
    return carrito;
}

async function validarCarritoActivo(carrito_id) {
    const id = Number(carrito_id);
    if (!Number.isInteger(id) || id <= 0) throw new Error('El ID del carrito no es válido');
    const carrito = await carritoModel.buscarCarritoPorId(id);
    if (!carrito || carrito.estado !== 'activo') throw new Error('El carrito no existe o no está activo');
    return carrito;
}

async function agregarProducto(carrito_id, producto_id, cantidad) {
    const carrito = await validarCarritoActivo(carrito_id);
    const productoId = Number(producto_id);
    const qty = Number(cantidad);
    if (!Number.isInteger(productoId) || productoId <= 0) throw new Error('El producto no es válido');
    if (!Number.isInteger(qty) || qty <= 0 || qty > 65535) throw new Error('La cantidad debe ser un entero mayor que cero');
    const producto = await productoModel.buscarProductoPorId(productoId);
    if (!producto || !producto.disponible) throw new Error('El producto no existe o no está disponible');
    await carritoModel.agregarProducto(carrito.id, productoId, qty, producto.precio);
    return obtenerCarrito(carrito.id);
}

async function obtenerCarrito(carrito_id) {
    const carrito = await carritoModel.buscarCarritoPorId(Number(carrito_id));
    if (!carrito) throw new Error('El carrito no existe');
    const productos = await carritoModel.obtenerProductos(carrito.id);
    const total = productos.reduce((sum, p) => sum + Math.round(Number(p.precio) * 100) * Number(p.cantidad), 0);
    return {
        carrito, productos,
        cantidad_productos: productos.reduce((sum, p) => sum + Number(p.cantidad), 0),
        total: Number((total / 100).toFixed(2))
    };
}

async function actualizarCantidad(carrito_id, producto_id, cantidad) {
    const carrito = await validarCarritoActivo(carrito_id);
    const productoId = Number(producto_id);
    const qty = Number(cantidad);
    if (!Number.isInteger(qty) || qty <= 0 || qty > 65535) throw new Error('La cantidad debe ser un entero mayor que cero');
    const producto = await productoModel.buscarProductoPorId(productoId);
    if (!producto || !producto.disponible) throw new Error('El producto no existe o no está disponible');
    const changed = await carritoModel.actualizarCantidad(carrito.id, productoId, qty);
    if (!changed) throw new Error('El producto no se encuentra en el carrito');
    return obtenerCarrito(carrito.id);
}

async function eliminarProducto(carrito_id, producto_id) {
    const carrito = await validarCarritoActivo(carrito_id);
    const deleted = await carritoModel.eliminarProducto(carrito.id, Number(producto_id));
    if (!deleted) throw new Error('El producto no está en el carrito');
    return obtenerCarrito(carrito.id);
}

async function vaciarCarrito(carrito_id) {
    const carrito = await validarCarritoActivo(carrito_id);
    await carritoModel.vaciarCarrito(carrito.id);
    return obtenerCarrito(carrito.id);
}

async function cancelarCarrito(carrito_id) {
    const carrito = await validarCarritoActivo(carrito_id);
    await carritoModel.actualizarEstado(carrito.id, 'cancelado');
    return { mensaje: 'Carrito cancelado correctamente' };
}

module.exports = { obtenerOCrearCarrito, agregarProducto, obtenerCarrito, actualizarCantidad, eliminarProducto, vaciarCarrito, cancelarCarrito };
