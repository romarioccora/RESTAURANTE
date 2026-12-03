
const pool = require('../config/database');

// ========================================
// LISTAR TODOS LOS PRODUCTOS
// ========================================
async function obtenerProductos() {
    const [productos] = await pool.query(
        'SELECT * FROM productos ORDER BY id'
    );

    return productos;
}

// ========================================
// BUSCAR PRODUCTO POR ID
// ========================================
async function buscarProductoPorId(id) {
    const [productos] = await pool.query(
        'SELECT * FROM productos WHERE id = ?',
        [id]
    );

    return productos[0];
}

// ========================================
// LISTAR PRODUCTOS POR CATEGORIA
// ========================================
async function obtenerProductosPorCategoria(categoria_id) {
    const [productos] = await pool.query(
        'SELECT * FROM productos WHERE categoria_id = ? ORDER BY id',
        [categoria_id]
    );

    return productos;
}

// ========================================
// REGISTRAR PRODUCTO CON IMAGEN
// ========================================
async function registrarProducto(producto) {
    const {
        categoria_id,
        nombre,
        descripcion,
        precio,
        imagen_url,
        disponible
    } = producto;

    const [resultado] = await pool.query(
        `INSERT INTO productos
        (categoria_id, nombre, descripcion, precio, imagen_url, disponible)
        VALUES (?, ?, ?, ?, ?, ?)`,
        [
            categoria_id,
            nombre,
            descripcion,
            precio,
            imagen_url || null,
            disponible ?? 1
        ]
    );

    return resultado.insertId;
}

// ========================================
// BUSCAR PRODUCTOS POR NOMBRE
// ========================================
async function buscarProductosPorNombre(nombre) {
    const [productos] = await pool.query(
        'SELECT * FROM productos WHERE nombre LIKE ? ORDER BY id',
        [`%${nombre}%`]
    );

    return productos;
}

// ========================================
// ACTUALIZAR PRODUCTO CON IMAGEN
// ========================================
async function actualizarProducto(id, producto) {
    const {
        categoria_id,
        nombre,
        descripcion,
        precio,
        imagen_url,
        disponible
    } = producto;

    const [resultado] = await pool.query(
        `UPDATE productos SET
            categoria_id = ?,
            nombre = ?,
            descripcion = ?,
            precio = ?,
            imagen_url = ?,
            disponible = ?
        WHERE id = ?`,
        [
            categoria_id,
            nombre,
            descripcion,
            precio,
            imagen_url,
            disponible,
            id
        ]
    );

    return resultado.affectedRows;
}

// ========================================
// CAMBIAR DISPONIBILIDAD
// ========================================
async function cambiarDisponibilidad(id, disponible) {
    const [resultado] = await pool.query(
        'UPDATE productos SET disponible = ? WHERE id = ?',
        [disponible, id]
    );

    return resultado.affectedRows;
}

// ========================================
// ELIMINAR PRODUCTO
// ========================================
async function eliminarProducto(id) {
    const [resultado] = await pool.query(
        'DELETE FROM productos WHERE id = ?',
        [id]
    );

    return resultado.affectedRows;
}

// ========================================
// LISTAR PRODUCTOS PUBLICOS
// ========================================
async function obtenerProductosPublicos() {
    const [productos] = await pool.query(
        `SELECT p.*
         FROM productos p
         INNER JOIN categorias c ON p.categoria_id = c.id
         WHERE p.disponible = 1
         AND c.activo = 1
         ORDER BY c.orden, p.id`
    );

    return productos;
}

// ========================================
// LISTAR PRODUCTOS PUBLICOS POR CATEGORIA
// ========================================
async function obtenerProductosPublicosPorCategoria(categoria_id) {
    const [productos] = await pool.query(
        `SELECT p.*
         FROM productos p
         INNER JOIN categorias c ON p.categoria_id = c.id
         WHERE p.categoria_id = ?
         AND p.disponible = 1
         AND c.activo = 1
         ORDER BY p.id`,
        [categoria_id]
    );

    return productos;
}

// ========================================
// EXPORTAR FUNCIONES
// ========================================
module.exports = {
    obtenerProductos,
    buscarProductoPorId,
    obtenerProductosPorCategoria,
    registrarProducto,
    buscarProductosPorNombre,
    actualizarProducto,
    cambiarDisponibilidad,
    obtenerProductosPublicos,
    eliminarProducto,
    obtenerProductosPublicosPorCategoria
};
