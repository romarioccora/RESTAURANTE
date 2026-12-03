
const pagoService = require('../repositories/pagoRepository')

// LISTAR TODOS LOS PAGOS
async function obtenerPagos(req, res, next) {
    try {
        const pagos = await pagoService.obtenerPagos();
        res.json(pagos);
    } catch (error) {
        next(error);
    }
}

// BUSCAR PAGO POR ID
async function buscarPagoPorId(req, res, next) {
    try {
        const { id } = req.params;
        const pago = await pagoService.buscarPagoPorId(id);

        if (!pago) {
            return res.status(404).json({
                mensaje: 'Pago no encontrado'
            });
        }

        res.json(pago);
    } catch (error) {
        next(error);
    }
}

// BUSCAR PAGOS POR PEDIDO
async function buscarPagosPorPedido(req, res, next) {
    try {
        const { pedido_id } = req.params;
        const pagos = await pagoService.buscarPagosPorPedido(pedido_id);

        res.json(pagos);
    } catch (error) {
        next(error);
    }
}

// REGISTRAR PAGO
async function crearPago(req, res, next) {
    try {
        const { pedido_id, metodo, monto, referencia, comprobante_url } = req.body;

        if (!pedido_id || !metodo || monto === undefined || monto === null) {
            return res.status(400).json({
                mensaje: 'Pedido, método y monto son obligatorios'
            });
        }

        if (!['yape', 'plin', 'efectivo', 'tarjeta', 'otro'].includes(metodo)) {
            return res.status(400).json({
                mensaje: 'Método de pago no válido'
            });
        }

        if (!Number.isFinite(Number(monto)) || Number(monto) <= 0) {
            return res.status(400).json({
                mensaje: 'El monto debe ser mayor a cero'
            });
        }

        const id = await pagoService.crearPago({
            pedido_id,
            metodo,
            monto,
            referencia,
            comprobante_url
        });

        res.status(201).json({
            mensaje: 'Pago registrado correctamente',
            id
        });
    } catch (error) {
        next(error);
    }
}

// CONFIRMAR PAGO
async function confirmarPago(req, res, next) {
    try {
        const { id } = req.params;

        const resultado = await pagoService.actualizarEstadoPago(
            id,
            'pagado',
            req.usuario?.id || null
        );

        if (!resultado) {
            return res.status(404).json({
                mensaje: 'No se pudo confirmar el pago'
            });
        }

        res.json({
            mensaje: 'Pago confirmado correctamente',
            estado: 'pagado'
        });

    } catch (error) {
        next(error);
    }
}

// RECHAZAR PAGO
async function rechazarPago(req, res, next) {
    try {
        const { id } = req.params;

        const resultado = await pagoService.actualizarEstadoPago(
            id,
            'rechazado',
            req.usuario?.id || null
        );

        if (!resultado) {
            return res.status(404).json({
                mensaje: 'No se pudo rechazar el pago'
            });
        }

        res.json({
            mensaje: 'Pago rechazado correctamente',
            estado: 'rechazado'
        });

    } catch (error) {
        next(error);
    }
}

module.exports = {
    obtenerPagos,
    buscarPagoPorId,
    buscarPagosPorPedido,
    crearPago,
    confirmarPago,
    rechazarPago
};
