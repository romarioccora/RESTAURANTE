const carritoService = require('../services/carritoService');

async function obtenerOCrearCarrito(req, res, next) {
    try {
        const carrito = await carritoService.obtenerOCrearCarrito(req.params.sesion_id);
        res.status(200).json({ mensaje: 'Carrito obtenido correctamente', datos: carrito });
    } catch (error) { next(error); }
}
async function agregarProducto(req, res, next) {
    try {
        const { producto_id, cantidad } = req.body;
        const datos = await carritoService.agregarProducto(req.params.id, producto_id, cantidad);
        res.status(200).json({ mensaje: 'Producto agregado correctamente', datos });
    } catch (error) { next(error); }
}
async function obtenerCarrito(req, res, next) {
    try {
        const datos = await carritoService.obtenerCarrito(req.params.id);
        res.status(200).json({ mensaje: 'Carrito consultado correctamente', datos });
    } catch (error) { next(error); }
}
async function actualizarCantidad(req, res, next) {
    try {
        const datos = await carritoService.actualizarCantidad(req.params.id, req.params.producto_id, req.body.cantidad);
        res.status(200).json({ mensaje: 'Cantidad actualizada correctamente', datos });
    } catch (error) { next(error); }
}
async function eliminarProducto(req, res, next) {
    try {
        const datos = await carritoService.eliminarProducto(req.params.id, req.params.producto_id);
        res.status(200).json({ mensaje: 'Producto eliminado correctamente', datos });
    } catch (error) { next(error); }
}
async function vaciarCarrito(req, res, next) {
    try {
        const datos = await carritoService.vaciarCarrito(req.params.id);
        res.status(200).json({ mensaje: 'Carrito vaciado correctamente', datos });
    } catch (error) { next(error); }
}
async function cancelarCarrito(req, res, next) {
    try { res.status(200).json(await carritoService.cancelarCarrito(req.params.id)); }
    catch (error) { next(error); }
}
module.exports = { obtenerOCrearCarrito, agregarProducto, obtenerCarrito, actualizarCantidad, eliminarProducto, vaciarCarrito, cancelarCarrito };
