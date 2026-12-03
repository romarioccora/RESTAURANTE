
const pool = require('../config/database');

// LISTAR PEDIDOS PARA COCINA
async function obtenerPedidosCocina() {
    const [pedidos] = await pool.query(`
        SELECT 
            p.id AS pedido_id,
            p.codigo,
            p.estado,
            p.fecha_creacion,
            m.nombre AS mesa,
            dp.id AS detalle_id,
            pr.nombre AS producto,
            dp.cantidad,
            dp.notas AS nota_producto
        FROM pedidos p
        INNER JOIN mesas m ON p.mesa_id = m.id
        INNER JOIN detalle_pedidos dp ON p.id = dp.pedido_id
        INNER JOIN productos pr ON dp.producto_id = pr.id
        WHERE p.estado IN ('confirmado', 'en_preparacion', 'listo')
          AND EXISTS (SELECT 1 FROM pagos pg WHERE pg.pedido_id = p.id AND pg.estado = 'pagado')
        ORDER BY p.fecha_creacion ASC, dp.id ASC
    `);

    return pedidos;
}

// BUSCAR PEDIDO POR ID
async function buscarPedidoPorId(id) {
    const [pedidos] = await pool.query(`
        SELECT
            p.id AS pedido_id,
            p.codigo,
            p.estado,
            p.fecha_creacion,
            p.notas,
            m.nombre AS mesa
        FROM pedidos p
        INNER JOIN mesas m ON p.mesa_id = m.id
        WHERE p.id = ?
    `, [id]);

    return pedidos[0];
}

// OBTENER PRODUCTOS DE UN PEDIDO
async function obtenerProductosPedido(id) {
    const [productos] = await pool.query(`
        SELECT
            dp.id AS detalle_id,
            pr.nombre AS producto,
            dp.cantidad,
            dp.precio_unitario,
            dp.subtotal,
            dp.notas AS nota_producto
        FROM detalle_pedidos dp
        INNER JOIN productos pr ON dp.producto_id = pr.id
        WHERE dp.pedido_id = ?
        ORDER BY dp.id ASC
    `, [id]);

    return productos;
}

// ACTUALIZAR ESTADO DEL PEDIDO
async function actualizarEstadoPedido(id, estado) {
    if (estado === 'en_preparacion') {
        const [result] = await pool.query(`
            UPDATE pedidos p SET p.estado = 'en_preparacion'
            WHERE p.id = ? AND p.estado = 'confirmado'
            AND EXISTS (SELECT 1 FROM pagos pg WHERE pg.pedido_id = p.id AND pg.estado = 'pagado')
        `, [id]);
        return result.affectedRows;
    }
    if (estado === 'listo') {
        const [result] = await pool.query(
            `UPDATE pedidos SET estado = 'listo' WHERE id = ? AND estado = 'en_preparacion'`, [id]
        );
        return result.affectedRows;
    }
    throw new Error('Estado de cocina no válido');
}

module.exports = {
    obtenerPedidosCocina,
    buscarPedidoPorId,
    obtenerProductosPedido,
    actualizarEstadoPedido
};
