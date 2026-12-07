
const crypto = require('crypto');
const mesaModel = require('../models/mesaModel');

// ========================================
// OBTENER URL PUBLICA
// ========================================

function obtenerUrlBase() {
    const configurada =
        process.env.URL_RESTAURANTE ||
        process.env.RAILWAY_PUBLIC_DOMAIN ||
        process.env.CLIENT_URL;

    if (configurada) {
        const url = configurada.startsWith('http')
            ? configurada
            : `https://${configurada}`;

        return url.replace(/\/+$/, '');
    }

    return `http://localhost:${process.env.PORT || 3000}`;
}

// ========================================
// LISTAR MESAS
// ========================================

async function obtenerMesas() {
    return await mesaModel.obtenerMesas();
}

// ========================================
// BUSCAR MESA POR ID
// ========================================

async function buscarMesaPorId(id) {
    return await mesaModel.buscarMesaPorId(id);
}

// ========================================
// REGISTRAR MESA CON QR AUTOMATICO
// ========================================

async function registrarMesa(mesa) {
    const token = crypto.randomBytes(32).toString('hex');

    const urlBase = obtenerUrlBase();

    const codigo_qr =
        `${urlBase}/pages/menu.html?token=${token}`;

    return await mesaModel.registrarMesa({
        ...mesa,
        codigo_qr
    });
}

// ========================================
// ACTUALIZAR MESA SIN CAMBIAR SU QR
// ========================================

async function actualizarMesa(id, mesa) {
    return await mesaModel.actualizarMesa(id, mesa);
}

// ========================================
// ACTUALIZAR ESTADO
// ========================================

async function actualizarEstado(id, estado) {
    return await mesaModel.actualizarEstado(id, estado);
}

// ========================================
// ELIMINAR MESA
// ========================================

async function eliminarMesa(id) {
    return await mesaModel.eliminarMesa(id);
}

// ========================================
// BUSCAR MESA POR QR
// ========================================

async function buscarMesaPorCodigoQR(url) {
    return await mesaModel.buscarMesaPorCodigoQR(url);
}

module.exports = {
    obtenerMesas,
    buscarMesaPorId,
    registrarMesa,
    actualizarMesa,
    actualizarEstado,
    eliminarMesa,
    buscarMesaPorCodigoQR
};
