
const pedidoRepository = require('../repositories/pedidoRepository')

// LISTAR PEDIDOS
async function obtenerPedidos() {
    return await pedidoRepository.obtenerPedidos();
}

// BUSCAR PEDIDO POR ID
async function buscarPedidoPorId(id) {
    return await pedidoRepository.buscarPedidoPorId(id);
}

// REGISTRAR PEDIDO
async function registrarPedido(pedido) {
    return await pedidoRepository.registrarPedido(pedido);
}

// ACTUALIZAR ESTADO
async function actualizarEstado(id, estado) {
    return await pedidoRepository.actualizarEstado(id, estado);
}

// ELIMINAR PEDIDO
async function eliminarPedido(id) {
    return await pedidoRepository.eliminarPedido(id);
}

// REGISTRAR PEDIDO DESDE EL CARRITO
async function registrarPedidoDesdeCarrito(datos) {
    return await pedidoRepository.registrarPedidoDesdeCarrito(datos);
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
