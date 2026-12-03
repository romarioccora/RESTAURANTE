
const crypto = require('crypto');
const sesionMesaModel = require('../models/sesionMesaModel');

// ========================================
// CREAR O RECUPERAR SESION
// ========================================
async function obtenerOCrearSesion(mesaId) {

    const codigo = crypto.randomUUID();

    return await sesionMesaModel.obtenerOCrearSesion(
        Number(mesaId),
        codigo
    );
}

// ========================================
// BUSCAR SESION POR ID
// ========================================
async function buscarSesionPorId(id) {
    return await sesionMesaModel.buscarSesionPorId(id);
}

// ========================================
// BUSCAR SESION POR CODIGO
// ========================================
async function buscarSesionPorCodigo(codigo) {
    return await sesionMesaModel.buscarSesionPorCodigo(codigo);
}

// ========================================
// OBTENER SESION ACTIVA
// ========================================
async function obtenerSesionActivaPorMesa(mesaId) {
    return await sesionMesaModel.obtenerSesionActivaPorMesa(mesaId);
}

module.exports = {
    obtenerOCrearSesion,
    buscarSesionPorId,
    buscarSesionPorCodigo,
    obtenerSesionActivaPorMesa
};
