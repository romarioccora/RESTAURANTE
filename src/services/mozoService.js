
const mozoRepository = require('../repositories/mozoRepository');

// LISTAR PEDIDOS LISTOS
async function obtenerPedidosListos() {
    return await mozoRepository.obtenerPedidosListos();
}

// BUSCAR PEDIDO POR ID
async function buscarPedidoPorId(id) {
    return await mozoRepository.buscarPedidoPorId(id);
}

// OBTENER PRODUCTOS DEL PEDIDO
async function obtenerProductosPedido(id) {
    return await mozoRepository.obtenerProductosPedido(id);
}

// ENTREGAR PEDIDO
async function entregarPedido(id) {
    return await mozoRepository.entregarPedido(id);
}

module.exports = {
    obtenerPedidosListos,
    buscarPedidoPorId,
    obtenerProductosPedido,
    entregarPedido
};
