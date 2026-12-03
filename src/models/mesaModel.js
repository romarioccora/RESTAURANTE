
const pool = require('../config/database');

// ========================================
// LISTAR TODAS LAS MESAS
// ========================================
async function obtenerMesas() {
    const [mesas] = await pool.query(
        'SELECT * FROM mesas ORDER BY id'
    );

    return mesas;
}

// ========================================
// BUSCAR MESA POR ID
// ========================================
async function buscarMesaPorId(id) {
    const [mesas] = await pool.query(
        'SELECT * FROM mesas WHERE id = ?',
        [id]
    );

    return mesas[0] || null;
}

// ========================================
// BUSCAR MESA POR CODIGO
// ========================================
async function buscarMesaPorCodigo(codigo) {
    const [mesas] = await pool.query(
        'SELECT * FROM mesas WHERE codigo = ? LIMIT 1',
        [codigo]
    );

    return mesas[0] || null;
}

// ========================================
// REGISTRAR MESA
// ========================================
async function registrarMesa(mesa) {
    const {
        codigo,
        nombre,
        capacidad,
        estado,
        codigo_qr
    } = mesa;

    const [resultado] = await pool.query(
        `INSERT INTO mesas
        (codigo, nombre, capacidad, estado, codigo_qr)
        VALUES (?, ?, ?, ?, ?)`,
        [codigo, nombre, capacidad, estado, codigo_qr]
    );

    return resultado.insertId;
}

// ========================================
// ACTUALIZAR MESA
// ========================================
async function actualizarMesa(id, mesa) {
    const {
        codigo,
        nombre,
        capacidad,
        estado
    } = mesa;

    const [resultado] = await pool.query(
        `UPDATE mesas
         SET codigo = ?,
             nombre = ?,
             capacidad = ?,
             estado = ?
         WHERE id = ?`,
        [codigo, nombre, capacidad, estado, id]
    );

    return resultado.affectedRows;
}

// ========================================
// ACTUALIZAR CODIGO QR
// ========================================
async function actualizarCodigoQR(id, codigo_qr) {
    const [resultado] = await pool.query(
        'UPDATE mesas SET codigo_qr = ? WHERE id = ?',
        [codigo_qr, id]
    );

    return resultado.affectedRows;
}

// ========================================
// BUSCAR MESA POR QR O TOKEN
// ========================================
async function buscarMesaPorCodigoQR(codigo_qr) {

    const valor = String(codigo_qr ?? '').trim();

    if (!valor) {
        return null;
    }

    let token = valor;

    try {
        const url = new URL(valor);

        token = url.searchParams.get('token') || valor;

    } catch (error) {
        // El valor recibido es un token directo.
    }

    const [mesas] = await pool.query(
        `SELECT id, codigo, nombre, capacidad, estado, codigo_qr
         FROM mesas
         WHERE codigo_qr = ?
            OR codigo_qr LIKE ?
         LIMIT 1`,
        [
            valor,
            `%token=${token}%`
        ]
    );

    return mesas[0] || null;
}

// ========================================
// ACTUALIZAR ESTADO
// ========================================
async function actualizarEstado(id, estado) {
    const [resultado] = await pool.query(
        'UPDATE mesas SET estado = ? WHERE id = ?',
        [estado, id]
    );

    return resultado.affectedRows;
}

// ========================================
// ELIMINAR MESA
// ========================================
async function eliminarMesa(id) {
    const [resultado] = await pool.query(
        'DELETE FROM mesas WHERE id = ?',
        [id]
    );

    return resultado.affectedRows;
}

// ========================================
// EXPORTAR FUNCIONES
// ========================================
module.exports = {
    obtenerMesas,
    buscarMesaPorId,
    buscarMesaPorCodigo,
    registrarMesa,
    actualizarMesa,
    actualizarCodigoQR,
    buscarMesaPorCodigoQR,
    actualizarEstado,
    eliminarMesa
};
