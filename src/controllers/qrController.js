
const qrService = require('../services/qrService');

// GENERAR QR DE UNA MESA
async function generarQR(req, res, next) {
    try {
        const { id } = req.params;

        const resultado = await qrService.generarQR(id);

        return res.status(200).json({
            mensaje: 'Código QR generado correctamente',
            datos: resultado
        });
    } catch (error) {
        next(error);
    }
}

// GENERAR QR DE TODAS LAS MESAS
async function generarQRTodasLasMesas(req, res, next) {
    try {
        const resultado = await qrService.generarQRTodasLasMesas();

        return res.status(200).json({
            mensaje: 'Códigos QR generados correctamente',
            total: resultado.length,
            datos: resultado
        });
    } catch (error) {
        next(error);
    }
}

// LISTAR QR DE MESAS DISPONIBLES (PUBLICO)
async function listarQRPublicos(req, res, next) {
    try {
        const resultado =
            await qrService.obtenerQRTodasLasMesasPublicos();

        return res.status(200).json({
            mensaje: 'Mesas disponibles obtenidas correctamente',
            total: resultado.length,
            datos: resultado
        });
    } catch (error) {
        next(error);
    }
}

// OBTENER MENU MEDIANTE TOKEN QR
async function obtenerMenuPorQR(req, res, next) {
    try {
        const { token } = req.params;

        if (
            typeof token !== 'string' ||
            !/^[a-fA-F0-9]{64}$/.test(token)
        ) {
            return res.status(400).json({
                mensaje: 'El token QR no es válido'
            });
        }

        const resultado = await qrService.obtenerMenuPorQR(token);

        return res.status(200).json({
            mensaje: 'Menú de la mesa obtenido correctamente',
            datos: resultado
        });
    } catch (error) {
        next(error);
    }
}

module.exports = {
    generarQR,
    generarQRTodasLasMesas,
    listarQRPublicos,
    obtenerMenuPorQR
};
