const pagoModel = require('../models/pagoModel');
async function obtenerPagos() { return pagoModel.obtenerPagos(); }
async function buscarPagoPorId(id) { return pagoModel.buscarPagoPorId(id); }
async function buscarPagosPorPedido(pedido_id) { return pagoModel.buscarPagosPorPedido(pedido_id); }
async function crearPago(datos) { return pagoModel.crearPago(datos); }
async function actualizarEstadoPago(id, estado, usuario_id) {
    if (!['pagado', 'rechazado'].includes(estado)) throw new Error('Estado de pago no válido');
    return pagoModel.actualizarEstadoPago(id, estado, usuario_id);
}
module.exports = { obtenerPagos, buscarPagoPorId, buscarPagosPorPedido, crearPago, actualizarEstadoPago };
