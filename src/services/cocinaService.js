
const cocinaRepository = require('../repositories/cocinaRepository');

// LISTAR PEDIDOS PARA COCINA
async function obtenerPedidosCocina() {
    return await cocinaRepository.obtenerPedidosCocina();
}

// BUSCAR PEDIDO POR ID
async function buscarPedidoPorId(id) {
    return await cocinaRepository.buscarPedidoPorId(id);
}

// OBTENER PRODUCTOS DE UN PEDIDO
async function obtenerProductosPedido(id) {
    return await cocinaRepository.obtenerProductosPedido(id);
}

// ACTUALIZAR ESTADO DEL PEDIDO
async function actualizarEstadoPedido(id, estado) {
    return await cocinaRepository.actualizarEstadoPedido(id, estado);
}

module.exports = {
    obtenerPedidosCocina,
    buscarPedidoPorId,
    obtenerProductosPedido,
    actualizarEstadoPedido
};
