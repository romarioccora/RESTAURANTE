const pool = require('../config/database');

async function crearCarrito(sesion_id) {
    const [resultado] = await pool.query(
        `INSERT INTO carritos (mesa_id, sesion_id)
         SELECT mesa_id, id FROM sesiones_mesa
         WHERE id = ? AND estado = 'activa'`,
        [sesion_id]
    );
    return resultado.affectedRows ? resultado.insertId : null;
}

async function buscarCarritoActivo(sesion_id) {
    const [rows] = await pool.query(
        `SELECT * FROM carritos WHERE sesion_id = ? AND estado = 'activo'
         ORDER BY id DESC LIMIT 1`, [sesion_id]
    );
    return rows[0];
}

async function buscarCarritoPorId(id) {
    const [rows] = await pool.query('SELECT * FROM carritos WHERE id = ?', [id]);
    return rows[0];
}

async function agregarProducto(carrito_id, producto_id, cantidad, precio) {
    const [result] = await pool.query(
        `INSERT INTO detalle_carrito (carrito_id, producto_id, cantidad, precio)
         VALUES (?, ?, ?, ?)
         ON DUPLICATE KEY UPDATE cantidad = cantidad + VALUES(cantidad), precio = VALUES(precio)`,
        [carrito_id, producto_id, cantidad, precio]
    );
    return result.affectedRows;
}

async function obtenerProductos(carrito_id) {
    const [rows] = await pool.query(
        `SELECT dc.id, dc.producto_id, p.nombre, p.descripcion, p.imagen_url,
                dc.cantidad, dc.precio, (dc.cantidad * dc.precio) AS subtotal
         FROM detalle_carrito dc
         INNER JOIN productos p ON p.id = dc.producto_id
         WHERE dc.carrito_id = ? ORDER BY dc.id`, [carrito_id]
    );
    return rows;
}

async function actualizarCantidad(carrito_id, producto_id, cantidad) {
    const [result] = await pool.query(
        `UPDATE detalle_carrito SET cantidad = ? WHERE carrito_id = ? AND producto_id = ?`,
        [cantidad, carrito_id, producto_id]
    );
    return result.affectedRows;
}

async function eliminarProducto(carrito_id, producto_id) {
    const [result] = await pool.query(
        'DELETE FROM detalle_carrito WHERE carrito_id = ? AND producto_id = ?',
        [carrito_id, producto_id]
    );
    return result.affectedRows;
}

async function vaciarCarrito(carrito_id) {
    const [result] = await pool.query('DELETE FROM detalle_carrito WHERE carrito_id = ?', [carrito_id]);
    return result.affectedRows;
}

async function actualizarEstado(id, estado) {
    const [result] = await pool.query('UPDATE carritos SET estado = ? WHERE id = ?', [estado, id]);
    return result.affectedRows;
}

module.exports = {
    crearCarrito, buscarCarritoActivo, buscarCarritoPorId, agregarProducto,
    obtenerProductos, actualizarCantidad, eliminarProducto, vaciarCarrito, actualizarEstado
};
