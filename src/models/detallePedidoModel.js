
const pool = require('../config/database')

// LISTAR TODOS LOS DETALLES
async function obtenerDetalles() {
    const [detalles] = await pool.query(
        `SELECT dp.*, p.nombre AS producto
         FROM detalle_pedidos dp
         INNER JOIN productos p ON dp.producto_id = p.id
         ORDER BY dp.id`
    );
    return detalles;
}

// BUSCAR DETALLE POR ID
async function buscarDetallePorId(id) {
    const [detalles] = await pool.query(
        'SELECT * FROM detalle_pedidos WHERE id = ?',
        [id]
    );
    return detalles[0];
}

// LISTAR DETALLES POR PEDIDO
async function obtenerDetallesPorPedido(pedido_id) {
    const [detalles] = await pool.query(
        `SELECT dp.*, p.nombre AS producto
         FROM detalle_pedidos dp
         INNER JOIN productos p ON dp.producto_id = p.id
         WHERE dp.pedido_id = ?
         ORDER BY dp.id`,
        [pedido_id]
    );
    return detalles;
}

// ACTUALIZAR TOTALES DEL PEDIDO
async function actualizarTotalesPedido(pedido_id) {
    const [resultado] = await pool.query(
        `UPDATE pedidos
         SET subtotal = (
             SELECT COALESCE(SUM(subtotal), 0)
             FROM detalle_pedidos
             WHERE pedido_id = ?
         ),
         total = (
             SELECT COALESCE(SUM(subtotal), 0)
             FROM detalle_pedidos
             WHERE pedido_id = ?
         ) - descuento
         WHERE id = ?`,
        [pedido_id, pedido_id, pedido_id]
    );

    return resultado.affectedRows;
}

// REGISTRAR DETALLE
async function registrarDetalle(detalle) {
    const { pedido_id, producto_id, cantidad, notas } = detalle;

    // VALIDAR CANTIDAD
    if (!Number.isInteger(Number(cantidad)) || Number(cantidad) <= 0) {
        throw new Error('La cantidad debe ser un número entero mayor a cero');
    }

    // VALIDAR QUE EL PEDIDO EXISTA
    const [pedidos] = await pool.query(
        'SELECT id FROM pedidos WHERE id = ?',
        [pedido_id]
    );

    if (pedidos.length === 0) {
        throw new Error('Pedido no encontrado');
    }


    // BUSCAR PRECIO DEL PRODUCTO
    const [productos] = await pool.query(
        'SELECT precio FROM productos WHERE id = ? AND disponible = 1',
        [producto_id]
    );

    if (productos.length === 0) {
        throw new Error('Producto no encontrado o no disponible');
    }

    // CALCULAR SUBTOTAL
    const precio_unitario = Number(productos[0].precio);
    const subtotal = Number(cantidad) * precio_unitario;

    // REGISTRAR DETALLE
    const [resultado] = await pool.query(
        `INSERT INTO detalle_pedidos
         (pedido_id, producto_id, cantidad, precio_unitario, subtotal, notas)
         VALUES (?, ?, ?, ?, ?, ?)`,
        [pedido_id, producto_id, cantidad, precio_unitario, subtotal, notas || null]
    );

    // ACTUALIZAR TOTALES DEL PEDIDO
    await actualizarTotalesPedido(pedido_id);

    return resultado.insertId;
}

// ACTUALIZAR DETALLE
async function actualizarDetalle(id, detalle) {
    const { cantidad, precio_unitario, notas } = detalle;
    const subtotal = cantidad * precio_unitario;

    const [resultado] = await pool.query(
        `UPDATE detalle_pedidos
         SET cantidad = ?, precio_unitario = ?, subtotal = ?, notas = ?
         WHERE id = ?`,
        [cantidad, precio_unitario, subtotal, notas, id]
    );

    return resultado.affectedRows;
}

// ELIMINAR DETALLE
async function eliminarDetalle(id) {
    const [resultado] = await pool.query(
        'DELETE FROM detalle_pedidos WHERE id = ?',
        [id]
    );
    return resultado.affectedRows;
}

// EXPORTAR
module.exports = {
    obtenerDetalles,
    buscarDetallePorId,
    obtenerDetallesPorPedido,
    registrarDetalle,
    actualizarTotalesPedido,
    actualizarDetalle,
    eliminarDetalle
};
