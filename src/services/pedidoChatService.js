
const carritoChatService = require('./carritoChatService');
const pedidoService = require('./pedidoService');

// CONFIRMAR PEDIDO DESDE EL CHAT
async function confirmarPedido(sesionId, token, notas = null) {

    // OBTENER CARRITO
    const carrito = await carritoChatService.obtenerCarrito(
        sesionId,
        token
    );

    // VALIDAR CARRITO
    if (!carrito.productos.length) {
        throw new Error('Tu carrito esta vacio');
    }

    // VALIDAR DISPONIBILIDAD
    const productoNoDisponible = carrito.productos.find(
        producto => !producto.disponible
    );

    if (productoNoDisponible) {
        throw new Error(
            `El producto ${productoNoDisponible.nombre || productoNoDisponible.producto_id} ya no esta disponible`
        );
    }

    // PREPARAR PRODUCTOS PARA EL REGISTRO
    const productos = carrito.productos.map(producto => ({
        producto_id: producto.producto_id,
        cantidad: producto.cantidad
    }));

    // REGISTRAR UTILIZANDO EL SISTEMA EXISTENTE
    const pedidoId = await pedidoService.registrarPedido({
        token,
        notas,
        productos
    });

    // VACIAR CARRITO DESPUES DEL REGISTRO EXITOSO
    carritoChatService.vaciarCarrito(sesionId, token);

    // DEVOLVER RESULTADO
    return {
        mensaje: 'Pedido registrado correctamente',
        pedido_id: pedidoId
    };
}

module.exports = {
    confirmarPedido
};
