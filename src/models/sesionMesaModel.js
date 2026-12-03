
const pool = require('../config/database');

// ========================================
// OBTENER O CREAR SESION ACTIVA
// ========================================
async function obtenerOCrearSesion(mesaId, codigo) {

    const conexion = await pool.getConnection();

    try {

        await conexion.beginTransaction();

        // BLOQUEAR MESA PARA EVITAR SESIONES DUPLICADAS
        const [mesas] = await conexion.query(
            `SELECT id, estado
             FROM mesas
             WHERE id = ?
             FOR UPDATE`,
            [mesaId]
        );

        if (mesas.length === 0) {
            await conexion.rollback();
            return null;
        }

        if (mesas[0].estado === 'inactiva') {
            await conexion.rollback();
            return null;
        }

        // BUSCAR SESION ACTIVA
        const [sesiones] = await conexion.query(
            `SELECT *
             FROM sesiones_mesa
             WHERE mesa_id = ?
             AND estado = 'activa'
             LIMIT 1`,
            [mesaId]
        );

        let sesion;

        // RECUPERAR SESION EXISTENTE
        if (sesiones.length > 0) {

            sesion = sesiones[0];

        } else {

            // CREAR NUEVA SESION
            const [resultado] = await conexion.query(
                `INSERT INTO sesiones_mesa
                (mesa_id, codigo, estado)
                VALUES (?, ?, 'activa')`,
                [mesaId, codigo]
            );

            sesion = {
                id: resultado.insertId,
                mesa_id: mesaId,
                codigo,
                estado: 'activa'
            };
        }

        // ACTUALIZAR ESTADO DE MESA
        await conexion.query(
            `UPDATE mesas
             SET estado = 'ocupada'
             WHERE id = ?`,
            [mesaId]
        );

        await conexion.commit();

        return sesion;

    } catch (error) {

        await conexion.rollback();

        throw error;

    } finally {

        conexion.release();
    }
}

// ========================================
// BUSCAR SESION POR ID
// ========================================
async function buscarSesionPorId(id) {

    const [sesiones] = await pool.query(
        `SELECT *
         FROM sesiones_mesa
         WHERE id = ?
         LIMIT 1`,
        [id]
    );

    return sesiones[0] || null;
}

// ========================================
// BUSCAR SESION POR CODIGO
// ========================================
async function buscarSesionPorCodigo(codigo) {

    const [sesiones] = await pool.query(
        `SELECT *
         FROM sesiones_mesa
         WHERE codigo = ?
         LIMIT 1`,
        [codigo]
    );

    return sesiones[0] || null;
}

// ========================================
// OBTENER SESION ACTIVA DE UNA MESA
// ========================================
async function obtenerSesionActivaPorMesa(mesaId) {

    const [sesiones] = await pool.query(
        `SELECT *
         FROM sesiones_mesa
         WHERE mesa_id = ?
         AND estado = 'activa'
         LIMIT 1`,
        [mesaId]
    );

    return sesiones[0] || null;
}

// ========================================
// EXPORTAR
// ========================================
module.exports = {
    obtenerOCrearSesion,
    buscarSesionPorId,
    buscarSesionPorCodigo,
    obtenerSesionActivaPorMesa
};
