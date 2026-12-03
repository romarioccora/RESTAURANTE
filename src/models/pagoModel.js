const pool = require('../config/database');

async function obtenerPagos() {
    const [rows] = await pool.query('SELECT * FROM pagos ORDER BY id DESC');
    return rows;
}
async function buscarPagoPorId(id) {
    const [rows] = await pool.query('SELECT * FROM pagos WHERE id = ?', [id]);
    return rows[0];
}
async function buscarPagosPorPedido(pedido_id) {
    const [rows] = await pool.query('SELECT * FROM pagos WHERE pedido_id = ? ORDER BY id DESC', [pedido_id]);
    return rows;
}
async function crearPago(datos) {
    const [rows] = await pool.query('SELECT id, total, estado FROM pedidos WHERE id = ?', [datos.pedido_id]);
    if (!rows.length) throw new Error('Pedido no encontrado');
    if (Number(rows[0].total).toFixed(2) !== Number(datos.monto).toFixed(2)) throw new Error('El monto del pago debe coincidir con el total del pedido');
    const [existentes] = await pool.query("SELECT id FROM pagos WHERE pedido_id = ? AND estado IN ('pendiente','validando','pagado') LIMIT 1", [datos.pedido_id]);
    if (existentes.length) throw new Error('El pedido ya tiene un pago registrado');
    const [result] = await pool.query(
        `INSERT INTO pagos (pedido_id, metodo, estado, monto, referencia, comprobante_url)
         VALUES (?, ?, 'pendiente', ?, ?, ?)`,
        [datos.pedido_id, datos.metodo, datos.monto, datos.referencia || null, datos.comprobante_url || null]
    );
    return result.insertId;
}
async function actualizarEstadoPago(id, estado, usuario_id = null) {
    if (!['pagado', 'rechazado'].includes(estado)) throw new Error('Estado de pago no válido');
    const conn = await pool.getConnection();
    try {
        await conn.beginTransaction();
        const [pagos] = await conn.query('SELECT * FROM pagos WHERE id = ? FOR UPDATE', [id]);
        if (!pagos.length) throw new Error('Pago no encontrado');
        const pago = pagos[0];
        if (pago.estado !== 'pendiente' && pago.estado !== 'validando') throw new Error('El pago ya fue procesado');
        if (estado === 'pagado') {
            const [pedidos] = await conn.query('SELECT id, total, estado FROM pedidos WHERE id = ? FOR UPDATE', [pago.pedido_id]);
            if (!pedidos.length) throw new Error('Pedido asociado no encontrado');
            if (Number(pedidos[0].total).toFixed(2) !== Number(pago.monto).toFixed(2)) throw new Error('El monto del pago no coincide con el total del pedido');
            if (pedidos[0].estado !== 'pendiente') throw new Error('El pedido no está pendiente de pago');
            await conn.query(
                `UPDATE pagos SET estado = 'pagado', fecha_pago = NOW(), usuario_validador = ? WHERE id = ?`,
                [usuario_id, id]
            );
            await conn.query("UPDATE pedidos SET estado = 'confirmado' WHERE id = ? AND estado = 'pendiente'", [pago.pedido_id]);
        } else {
            await conn.query("UPDATE pagos SET estado = 'rechazado', usuario_validador = ? WHERE id = ?", [usuario_id, id]);
        }
        await conn.commit();
        return 1;
    } catch (error) {
        await conn.rollback();
        throw error;
    } finally { conn.release(); }
}
module.exports = { obtenerPagos, buscarPagoPorId, buscarPagosPorPedido, crearPago, actualizarEstadoPago };
