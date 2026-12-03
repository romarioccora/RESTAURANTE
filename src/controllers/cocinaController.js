const cocinaService = require('../services/cocinaService');

async function listarPedidosCocina(req, res, next) {
    try { res.json(await cocinaService.obtenerPedidosCocina()); }
    catch (error) { next(error); }
}
async function buscarPedidoPorId(req, res, next) {
    try {
        const pedido = await cocinaService.buscarPedidoPorId(req.params.id);
        if (!pedido) return res.status(404).json({ mensaje: 'Pedido no encontrado' });
        const productos = await cocinaService.obtenerProductosPedido(req.params.id);
        res.json({ ...pedido, productos });
    } catch (error) { next(error); }
}
async function actualizarEstadoPedido(req, res, next) {
    try {
        const { estado } = req.body;
        if (!['en_preparacion', 'listo'].includes(estado)) return res.status(400).json({ mensaje: 'Estado no válido' });
        const changed = await cocinaService.actualizarEstadoPedido(req.params.id, estado);
        if (!changed) return res.status(409).json({ mensaje: 'No se puede cambiar el estado: verifica que el pedido esté pagado y siga el orden de cocina' });
        const io = req.app.get('io');
        if (io) io.emit('estadoPedidoActualizado', { id: Number(req.params.id), estado });
        res.json({ mensaje: 'Estado del pedido actualizado correctamente', pedido_id: Number(req.params.id), estado });
    } catch (error) { next(error); }
}
module.exports = { listarPedidosCocina, buscarPedidoPorId, actualizarEstadoPedido };
