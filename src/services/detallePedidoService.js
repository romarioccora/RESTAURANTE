const detallePedidoModel = require('../models/detallePedidoModel')

// LISTAR TODOS LOS DETALLES
async function obtenerDetalles() {
    return await detallePedidoModel.obtenerDetalles();
}

// BUSCAR DETALLE POR ID
async function buscarDetallePorId(id) {
    return await detallePedidoModel.buscarDetallePorId(id);
}

// LISTAR DETALLES DE UN PEDIDO
async function obtenerDetallesPorPedido(pedido_id) {
    return await detallePedidoModel.obtenerDetallesPorPedido(pedido_id);
}

// REGISTRAR DETALLE
async function registrarDetalle(detalle) {
    return await detallePedidoModel.registrarDetalle(detalle);
}

// ACTUALIZAR DETALLE
async function actualizarDetalle(id, detalle) {
    return await detallePedidoModel.actualizarDetalle(id, detalle);
}

// ELIMINAR DETALLE
async function eliminarDetalle(id) {
    return await detallePedidoModel.eliminarDetalle(id);
}

// EXPORTAR
module.exports = {
    obtenerDetalles,
    buscarDetallePorId,
    obtenerDetallesPorPedido,
    registrarDetalle,
    actualizarDetalle,
    eliminarDetalle
};