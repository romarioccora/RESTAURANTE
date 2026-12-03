
const asistenteModel = require('../models/asistenteModel');
const asistenteInterpretadorService = require('./asistenteInterpretadorService');

// CREAR ERROR HTTP
function crearError(mensaje, statusCode = 400) {
    const error = new Error(mensaje);
    error.statusCode = statusCode;
    return error;
}

// CONSULTAR ASISTENTE
async function consultarAsistente(mensaje, historial = []) {

    // VALIDAR MENSAJE
    if (typeof mensaje !== 'string' || !mensaje.trim()) {
        throw crearError('Debes ingresar un mensaje');
    }

    if (mensaje.trim().length > 1000) {
        throw crearError('El mensaje no puede superar los 1000 caracteres');
    }

    // VALIDAR HISTORIAL
    if (!Array.isArray(historial) || historial.length > 8) {
        throw crearError('El historial no es válido');
    }

    for (const item of historial) {
        if (
            !item ||
            typeof item !== 'object' ||
            !['user', 'assistant'].includes(item.role) ||
            typeof item.content !== 'string' ||
            !item.content.trim() ||
            item.content.length > 1000
        ) {
            throw crearError('El historial contiene mensajes no válidos');
        }
    }

    // OBTENER INFORMACION REAL DE MYSQL
    const productos = await asistenteModel.obtenerProductos();
    const categorias = await asistenteModel.obtenerCategorias();

    // INTERPRETAR MENSAJE CON HISTORIAL
    const intencion = await asistenteInterpretadorService.interpretarMensaje(
        mensaje.trim(),
        productos,
        categorias,
        historial
    );

    if (!intencion || !intencion.accion) {
        throw crearError('No se pudo identificar la intención', 500);
    }

    let datos = null;
    let respuesta = intencion.respuesta;
    let requiereConfirmacion = false;

    // EJECUTAR ACCION
    switch (intencion.accion) {

        // MOSTRAR MENU
        case 'consultar_menu': {

            datos = categorias.map(categoria => ({
                ...categoria,
                productos: productos.filter(
                    producto =>
                        Number(producto.categoria_id) === Number(categoria.id)
                )
            }));

            break;
        }

        // BUSCAR PRODUCTO
        case 'buscar_producto': {

            const producto = productos.find(
                item => Number(item.id) === Number(intencion.producto_id)
            );

            if (!producto) {
                respuesta = 'No encontré ese producto en nuestro menú.';
                break;
            }

            datos = [producto];

            break;
        }

        // BUSCAR CATEGORIA
        case 'buscar_categoria': {

            const categoria = categorias.find(
                item => Number(item.id) === Number(intencion.categoria_id)
            );

            if (!categoria) {
                respuesta = 'No encontré esa categoría.';
                break;
            }

            datos = productos.filter(
                item => Number(item.categoria_id) === Number(categoria.id)
            );

            if (!datos.length) {
                respuesta = `Actualmente no tenemos productos registrados en ${categoria.nombre}.`;
            }

            break;
        }

        // RECOMENDAR PRODUCTOS
        case 'recomendar_productos': {

            datos = productos
                .filter(producto => Number(producto.disponible) === 1)
                .slice(0, 3);

            if (!datos.length) {
                respuesta = 'Por el momento no tenemos productos disponibles.';
            }

            break;
        }

        // CONSULTAR PRECIO
        case 'consultar_precio': {

            const producto = productos.find(
                item => Number(item.id) === Number(intencion.producto_id)
            );

            if (!producto) {
                respuesta = 'No encontré el precio de ese producto.';
                break;
            }

            respuesta = `${producto.nombre} cuesta S/ ${Number(producto.precio).toFixed(2)}.`;
            datos = producto;

            break;
        }

        // CONSULTAR DISPONIBILIDAD
        case 'consultar_disponibilidad': {

            const producto = productos.find(
                item => Number(item.id) === Number(intencion.producto_id)
            );

            if (!producto) {
                respuesta = 'No encontré ese producto.';
                break;
            }

            respuesta = Number(producto.disponible) === 1
                ? `${producto.nombre} está disponible.`
                : `${producto.nombre} está agotado actualmente.`;

            datos = producto;

            break;
        }

        // CONVERSACION GENERAL
        case 'conversacion_general': {

            respuesta = intencion.respuesta;

            break;
        }

        default:
            throw crearError('Acción del asistente no reconocida', 400);
    }

    // DEVOLVER RESPUESTA
    return {
        accion: intencion.accion,
        respuesta,
        datos,
        requiereConfirmacion
    };
}

module.exports = {
    consultarAsistente
};
