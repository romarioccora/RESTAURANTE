
const QRCode = require('qrcode');
const crypto = require('crypto');

const mesaModel = require('../models/mesaModel');
const mesaService = require('./mesaService');
const menuService = require('./menuService');
const categoriaService = require('./categoriaService');

// OBTENER URL BASE
function obtenerUrlBasePublica() {
    const dominio = process.env.RAILWAY_PUBLIC_DOMAIN;

    if (dominio) {
        return `https://${dominio}`.replace(/\/$/, '');
    }

    const configurada = process.env.CLIENT_URL;

    if (configurada) {
        return configurada.replace(/\/$/, '');
    }

    return `http://localhost:${process.env.PORT || 3000}`;
}

// GENERAR TOKEN SEGURO
function generarToken() {
    return crypto.randomBytes(32).toString('hex');
}

// CONSTRUIR DATOS DEL QR
async function construirQR(mesa) {
    const baseUrl = obtenerUrlBasePublica();

    const url = `${baseUrl}/menu/mesa/${encodeURIComponent(mesa.codigo_qr)}`;

    const imagen = await QRCode.toDataURL(url);

    return {
        mesa_id: mesa.id,
        mesa: mesa.nombre,
        codigo: mesa.codigo,
        estado: mesa.estado,
        url,
        imagen
    };
}

// GENERAR QR DE UNA MESA (ADMINISTRADOR)
async function generarQR(id) {
    let mesa = await mesaModel.buscarMesaPorId(id);

    if (!mesa) {
        throw new Error('Mesa no encontrada');
    }

    if (!mesa.codigo_qr || mesa.codigo_qr.startsWith('QR-')) {
        const token = generarToken();

        await mesaModel.actualizarCodigoQR(mesa.id, token);

        mesa = {
            ...mesa,
            codigo_qr: token
        };
    }

    return construirQR(mesa);
}

// GENERAR QR DE TODAS LAS MESAS (ADMINISTRADOR)
async function generarQRTodasLasMesas() {
    const mesas = await mesaModel.obtenerMesas();
    const resultados = [];

    for (let mesa of mesas) {
        if (!mesa.codigo_qr || mesa.codigo_qr.startsWith('QR-')) {
            const token = generarToken();

            await mesaModel.actualizarCodigoQR(mesa.id, token);

            mesa = {
                ...mesa,
                codigo_qr: token
            };
        }

        resultados.push(await construirQR(mesa));
    }

    return resultados;
}

// OBTENER QR EXISTENTES DE MESAS DISPONIBLES (CLIENTE)
async function obtenerQRTodasLasMesasPublicos() {
    const mesas = await mesaModel.obtenerMesas();

    const disponibles = mesas.filter(
        mesa => mesa.estado === 'disponible'
    );

    const resultados = [];

    for (const mesa of disponibles) {
        if (!mesa.codigo_qr || mesa.codigo_qr.startsWith('QR-')) {
            continue;
        }

        resultados.push(await construirQR(mesa));
    }

    return resultados;
}

// OBTENER MENU MEDIANTE QR
async function obtenerMenuPorQR(token) {
    const mesa = await mesaService.buscarMesaPorCodigoQR(token);

    if (!mesa) {
        throw new Error('Código QR no válido');
    }

    if (mesa.estado === 'inactiva') {
        throw new Error('Esta mesa no está habilitada para pedidos');
    }

    const categorias = await categoriaService.obtenerCategoriasActivas();
    const productos = await menuService.obtenerProductosPublicos();

    return {
        mesa,
        categorias,
        productos
    };
}

module.exports = {
    generarQR,
    generarQRTodasLasMesas,
    obtenerQRTodasLasMesasPublicos,
    obtenerMenuPorQR
};
