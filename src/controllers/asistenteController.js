
const asistenteService = require('../services/asistenteService');

// CONSULTAR ASISTENTE
async function consultarAsistente(req, res, next) {

    try {

        const {
            mensaje,
            historial = []
        } = req.body || {};

        const resultado = await asistenteService.consultarAsistente(
            mensaje,
            historial
        );

        return res.status(200).json({
            mensaje: 'Respuesta del asistente obtenida correctamente',
            datos: resultado
        });

    } catch (error) {
        next(error);
    }
}

module.exports = {
    consultarAsistente
};
