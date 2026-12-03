
const pool = require('../config/database');

// LISTAR PEDIDOS LISTOS
async function obtenerPedidosListos() {
    const [pedidos] = await pool.query(`
        SELECT 
            p.id AS pedido_id,
            p.codigo,
            p.estado,
            p.fecha_creacion,
            m.id AS mesa_id,
            m.nombre AS mesa,
            pr.nombre AS producto,
            dp.cantidad,
            dp.notas
        FROM pedidos p
        INNER JOIN mesas m ON p.mesa_id = m.id
        INNER JOIN detalle_pedidos dp ON p.id = dp.pedido_id
        INNER JOIN productos pr ON dp.producto_id = pr.id
        WHERE p.estado = 'listo'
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
            p.total,
            m.id AS mesa_id,
            m.nombre AS mesa
        FROM pedidos p
        INNER JOIN mesas m ON p.mesa_id = m.id
        WHERE p.id = ?
    `, [id]);

    return pedidos[0];
}

// OBTENER PRODUCTOS DEL PEDIDO
async function obtenerProductosPedido(id) {
    const [productos] = await pool.query(`
        SELECT
            dp.id AS detalle_id,
            pr.nombre AS producto,
            dp.cantidad,
            dp.precio_unitario,
            dp.subtotal,
            dp.notas
        FROM detalle_pedidos dp
        INNER JOIN productos pr ON dp.producto_id = pr.id
        WHERE dp.pedido_id = ?
        ORDER BY dp.id ASC
    `, [id]);

    return productos;
}

// ENTREGAR PEDIDO
async function entregarPedido(id) {
    const conexion = await pool.getConnection();

    try {
        await conexion.beginTransaction();

        // BUSCAR Y BLOQUEAR PEDIDO
        const [pedidos] = await conexion.query(`
            SELECT id, mesa_id, estado
            FROM pedidos
            WHERE id = ?
            FOR UPDATE
        `, [id]);

        if (pedidos.length === 0 || pedidos[0].estado !== 'listo') {
            await conexion.rollback();
            return false;
        }

        const mesaId = pedidos[0].mesa_id;

        // MARCAR PEDIDO COMO ENTREGADO
        await conexion.query(`
            UPDATE pedidos
            SET estado = 'entregado'
            WHERE id = ?
        `, [id]);

        // VERIFICAR OTROS PEDIDOS ACTIVOS DE LA MESA
        const [activos] = await conexion.query(`
            SELECT id
            FROM pedidos
            WHERE mesa_id = ?
            AND estado IN (
                'pendiente',
                'confirmado',
                'en_preparacion',
                'listo'
            )
        `, [mesaId]);

        // LIBERAR MESA SI NO TIENE OTROS PEDIDOS ACTIVOS
        if (activos.length === 0) {
            // Cerrar la sesión activa si la instalación tiene habilitada la tabla sesiones_mesa.
            await conexion.query(`
                UPDATE sesiones_mesa SET estado = 'cerrada'
                WHERE mesa_id = ? AND estado = 'activa'
            `, [mesaId]);
            await conexion.query(`UPDATE mesas SET estado = 'disponible' WHERE id = ?`, [mesaId]);
        }

        await conexion.commit();

        return true;

    } catch (error) {
        await conexion.rollback();
        throw error;

    } finally {
        conexion.release();
    }
}

module.exports = {
    obtenerPedidosListos,
    buscarPedidoPorId,
    obtenerProductosPedido,
    entregarPedido
};
