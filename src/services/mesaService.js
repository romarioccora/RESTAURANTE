
const crypto = require('crypto');
const mesaModel = require('../models/mesaModel');

// LISTAR MESAS
async function obtenerMesas() {
    return await mesaModel.obtenerMesas();
}

// BUSCAR MESA POR ID
async function buscarMesaPorId(id) {
    return await mesaModel.buscarMesaPorId(id);
}

// REGISTRAR MESA CON QR AUTOMATICO
async function registrarMesa(mesa) {

    const token = crypto.randomBytes(32).toString('hex');

    const urlBase = process.env.URL_RESTAURANTE;

    if (!urlBase) {
        throw new Error('Falta configurar URL_RESTAURANTE');
    }

    const codigo_qr = `${urlBase}/menu.html?token=${token}`;

    return await mesaModel.registrarMesa({
        ...mesa,
        codigo_qr
    });
}

// ACTUALIZAR MESA SIN CAMBIAR SU QR
async function actualizarMesa(id, mesa) {
    return await mesaModel.actualizarMesa(id, mesa);
}

// ACTUALIZAR ESTADO
async function actualizarEstado(id, estado) {
    return await mesaModel.actualizarEstado(id, estado);
}

// ELIMINAR MESA
async function eliminarMesa(id) {
    return await mesaModel.eliminarMesa(id);
}

// BUSCAR MESA POR QR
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
