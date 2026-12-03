
const detallePedidoModel = require('../models/detallePedidoModel')

// LISTAR TODOS LOS DETALLES
async function obtenerDetalles(req, res, next) {
    try {
        const detalles = await detallePedidoModel.obtenerDetalles();
        if (detalles.length === 0) {
            return res.json({ mensaje: 'No hay detalles de pedidos registrados' });
        }
        res.json(detalles);
    } catch (error) {
        next(error);
    }
}

// BUSCAR DETALLE POR ID
async function buscarDetallePorId(req, res, next) {
    try {
        const detalle = await detallePedidoModel.buscarDetallePorId(req.params.id);

        if (!detalle) {
            return res.status(404).json({mensaje: 'Detalle no encontrado'});
        }
        res.json(detalle);
    } catch (error) {
        next(error);
    }
}

// LISTAR DETALLES DE UN PEDIDO
async function obtenerDetallesPorPedido(req, res, next) {
    try {
        const detalles = await detallePedidoModel.obtenerDetallesPorPedido(req.params.pedidoId);
        res.json(detalles);
    } catch (error) {
        next(error);
    }
}

// REGISTRAR DETALLE
async function crearDetalle(req, res, next) {
    try {
        const id = await detallePedidoModel.registrarDetalle(req.body);

        res.status(201).json({
            mensaje: 'Detalle registrado correctamente',
            id
        });

        } catch (error) {
        if (
            error.message.includes('cantidad') ||
            error.message.includes('Producto no encontrado') ||
            error.message.includes('Pedido no encontrado')
        ) {
            return res.status(400).json({
                mensaje: error.message
            });
        }

        next(error);
        }
}
// ACTUALIZAR DETALLE
async function actualizarDetalle(req, res, next) {
    try {
        await detallePedidoModel.actualizarDetalle(req.params.id, req.body);

        res.json({mensaje: 'Detalle actualizado correctamente'});
    } catch (error) {
        next(error);
    }
}

// ELIMINAR DETALLE
async function eliminarDetalle(req, res, next) {
    try {
        await detallePedidoModel.eliminarDetalle(req.params.id);

        res.json({mensaje: 'Detalle eliminado correctamente'});
    } catch (error) {
        next(error);
    }
}

module.exports = {
    obtenerDetalles,
    buscarDetallePorId,
    obtenerDetallesPorPedido,
    crearDetalle,
    actualizarDetalle,
    eliminarDetalle
}
