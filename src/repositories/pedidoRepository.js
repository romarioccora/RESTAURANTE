
const pedidoModel = require('../models/pedidoModel')

// LISTAR PEDIDOS
async function obtenerPedidos() {
    return await pedidoModel.obtenerPedidos();
}

// BUSCAR PEDIDO POR ID
async function buscarPedidoPorId(id) {
    return await pedidoModel.buscarPedidoPorId(id);
}

// REGISTRAR PEDIDO
async function registrarPedido(pedido) {
    return await pedidoModel.registrarPedido(pedido);
}

// ACTUALIZAR ESTADO
async function actualizarEstado(id, estado) {
    return await pedidoModel.actualizarEstado(id, estado);
}

// ELIMINAR PEDIDO
async function eliminarPedido(id) {
    return await pedidoModel.eliminarPedido(id);
}

// REGISTRAR PEDIDO DESDE EL CARRITO
async function registrarPedidoDesdeCarrito(datos) {
    return await pedidoModel.registrarPedidoDesdeCarrito(datos);
}

// EXPORTAR
module.exports = {
    obtenerPedidos,
    buscarPedidoPorId,
    registrarPedido,
    actualizarEstado,
    eliminarPedido,
    registrarPedidoDesdeCarrito
};
