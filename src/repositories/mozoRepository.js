
const mozoModel = require('../models/mozoModel');

// LISTAR PEDIDOS LISTOS
async function obtenerPedidosListos() {
    return await mozoModel.obtenerPedidosListos();
}

// BUSCAR PEDIDO POR ID
async function buscarPedidoPorId(id) {
    return await mozoModel.buscarPedidoPorId(id);
}

// OBTENER PRODUCTOS DEL PEDIDO
async function obtenerProductosPedido(id) {
    return await mozoModel.obtenerProductosPedido(id);
}

// ENTREGAR PEDIDO
async function entregarPedido(id) {
    return await mozoModel.entregarPedido(id);
}

module.exports = {
    obtenerPedidosListos,
    buscarPedidoPorId,
    obtenerProductosPedido,
    entregarPedido
};
