
const sesionMesaService = require('../services/sesionMesaService');
const mesaService = require('../services/mesaService');

// ========================================
// CREAR O RECUPERAR SESION MEDIANTE QR
// ========================================
async function iniciarSesion(req, res, next) {

    try {

        const { token } = req.body || {};

        if (typeof token !== 'string' || !token.trim()) {
            return res.status(400).json({
                mensaje: 'El token del QR es obligatorio'
            });
        }

        // BUSCAR MESA MEDIANTE TOKEN
        const mesa = await mesaService.buscarMesaPorCodigoQR(
            token.trim()
        );

        if (!mesa) {
            return res.status(404).json({
                mensaje: 'El código QR no es válido'
            });
        }

        if (mesa.estado === 'inactiva') {
            return res.status(400).json({
                mensaje: 'La mesa está deshabilitada'
            });
        }

        // CREAR O RECUPERAR SESION
        const sesion = await sesionMesaService.obtenerOCrearSesion(
            Number(mesa.id)
        );

        if (!sesion) {
            return res.status(500).json({
                mensaje: 'No se pudo iniciar la sesión de la mesa'
            });
        }

        // RECUPERAR MESA ACTUALIZADA
        const mesaActualizada = await mesaService.buscarMesaPorId(
            mesa.id
        );

        return res.status(200).json({
            mensaje: 'Sesión de mesa iniciada correctamente',
            datos: {
                sesion,
                mesa: mesaActualizada
            }
        });

    } catch (error) {
        next(error);
    }
}

// ========================================
// BUSCAR SESION POR CODIGO
// ========================================
async function obtenerSesionPorCodigo(req, res, next) {

    try {

        const { codigo } = req.params;

        const sesion = await sesionMesaService.buscarSesionPorCodigo(
            codigo
        );

        if (!sesion) {
            return res.status(404).json({
                mensaje: 'Sesión no encontrada'
            });
        }

        res.status(200).json({
            mensaje: 'Sesión obtenida correctamente',
            datos: sesion
        });

    } catch (error) {
        next(error);
    }
}

// ========================================
// OBTENER SESION ACTIVA
// ========================================
async function obtenerSesionActiva(req, res, next) {

    try {

        const { mesa_id } = req.params;

        if (!/^\d+$/.test(mesa_id) || Number(mesa_id) < 1) {
            return res.status(400).json({
                mensaje: 'ID de mesa no válido'
            });
        }

        const sesion = await sesionMesaService.obtenerSesionActivaPorMesa(
            mesa_id
        );

        if (!sesion) {
            return res.status(404).json({
                mensaje: 'La mesa no tiene una sesión activa'
            });
        }

        res.status(200).json({
            mensaje: 'Sesión activa obtenida correctamente',
            datos: sesion
        });

    } catch (error) {
        next(error);
    }
}

module.exports = {
    iniciarSesion,
    obtenerSesionPorCodigo,
    obtenerSesionActiva
};
