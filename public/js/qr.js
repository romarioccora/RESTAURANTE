
document.addEventListener('DOMContentLoaded', () => {

    const lista = document.getElementById('listaMesas');
    const total = document.getElementById('totalMesas');
    const cargando = document.getElementById('cargando');
    const sinMesas = document.getElementById('sinMesas');
    const notificacion = document.getElementById('mensajeNotificacion');

    // ========================================
    // ESCAPAR TEXTO
    // ========================================

    function escapar(texto = '') {
        return String(texto).replace(/[&<>"']/g, caracter => ({
            '&': '&amp;',
            '<': '&lt;',
            '>': '&gt;',
            '"': '&quot;',
            "'": '&#39;'
        })[caracter]);
    }

    // ========================================
    // OBTENER TOKEN
    // ========================================

    function obtenerToken(texto) {

        try {

            const url = new URL(
                String(texto || '').trim(),
                window.location.origin
            );

            if (!['http:', 'https:'].includes(url.protocol)) {
                return null;
            }

            const ruta = url.pathname.match(
                /\/menu\/mesa\/([^/]+)\/?$/
            );

            const token = url.searchParams.get('token') ||
                (ruta ? decodeURIComponent(ruta[1]) : null);

            if (!token || !/^[a-fA-F0-9]{64}$/.test(token)) {
                return null;
            }

            return token;

        } catch (error) {

            console.error('Error obteniendo token:', error);
            return null;

        }
    }

    // ========================================
    // CONSTRUIR URL DEL MENÚ
    // ========================================

    function obtenerUrlMenu(token) {
        return `/pages/menu.html?token=${encodeURIComponent(token)}`;
    }

    // ========================================
    // MOSTRAR NOTIFICACIÓN
    // ========================================

    function mostrarNotificacion(mensaje) {

        if (!notificacion) return;

        notificacion.textContent = mensaje;
        notificacion.classList.add('visible');

        setTimeout(() => {
            notificacion.classList.remove('visible');
        }, 3500);
    }

    // ========================================
    // VALIDAR TOKEN
    // ========================================

    async function validarToken(token) {

        const respuesta = await fetch(
            `/api/qr/menu/${encodeURIComponent(token)}`
        );

        const resultado = await respuesta.json();

        if (!respuesta.ok) {
            throw new Error(
                resultado.mensaje || 'No se pudo validar esta mesa.'
            );
        }

        if (!resultado.datos?.mesa) {
            throw new Error('No se pudo identificar la mesa.');
        }

        if (
            String(resultado.datos.mesa.estado || '').toLowerCase() ===
            'inactiva'
        ) {
            throw new Error('Esta mesa no está habilitada.');
        }

        return resultado.datos;
    }

    // ========================================
    // CREAR TARJETA DE MESA
    // ========================================


function crearTarjeta(qr) {

    const nombre = qr.mesa || qr.nombre ||
        `Mesa ${qr.mesa_id}`;

    const capacidad = Number(qr.capacidad || 0);

    const imagen = qr.imagen || qr.qr_imagen ||
        qr.imagen_qr || '';

    const estado = String(qr.estado || '')
        .toLowerCase()
        .trim();

    const token = obtenerToken(
        qr.url || qr.codigo_qr || ''
    );

    const disponible =
        estado === 'disponible' && Boolean(token);

    const tarjeta = document.createElement('article');

    tarjeta.className = disponible
        ? 'mesa-tarjeta disponible'
        : 'mesa-tarjeta no-disponible';

    if (disponible) {

        const urlMenu = obtenerUrlMenu(token);

        tarjeta.innerHTML = `

            <div class="mesa-informacion">

                <span class="mesa-etiqueta">
                    <span class="punto-verde"></span>
                    Disponible
                </span>

                <h3>${escapar(nombre)}</h3>

                ${
                    capacidad > 0
                    ? `<p class="mesa-descripcion">
                        Capacidad para ${capacidad} personas
                       </p>`
                    : ''
                }

                <div class="qr-publico">

                    <p>Escanea para ver nuestra carta</p>

                    ${
                        imagen
                        ? `
                            <a
                                href="${escapar(urlMenu)}"
                                class="qr-imagen-enlace"
                                data-token="${escapar(token)}"
                                aria-label="Abrir menú de ${escapar(nombre)}">

                                <img
                                    src="${escapar(imagen)}"
                                    alt="Código QR de ${escapar(nombre)}"
                                    class="imagen-qr"
                                    loading="lazy">

                            </a>
                        `
                        : `
                            <div class="qr-no-disponible">
                                Código QR no disponible
                            </div>
                        `
                    }

                </div>

                <a
                    href="${escapar(urlMenu)}"
                    class="mesa-accion mesa-enlace"
                    data-token="${escapar(token)}">

                    <span>Ver nuestra carta</span>
                    <span class="flecha">→</span>

                </a>

            </div>
        `;

    } else {

        const textoEstado = estado === 'ocupada'
            ? 'Mesa ocupada'
            : 'No disponible';

        tarjeta.innerHTML = `

            <div class="mesa-informacion">

                <span class="mesa-etiqueta ocupada">
                    <span class="punto-rojo"></span>
                    ${textoEstado}
                </span>

                <h3>${escapar(nombre)}</h3>

                <p class="mesa-descripcion">
                    Esta mesa no está disponible por el momento.
                </p>

                <div class="mesa-accion deshabilitada">
                    No disponible
                </div>

            </div>
        `;
    }

    return tarjeta;
}


    // ========================================
    // CARGAR MESAS
    // ========================================

    async function cargarMesas() {

        try {

            cargando.hidden = false;
            lista.innerHTML = '';
            sinMesas.hidden = true;

            const respuesta = await fetch('/api/qr/publicos');

            if (!respuesta.ok) {
                throw new Error('No se pudieron cargar las mesas.');
            }

            const resultado = await respuesta.json();

            const mesas = Array.isArray(resultado.datos)
                ? resultado.datos
                : [];

            const disponibles = mesas.filter(qr => {

                const estado = String(qr.estado || '')
                    .toLowerCase()
                    .trim();

                const token = obtenerToken(
                    qr.url || qr.codigo_qr || ''
                );

                return estado === 'disponible' && Boolean(token);
            });

            total.textContent = disponibles.length;

            if (mesas.length === 0) {
                sinMesas.hidden = false;
                return;
            }

            mesas.forEach(qr => {
                lista.appendChild(crearTarjeta(qr));
            });

            if (disponibles.length === 0) {

                sinMesas.hidden = false;

                const titulo = sinMesas.querySelector('h3');

                if (titulo) {
                    titulo.textContent = 'No hay mesas disponibles';
                }
            }

        } catch (error) {

            console.error('Error cargando mesas:', error);

            lista.innerHTML = `
                <div class="error-mesas">
                    <span>⚠️</span>
                    <p>${escapar(error.message)}</p>
                </div>
            `;

            total.textContent = '0';

        } finally {

            cargando.hidden = true;

        }
    }


    

    // ========================================
    // SELECCIONAR MESA
    // ========================================

    lista.addEventListener('click', async event => {

        const enlace = event.target.closest('.mesa-enlace .qr-imagen-enlace');

        if (!enlace) return;

        event.preventDefault();

        const token = enlace.dataset.token;

        if (!token || enlace.classList.contains('procesando')) {
            return;
        }

        enlace.classList.add('procesando');

        mostrarNotificacion(
            'Estamos preparando tu carta digital...'
        );

        try {

            await validarToken(token);

            window.location.href = obtenerUrlMenu(token);

        } catch (error) {

            console.error('Error al ingresar:', error);

            mostrarNotificacion(error.message);

            enlace.classList.remove('procesando');

        }
    });

    // ========================================
    // INICIAR
    // ========================================

    cargarMesas();

});
