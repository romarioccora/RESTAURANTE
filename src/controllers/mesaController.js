
const mesaService = require('../services/mesaService');
const sesionMesaService = require('../services/sesionMesaService');
const carritoService = require('../services/carritoService');

// ESTADOS PERMITIDOS
const estadosPermitidos = [
    'disponible',
    'ocupada',
    'inactiva'
];

// VALIDAR ID
function validarId(id) {
    return /^\d+$/.test(id) && Number(id) > 0;
}

// LISTAR MESAS
async function listarMesas(req, res, next) {
    try {
        const mesas = await mesaService.obtenerMesas();

        res.status(200).json({
            mensaje: 'Mesas obtenidas correctamente',
            total: mesas.length,
            datos: mesas
        });
    } catch (error) {
        next(error);
    }
}

// BUSCAR MESA POR ID
async function obtenerMesa(req, res, next) {
    try {
        const { id } = req.params;

        if (!validarId(id)) {
            return res.status(400).json({
                mensaje: 'ID de mesa no válido'
            });
        }

        const mesa = await mesaService.buscarMesaPorId(id);

        if (!mesa) {
            return res.status(404).json({
                mensaje: 'Mesa no encontrada'
            });
        }

        res.status(200).json({
            mensaje: 'Mesa obtenida correctamente',
            datos: mesa
        });
    } catch (error) {
        next(error);
    }
}

// REGISTRAR MESA CON QR AUTOMATICO
async function crearMesa(req, res, next) {
    try {
        const {
            codigo,
            nombre,
            capacidad = 2,
            estado = 'disponible'
        } = req.body || {};

        if (
            typeof codigo !== 'string' ||
            !codigo.trim() ||
            typeof nombre !== 'string' ||
            !nombre.trim()
        ) {
            return res.status(400).json({
                mensaje: 'El código y el nombre son obligatorios'
            });
        }

        if (codigo.trim().length > 40 || nombre.trim().length > 60) {
            return res.status(400).json({
                mensaje: 'El código o nombre supera la longitud permitida'
            });
        }

        if (
            !Number.isInteger(Number(capacidad)) ||
            Number(capacidad) < 1 ||
            Number(capacidad) > 65535
        ) {
            return res.status(400).json({
                mensaje: 'La capacidad debe ser un número entero positivo'
            });
        }

        if (!estadosPermitidos.includes(estado)) {
            return res.status(400).json({
                mensaje: 'Estado de mesa no válido'
            });
        }

        const id = await mesaService.registrarMesa({
            codigo: codigo.trim(),
            nombre: nombre.trim(),
            capacidad: Number(capacidad),
            estado
        });

        const mesa = await mesaService.buscarMesaPorId(id);

        res.status(201).json({
            mensaje: 'Mesa registrada correctamente',
            datos: mesa
        });
    } catch (error) {
        next(error);
    }
}

// ACTUALIZAR MESA SIN MODIFICAR SU QR
async function modificarMesa(req, res, next) {
    try {
        const { id } = req.params;

        const {
            codigo,
            nombre,
            capacidad,
            estado
        } = req.body || {};

        if (!validarId(id)) {
            return res.status(400).json({
                mensaje: 'ID de mesa no válido'
            });
        }

        if (
            typeof codigo !== 'string' ||
            !codigo.trim() ||
            typeof nombre !== 'string' ||
            !nombre.trim()
        ) {
            return res.status(400).json({
                mensaje: 'El código y el nombre son obligatorios'
            });
        }

        if (codigo.trim().length > 40 || nombre.trim().length > 60) {
            return res.status(400).json({
                mensaje: 'El código o nombre supera la longitud permitida'
            });
        }

        if (
            !Number.isInteger(Number(capacidad)) ||
            Number(capacidad) < 1 ||
            Number(capacidad) > 65535
        ) {
            return res.status(400).json({
                mensaje: 'La capacidad debe ser un número entero positivo'
            });
        }

        if (!estadosPermitidos.includes(estado)) {
            return res.status(400).json({
                mensaje: 'Estado de mesa no válido'
            });
        }

        const resultado = await mesaService.actualizarMesa(id, {
            codigo: codigo.trim(),
            nombre: nombre.trim(),
            capacidad: Number(capacidad),
            estado
        });

        if (!resultado) {
            return res.status(404).json({
                mensaje: 'Mesa no encontrada'
            });
        }

        const mesa = await mesaService.buscarMesaPorId(id);

        res.status(200).json({
            mensaje: 'Mesa actualizada correctamente',
            datos: mesa
        });
    } catch (error) {
        next(error);
    }
}

// ELIMINAR MESA
async function eliminarMesa(req, res, next) {
    try {
        const { id } = req.params;

        if (!validarId(id)) {
            return res.status(400).json({
                mensaje: 'ID de mesa no válido'
            });
        }

        const resultado = await mesaService.eliminarMesa(id);

        if (!resultado) {
            return res.status(404).json({
                mensaje: 'Mesa no encontrada'
            });
        }

        res.status(200).json({
            mensaje: 'Mesa eliminada correctamente'
        });
    } catch (error) {
        next(error);
    }
}

// BUSCAR MESA POR QR E INICIAR SESION PUBLICA
async function buscarMesaPorCodigoQR(req, res, next) {
    try {
        const { url } = req.query;

        // VALIDAR URL
        if (
            typeof url !== 'string' ||
            !url.trim()
        ) {
            return res.status(400).json({
                mensaje: 'La URL del QR es obligatoria'
            });
        }

        // BUSCAR MESA
        const mesa = await mesaService.buscarMesaPorCodigoQR(
            url.trim()
        );

        if (!mesa) {
            return res.status(404).json({
                mensaje: 'Código QR no válido'
            });
        }

        // VALIDAR ESTADO DE LA MESA
        if (
            mesa.estado !== 'disponible' &&
            mesa.estado !== 'ocupada'
        ) {
            return res.status(400).json({
                mensaje: 'La mesa se encuentra inactiva'
            });
        }

        // CREAR O RECUPERAR SESION
        const sesion = await sesionMesaService.obtenerOCrearSesion(
            mesa.id
        );

        if (!sesion) {
            return res.status(500).json({
                mensaje: 'No se pudo iniciar la sesión de la mesa'
            });
        }

        // CREAR O RECUPERAR CARRITO
        const carrito = await carritoService.obtenerOCrearCarrito(
            sesion.id
        );

        if (!carrito) {
            return res.status(500).json({
                mensaje: 'No se pudo recuperar el carrito'
            });
        }

        // RESPUESTA AL CLIENTE
        return res.status(200).json({
            mensaje: 'Mesa identificada correctamente',
            datos: {
                mesa,
                sesion,
                carrito
            }
        });

    } catch (error) {
        next(error);
    }
}

// CAMBIAR ESTADO DE MESA
async function cambiarEstadoMesa(req, res, next) {
    try {
        const { id } = req.params;
        const { estado } = req.body || {};

        if (!validarId(id)) {
            return res.status(400).json({
                mensaje: 'ID de mesa no válido'
            });
        }

        if (!estadosPermitidos.includes(estado)) {
            return res.status(400).json({
                mensaje: 'Estado de mesa no válido',
                estadosPermitidos
            });
        }

        const resultado = await mesaService.actualizarEstado(
            id,
            estado
        );

        if (!resultado) {
            return res.status(404).json({
                mensaje: 'Mesa no encontrada'
            });
        }

        res.status(200).json({
            mensaje: 'Estado de mesa actualizado correctamente',
            estado
        });
    } catch (error) {
        next(error);
    }
}

// EXPORTAR CONTROLADORES
module.exports = {
    listarMesas,
    obtenerMesa,
    crearMesa,
    modificarMesa,
    eliminarMesa,
    buscarMesaPorCodigoQR,
    cambiarEstadoMesa
};
