
const pedidoService = require('../services/pedidoService')

// LISTAR PEDIDOS
async function obtenerPedidos(req, res, next) {
    try {
        const pedidos = await pedidoService.obtenerPedidos();

        if (pedidos.length === 0) {
            return res.json({
                mensaje: 'No hay pedidos registrados'
            });
        }

        res.json(pedidos);
    } catch (error) {
        next(error);
    }
}

// BUSCAR PEDIDO POR ID
async function buscarPedidoPorId(req, res, next) {
    try {
        const pedido = await pedidoService.buscarPedidoPorId(req.params.id);

        if (!pedido) {
            return res.status(404).json({
                mensaje: 'Pedido no encontrado'
            });
        }

        res.json(pedido);
    } catch (error) {
        next(error);
    }
}

// REGISTRAR PEDIDO
async function registrarPedido(req, res, next) {
    try {
        const id = await pedidoService.registrarPedido(req.body);

        // NOTIFICAR NUEVO PEDIDO
        const io = req.app.get('io');

        if (io) io.emit('pedidoNuevo', { id, mensaje: 'Se ha registrado un nuevo pedido' });

        res.status(201).json({
            mensaje: 'Pedido registrado correctamente',
            id
        });
    } catch (error) {
        next(error);
    }
}

// REGISTRAR PEDIDO DESDE EL MENU PUBLICO: conserva la ruta antigua,
// pero utiliza el flujo seguro del carrito y crea el pago pendiente.
async function registrarPedidoPublico(req, res, next) {
    try {
        const { token, notas, metodo = 'yape' } = req.body;
        const resultado = await pedidoService.registrarPedidoDesdeCarrito({ token, notas, metodo });
        const io = req.app.get('io');
        if (io) io.emit('pedidoNuevo', { id: resultado.id, mensaje: 'Nuevo pedido QR registrado' });
        res.status(201).json({ mensaje: 'Pedido registrado desde el menú QR correctamente', datos: resultado });
    } catch (error) { next(error); }
}

// ACTUALIZAR ESTADO
async function actualizarEstado(req, res, next) {
    try {
        const id = req.params.id;
        const estado = req.body.estado;

        const resultado = await pedidoService.actualizarEstado(
            id,
            estado
        );

        if (!resultado) {
            return res.status(404).json({
                mensaje: 'Pedido no encontrado'
            });
        }

        // NOTIFICAR CAMBIO DE ESTADO
        const io = req.app.get('io');

        io.emit('estadoPedidoActualizado', {
            id,
            estado,
            mensaje: 'El estado del pedido ha sido actualizado'
        });

        res.json({
            mensaje: 'Estado del pedido actualizado correctamente'
        });
    } catch (error) {
        next(error);
    }
}

// ELIMINAR PEDIDO
async function eliminarPedido(req, res, next) {
    try {
        const resultado = await pedidoService.eliminarPedido(req.params.id);

        if (!resultado) {
            return res.status(404).json({
                mensaje: 'Pedido no encontrado'
            });
        }

        res.json({
            mensaje: 'Pedido eliminado correctamente'
        });
    } catch (error) {
        next(error);
    }
}
// REGISTRAR PEDIDO DESDE EL CARRITO
async function registrarPedidoDesdeCarrito(req, res, next) {
    try {
        const resultado = await pedidoService.registrarPedidoDesdeCarrito(req.body);

        // NOTIFICAR NUEVO PEDIDO
        const io = req.app.get('io');

        if (io) io.emit('pedidoNuevo', { id: resultado.id, mensaje: 'Se ha registrado un nuevo pedido desde el carrito' });

        res.status(201).json({
            mensaje: 'Pedido registrado desde el carrito correctamente',
            datos: resultado
        });

    } catch (error) {
        next(error);
    }
}

// EXPORTAR
module.exports = {
    obtenerPedidos,
    buscarPedidoPorId,
    registrarPedido,
    registrarPedidoPublico,
    actualizarEstado,
    eliminarPedido,
    registrarPedidoDesdeCarrito
};
