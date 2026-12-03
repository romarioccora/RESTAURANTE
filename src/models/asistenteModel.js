
const pool = require('../config/database');

// OBTENER TODOS LOS PRODUCTOS DE CATEGORIAS ACTIVAS
async function obtenerProductos() {

    const [productos] = await pool.query(`
        SELECT
            p.id,
            p.categoria_id,
            p.nombre,
            p.descripcion,
            p.precio,
            p.imagen_url AS imagen,
            p.disponible,
            c.nombre AS categoria
        FROM productos p
        INNER JOIN categorias c ON p.categoria_id = c.id
        WHERE c.activo = 1
        ORDER BY c.orden ASC, p.nombre ASC
    `);

    return productos;
}

// OBTENER CATEGORIAS ACTIVAS
async function obtenerCategorias() {

    const [categorias] = await pool.query(`
        SELECT
            id,
            nombre,
            descripcion
        FROM categorias
        WHERE activo = 1
        ORDER BY orden ASC
    `);

    return categorias;
}

// BUSCAR PRODUCTOS POR NOMBRE
async function buscarProductosPorNombre(nombre) {

    if (!nombre || typeof nombre !== 'string') {
        return [];
    }

    const [productos] = await pool.query(`
        SELECT
            p.id,
            p.categoria_id,
            p.nombre,
            p.descripcion,
            p.precio,
            p.imagen_url AS imagen,
            p.disponible,
            c.nombre AS categoria
        FROM productos p
        INNER JOIN categorias c ON p.categoria_id = c.id
        WHERE p.nombre LIKE ?
        AND c.activo = 1
        ORDER BY p.nombre ASC
    `, [`%${nombre.trim()}%`]);

    return productos;
}

// BUSCAR PRODUCTOS POR CATEGORIA
async function buscarProductosPorCategoria(categoriaId) {

    const id = Number(categoriaId);

    if (!Number.isInteger(id) || id <= 0) {
        return [];
    }

    const [productos] = await pool.query(`
        SELECT
            p.id,
            p.categoria_id,
            p.nombre,
            p.descripcion,
            p.precio,
            p.imagen_url AS imagen,
            p.disponible,
            c.nombre AS categoria
        FROM productos p
        INNER JOIN categorias c ON p.categoria_id = c.id
        WHERE p.categoria_id = ?
        AND c.activo = 1
        ORDER BY p.nombre ASC
    `, [id]);

    return productos;
}

module.exports = {
    obtenerProductos,
    obtenerCategorias,
    buscarProductosPorNombre,
    buscarProductosPorCategoria
};
