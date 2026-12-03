const mozoService = require('../services/mozoService');
async function listarPedidosListos(req, res, next) {
    try { res.json(await mozoService.obtenerPedidosListos()); }
    catch (error) { next(error); }
}
async function buscarPedidoPorId(req, res, next) {
    try {
        const pedido = await mozoService.buscarPedidoPorId(req.params.id);
        if (!pedido) return res.status(404).json({ mensaje: 'Pedido no encontrado' });
        const productos = await mozoService.obtenerProductosPedido(req.params.id);
        res.json({ ...pedido, productos });
    } catch (error) { next(error); }
}
async function entregarPedido(req, res, next) {
    try {
        const changed = await mozoService.entregarPedido(req.params.id);
        if (!changed) return res.status(409).json({ mensaje: 'Pedido no encontrado o no está listo para entregar' });
        const io = req.app.get('io');
        if (io) io.emit('pedidoEntregado', { pedido_id: Number(req.params.id), estado: 'entregado' });
        res.json({ mensaje: 'Pedido entregado correctamente', pedido_id: Number(req.params.id), estado: 'entregado' });
    } catch (error) { next(error); }
}
module.exports = { listarPedidosListos, buscarPedidoPorId, entregarPedido };
