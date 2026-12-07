
const QRCode = require('qrcode');
const crypto = require('crypto');

const mesaModel = require('../models/mesaModel');
const mesaService = require('./mesaService');
const menuService = require('./menuService');
const categoriaService = require('./categoriaService');

// ========================================
// OBTENER URL BASE PUBLICA
// ========================================

function obtenerUrlBasePublica() {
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
// GENERAR TOKEN SEGURO
// ========================================

function generarToken() {
    return crypto.randomBytes(32).toString('hex');
}

// ========================================
// OBTENER TOKEN DEL QR
// ========================================

function obtenerTokenQR(valor) {
    const texto = String(valor || '').trim();

    try {
        const url = new URL(texto);

        const token = url.searchParams.get('token');

        if (token) return token;

        const coincidencia = url.pathname.match(
            /\/menu\/mesa\/([^/]+)/
        );

        if (coincidencia) {
            return decodeURIComponent(coincidencia[1]);
        }

    } catch (error) {
        // El valor puede ser directamente el token.
    }

    return texto;
}

// ========================================
// CONSTRUIR DATOS DEL QR
// ========================================

async function construirQR(mesa) {
    const baseUrl = obtenerUrlBasePublica();

    const token = obtenerTokenQR(mesa.codigo_qr);

    if (!/^[a-fA-F0-9]{64}$/.test(token)) {
        throw new Error(
            `El código QR de la mesa ${mesa.nombre} no es válido`
        );
    }

    const url =
        `${baseUrl}/pages/menu.html?token=${encodeURIComponent(token)}`;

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

// ========================================
// GENERAR QR DE UNA MESA
// ========================================

async function generarQR(id) {
    let mesa = await mesaModel.buscarMesaPorId(id);

    if (!mesa) {
        throw new Error('Mesa no encontrada');
    }

    const tokenActual = obtenerTokenQR(mesa.codigo_qr);

    if (!/^[a-fA-F0-9]{64}$/.test(tokenActual)) {
        const token = generarToken();

        await mesaModel.actualizarCodigoQR(mesa.id, token);

        mesa = {
            ...mesa,
            codigo_qr: token
        };
    } else {
        mesa = {
            ...mesa,
            codigo_qr: tokenActual
        };
    }

    return construirQR(mesa);
}

// ========================================
// GENERAR QR DE TODAS LAS MESAS
// ========================================

async function generarQRTodasLasMesas() {
    const mesas = await mesaModel.obtenerMesas();
    const resultados = [];

    for (let mesa of mesas) {
        const tokenActual = obtenerTokenQR(mesa.codigo_qr);

        if (!/^[a-fA-F0-9]{64}$/.test(tokenActual)) {
            const token = generarToken();

            await mesaModel.actualizarCodigoQR(mesa.id, token);

            mesa = {
                ...mesa,
                codigo_qr: token
            };
        } else {
            mesa = {
                ...mesa,
                codigo_qr: tokenActual
            };
        }

        resultados.push(await construirQR(mesa));
    }

    return resultados;
}

// ========================================
// OBTENER QR PUBLICOS
// ========================================

async function obtenerQRTodasLasMesasPublicos() {
    const mesas = await mesaModel.obtenerMesas();

    const disponibles = mesas.filter(
        mesa => mesa.estado === 'disponible'
    );

    const resultados = [];

    for (let mesa of disponibles) {
        const token = obtenerTokenQR(mesa.codigo_qr);

        if (!/^[a-fA-F0-9]{64}$/.test(token)) {
            continue;
        }

        resultados.push(await construirQR({
            ...mesa,
            codigo_qr: token
        }));
    }

    return resultados;
}

// ========================================
// OBTENER MENU MEDIANTE QR
// ========================================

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
