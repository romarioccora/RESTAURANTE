
const cocinaModel = require('../models/cocinaModel');

// LISTAR PEDIDOS PARA COCINA
async function obtenerPedidosCocina() {
    return await cocinaModel.obtenerPedidosCocina();
}

// BUSCAR PEDIDO POR ID
async function buscarPedidoPorId(id) {
    return await cocinaModel.buscarPedidoPorId(id);
}

// OBTENER PRODUCTOS DE UN PEDIDO
async function obtenerProductosPedido(id) {
    return await cocinaModel.obtenerProductosPedido(id);
}

// ACTUALIZAR ESTADO DEL PEDIDO
async function actualizarEstadoPedido(id, estado) {
    return await cocinaModel.actualizarEstadoPedido(id, estado);
}

module.exports = {
    obtenerPedidosCocina,
    buscarPedidoPorId,
    obtenerProductosPedido,
    actualizarEstadoPedido
};
