
/* ==========================================
   RESTAURANTE QR
   DASHBOARD DEL ADMINISTRADOR
========================================== */


// ==========================================
// OBTENER TOTAL DE REGISTROS
// ==========================================

function obtenerTotalRegistros(respuesta) {

    // Pedidos devuelve directamente un array

    if (Array.isArray(respuesta)) {
        return respuesta.length;
    }

    // Usuarios, productos y mesas devuelven datos[]

    if (respuesta && Array.isArray(respuesta.datos)) {
        return respuesta.datos.length;
    }

    throw new Error('Formato de respuesta no válido');

}


// ==========================================
// ACTUALIZAR INDICADOR
// ==========================================

async function actualizarIndicador(idElemento, ruta) {

    const elemento = document.getElementById(idElemento);

    if (!elemento) return;

    try {

        const respuesta = await realizarPeticion(ruta);

        const total = obtenerTotalRegistros(respuesta);

        elemento.textContent = total;

    } catch (error) {

        console.error(`Error al cargar ${ruta}:`, error);

        elemento.textContent = '--';

    }

}


// ==========================================
// CARGAR INDICADORES DEL DASHBOARD
// ==========================================

async function cargarIndicadoresDashboard() {

    const indicadores = [

        {
            id: 'totalUsuarios',
            ruta: '/usuarios'
        },

        {
            id: 'totalProductos',
            ruta: '/menu'
        },

        {
            id: 'totalMesas',
            ruta: '/mesas'
        },

        {
            id: 'totalPedidos',
            ruta: '/pedidos'
        }

    ];

    // Consultar todos los indicadores

    await Promise.all(

        indicadores.map(indicador =>
            actualizarIndicador(
                indicador.id,
                indicador.ruta
            )
        )

    );

}


// ==========================================
// CARGAR ACTIVIDAD RECIENTE
// ==========================================

async function cargarActividadReciente() {

    const contenedor = document.getElementById('actividadReciente');

    if (!contenedor) return;

    try {

        const respuesta = await realizarPeticion('/pedidos');

        // Comprobar respuesta del backend

        if (!Array.isArray(respuesta)) {
            throw new Error('Formato de pedidos no válido');
        }

        // Ordenar del más reciente al más antiguo

        const pedidos = [...respuesta].sort((a, b) => {

            return new Date(b.fecha_creacion) - new Date(a.fecha_creacion);

        });

        // Obtener los últimos cinco pedidos

        const pedidosRecientes = pedidos.slice(0, 5);

        // Limpiar contenido anterior

        contenedor.replaceChildren();

        // Comprobar si existen pedidos

        if (pedidosRecientes.length === 0) {

            const mensaje = document.createElement('div');

            mensaje.className = 'mensaje-sin-datos';

            mensaje.textContent = 'Todavía no hay pedidos registrados.';

            contenedor.appendChild(mensaje);

            return;

        }

        // Mostrar pedidos

        pedidosRecientes.forEach(pedido => {

            const elemento = document.createElement('div');

            elemento.className = 'elemento-actividad';


            // INFORMACIÓN DEL PEDIDO

            const informacion = document.createElement('div');

            informacion.className = 'informacion-actividad';


            const codigo = document.createElement('strong');

            codigo.textContent = pedido.codigo;


            const estado = document.createElement('small');

            estado.textContent = `Estado: ${pedido.estado}`;


            informacion.append(codigo, estado);


            // DETALLES DEL PEDIDO

            const detalles = document.createElement('div');

            detalles.className = 'detalles-actividad';


            const total = document.createElement('strong');

            total.textContent = `S/ ${Number(pedido.total).toFixed(2)}`;


            const fecha = document.createElement('small');

            const fechaPedido = new Date(pedido.fecha_creacion);

            fecha.textContent = Number.isNaN(fechaPedido.getTime())
                ? 'Fecha no disponible'
                : fechaPedido.toLocaleString('es-PE');


            detalles.append(total, fecha);


            // UNIR ELEMENTOS

            elemento.append(informacion, detalles);

            contenedor.appendChild(elemento);

        });

    } catch (error) {

        console.error('Error al cargar actividad reciente:', error);

        contenedor.textContent = 'No se pudo cargar la actividad reciente.';

    }

}


// ==========================================
// INICIAR DASHBOARD
// ==========================================

document.addEventListener('DOMContentLoaded', () => {

    cargarIndicadoresDashboard();

    cargarActividadReciente();

});
