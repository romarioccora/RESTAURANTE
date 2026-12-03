
const groq = require('../config/groq');

// NORMALIZAR TEXTO
function normalizarTexto(texto) {
    return String(texto ?? '')
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/[¿?¡!.,;:]/g, ' ')
        .replace(/\s+/g, ' ')
        .trim();
}

// BUSCAR PRODUCTO MENCIONADO
function buscarProductoEnTexto(texto, productos) {
    return productos
        .filter(producto => {
            const nombre = normalizarTexto(producto.nombre);

            if (!nombre) return false;

            if (texto.includes(nombre)) return true;

            const palabras = nombre
                .split(' ')
                .filter(palabra => palabra.length > 2);

            return palabras.length > 0 &&
                palabras.every(palabra => texto.includes(palabra));
        })
        .sort((a, b) => b.nombre.length - a.nombre.length)[0] || null;
}

// BUSCAR CATEGORIA MENCIONADA
function buscarCategoriaEnTexto(texto, categorias) {
    return categorias.find(categoria => {
        const nombre = normalizarTexto(categoria.nombre);
        return nombre && texto.includes(nombre);
    }) || null;
}

// IDENTIFICAR INTENCION
async function interpretarMensaje(
    mensaje,
    productos = [],
    categorias = [],
    historial = []
) {
    const texto = normalizarTexto(mensaje);

    if (!Array.isArray(productos)) productos = [];
    if (!Array.isArray(categorias)) categorias = [];
    if (!Array.isArray(historial)) historial = [];

    const producto = buscarProductoEnTexto(texto, productos);
    const categoria = buscarCategoriaEnTexto(texto, categorias);

    // CONSULTAR PRECIO
    if (
        /\b(cuanto cuesta|cuanto vale|precio de|precio del|que precio|a como|cuanto sale)\b/.test(texto)
    ) {
        if (producto) {
            const precio = Number(producto.precio);

            return {
                accion: 'consultar_precio',
                respuesta: Number.isFinite(precio)
                    ? `${producto.nombre} cuesta S/ ${precio.toFixed(2)}.`
                    : 'No tengo registrado el precio de este producto.',
                producto_id: producto.id
            };
        }
    }

    // CONSULTAR DISPONIBILIDAD
    if (
        /\b(esta disponible|tienen|hay disponible|esta agotado|queda|tienen todavia|disponibilidad)\b/.test(texto)
        && producto
    ) {
        return {
            accion: 'consultar_disponibilidad',
            respuesta: Number(producto.disponible) === 1
                ? `${producto.nombre} está disponible.`
                : `${producto.nombre} está agotado actualmente.`,
            producto_id: producto.id
        };
    }

    // BUSCAR PRODUCTO POR NOMBRE
    if (
        producto &&
        /\b(buscar|muestra|mostrar|quiero ver|ver|tienen|ofrecen|hay)\b/.test(texto)
    ) {
        return {
            accion: 'buscar_producto',
            respuesta: `Encontré este producto: ${producto.nombre}.`,
            producto_id: producto.id
        };
    }

    // BUSCAR POR CATEGORIA
    if (categoria) {
        return {
            accion: 'buscar_categoria',
            respuesta: `Estos son los productos de ${categoria.nombre}.`,
            categoria_id: categoria.id
        };
    }

    // MOSTRAR MENU COMPLETO
    if (
        /\b(menu|carta|que venden|que ofrecen|que productos tienen|que platos tienen|mostrar productos)\b/.test(texto)
    ) {
        return {
            accion: 'consultar_menu',
            respuesta: 'Este es nuestro menú.'
        };
    }

    // RECOMENDAR PRODUCTOS
    if (
        /\b(recomiend|que me sugieres|que puedo pedir|que me aconsejas|cual me recomiendas)\b/.test(texto)
    ) {
        return {
            accion: 'recomendar_productos',
            respuesta: 'Estas son algunas opciones que tenemos para ti.'
        };
    }

    // BUSCAR PRODUCTO AUNQUE NO DIGA MUESTRA
    if (producto) {
        return {
            accion: 'buscar_producto',
            respuesta: `Encontré ${producto.nombre}.`,
            producto_id: producto.id
        };
    }

    // CONVERSACION GENERAL
    return {
        accion: 'conversacion_general',
        respuesta: await responderConversacion(
            mensaje,
            productos,
            categorias,
            historial
        )
    };
}

// RESPONDER PREGUNTAS GENERALES CON GROQ
async function responderConversacion(
    mensaje,
    productos,
    categorias,
    historial = []
) {
    const contexto = `
Eres el asistente virtual de un restaurante.

Responde siempre en español, de manera amable, natural y breve.

PRODUCTOS:
${JSON.stringify(productos)}

CATEGORIAS:
${JSON.stringify(categorias)}

REGLAS:
- Puedes responder preguntas generales y contar chistes.
- Puedes recomendar productos reales del menú.
- No inventes precios, ingredientes ni productos.
- Los productos agotados no deben recomendarse.
- Para preguntas sobre el restaurante utiliza los datos proporcionados.
- Los precios se expresan en soles peruanos (S/).
- Puedes consultar y explicar información del menú.
`;

    // VALIDAR HISTORIAL
    const historialValido = historial
        .filter(item =>
            item &&
            ['user', 'assistant'].includes(item.role) &&
            typeof item.content === 'string' &&
            item.content.trim() !== ''
        )
        .slice(-8)
        .map(item => ({
            role: item.role,
            content: item.content.trim()
        }));

    // CONSTRUIR MENSAJES
    const mensajes = [
        {
            role: 'system',
            content: contexto
        },
        ...historialValido,
        {
            role: 'user',
            content: mensaje
        }
    ];

    // CONFIGURACION DEL MODELO GROQ
    const modelo = process.env.GROQ_MODEL || 'openai/gpt-oss-120b';

    console.log('Asistente Groq utilizando modelo:', modelo);

    // CONSULTAR GROQ
    const resultado = await groq.chat.completions.create({
        model: modelo,
        messages: mensajes,
        temperature: 0.5,
        max_completion_tokens: 400
    });

    const contenido = resultado.choices?.[0]?.message?.content;

    if (!contenido || !contenido.trim()) {
        throw new Error('No se pudo generar una respuesta');
    }

    return contenido.trim();
}

module.exports = {
    interpretarMensaje
};
