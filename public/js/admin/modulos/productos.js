// ==========================================
// RESTAURANTE QR
// MÓDULO DE PRODUCTOS
// ==========================================

let listaProductos = [];
let listaCategorias = [];

function escaparHTML(valor) {

    return String(valor ?? '').replace(/[&<>"']/g, caracter => {

        const caracteres = {
            '&': '&amp;',
            '<': '&lt;',
            '>': '&gt;',
            '"': '&quot;',
            "'": '&#039;'
        };

        return caracteres[caracter];
    });
}

// ==========================================
// CARGAR MÓDULO
// ==========================================

export async function cargarModuloProductos(contenidoVista, realizarPeticion) {

    contenidoVista.innerHTML = `

        <div class="encabezado-modulo">

            <div>
                <h2>Gestión de productos</h2>
                <p>Administra los productos de tu restaurante.</p>
            </div>

            <button class="boton-principal" id="botonNuevoProducto">
                ＋ Nuevo producto
            </button>

        </div>

        <div class="panel-usuarios">

            <div class="barra-herramientas">

                <div class="campo-busqueda">
                    <span>⌕</span>

                    <input
                        type="search"
                        id="buscarProducto"
                        placeholder="Buscar producto por nombre..."
                    >
                </div>

                <select id="filtroCategoria" class="filtro-categoria">
                    <option value="">Todas las categorías</option>
                </select>

                <button class="boton-secundario" id="botonActualizarProductos">
                    ↻ Actualizar
                </button>

            </div>

            <div class="tabla-contenedor">

                <table class="tabla-usuarios tabla-productos">

                    <thead>
                        <tr>
                            <th>PRODUCTO</th>
                            <th>CATEGORÍA</th>
                            <th>PRECIO</th>
                            <th>DISPONIBILIDAD</th>
                            <th>ACCIONES</th>
                        </tr>
                    </thead>

                    <tbody id="tablaProductos">
                        <tr>
                            <td colspan="5" class="tabla-cargando">
                                Cargando productos...
                            </td>
                        </tr>
                    </tbody>

                </table>

            </div>

            <div class="pie-tabla">
                <span id="totalProductosTabla">Consultando productos...</span>
            </div>

        </div>

    `;

    await consultarCategoriasProductos(realizarPeticion);
    await consultarProductos(realizarPeticion);

    document.getElementById('buscarProducto')
        .addEventListener('input', filtrarProductos);

    document.getElementById('filtroCategoria')
        .addEventListener('change', filtrarProductos);

    document.getElementById('botonActualizarProductos')
        .addEventListener('click', () => actualizarModuloProductos(realizarPeticion));

    document.getElementById('botonNuevoProducto')
        .addEventListener('click', () => mostrarFormularioProducto(realizarPeticion));

    document.getElementById('tablaProductos')
        .addEventListener('click', evento => gestionarAccionesProducto(evento, realizarPeticion));
}

// ==========================================
// CONSULTAR CATEGORÍAS
// ==========================================

async function consultarCategoriasProductos(realizarPeticion) {

    try {

        const respuesta = await realizarPeticion('/categorias');

        listaCategorias = Array.isArray(respuesta.datos)
            ? respuesta.datos
            : [];

        const filtro = document.getElementById('filtroCategoria');

        if (!filtro) return;

        filtro.innerHTML = `
            <option value="">Todas las categorías</option>

            ${listaCategorias.map(categoria => `
                <option value="${escaparHTML(categoria.id)}">
                    ${escaparHTML(categoria.nombre)}
                </option>
            `).join('')}
        `;

    } catch (error) {

        console.error('Error al consultar categorías:', error);
    }
}

// ==========================================
// CONSULTAR PRODUCTOS
// ==========================================

async function consultarProductos(realizarPeticion) {

    const tabla = document.getElementById('tablaProductos');
    const total = document.getElementById('totalProductosTabla');

    if (!tabla || !total) return;

    tabla.innerHTML = `
        <tr>
            <td colspan="5" class="tabla-cargando">
                Cargando productos...
            </td>
        </tr>
    `;

    try {

        const respuesta = await realizarPeticion('/menu');

        listaProductos = Array.isArray(respuesta.datos)
            ? respuesta.datos
            : [];

        filtrarProductos();

    } catch (error) {

        console.error('Error al consultar productos:', error);

        tabla.innerHTML = `
            <tr>
                <td colspan="5" class="tabla-error">
                    No se pudieron cargar los productos.
                    <br>
                    ${escaparHTML(error.message)}
                </td>
            </tr>
        `;

        total.textContent = 'Error al consultar productos';
    }
}

// ==========================================
// FILTRAR PRODUCTOS
// ==========================================

function filtrarProductos() {

    const campoBusqueda = document.getElementById('buscarProducto');
    const campoCategoria = document.getElementById('filtroCategoria');

    if (!campoBusqueda || !campoCategoria) return;

    const busqueda = campoBusqueda.value.toLowerCase().trim();
    const categoriaId = campoCategoria.value;

    const productosFiltrados = listaProductos.filter(producto => {

        const coincideNombre = (producto.nombre || '')
            .toLowerCase()
            .includes(busqueda);

        const coincideCategoria = !categoriaId ||
            String(producto.categoria_id) === categoriaId;

        return coincideNombre && coincideCategoria;
    });

    mostrarProductos(productosFiltrados);
}

// ==========================================
// MOSTRAR PRODUCTOS
// ==========================================

function mostrarProductos(productos) {

    const tabla = document.getElementById('tablaProductos');
    const total = document.getElementById('totalProductosTabla');

    if (!tabla || !total) return;

    if (productos.length === 0) {

        tabla.innerHTML = `
            <tr>
                <td colspan="5" class="tabla-vacia">
                    No se encontraron productos.
                </td>
            </tr>
        `;

        total.textContent = '0 productos encontrados';

        return;
    }

    tabla.innerHTML = productos.map(producto => {

        const categoria = listaCategorias.find(
            item => Number(item.id) === Number(producto.categoria_id)
        );

        const disponible = Number(producto.disponible) === 1;
        const precio = Number(producto.precio);

        return `

            <tr>

                <td>
                    <div class="usuario-tabla">

                        <div class="avatar-tabla">
                            🍽️
                        </div>

                        <div>
                            <strong>${escaparHTML(producto.nombre)}</strong>
                            <small>ID: ${escaparHTML(producto.id)}</small>
                        </div>

                    </div>
                </td>

                <td>
                    ${escaparHTML(categoria?.nombre || 'Sin categoría')}
                </td>

                <td>
                    <strong>S/ ${Number.isFinite(precio) ? precio.toFixed(2) : '0.00'}</strong>
                </td>

                <td>
                    <button
                        type="button"
                        class="estado-usuario ${disponible ? 'activo' : 'inactivo'}"
                        data-accion="disponibilidad"
                        data-id="${escaparHTML(producto.id)}"
                        data-estado="${disponible ? 0 : 1}"
                    >
                        ${disponible ? 'Disponible' : 'No disponible'}
                    </button>
                </td>

                <td>
                    <button
                        type="button"
                        class="boton-secundario"
                        data-accion="editar"
                        data-id="${escaparHTML(producto.id)}"
                    >
                        ✎ Editar
                    </button>
                </td>

            </tr>

        `;

    }).join('');

    total.textContent = `Mostrando ${productos.length} de ${listaProductos.length} productos`;
}

// ==========================================
// ACTUALIZAR MÓDULO
// ==========================================

async function actualizarModuloProductos(realizarPeticion) {

    await consultarCategoriasProductos(realizarPeticion);
    await consultarProductos(realizarPeticion);
}

// ==========================================
// GESTIONAR ACCIONES
// ==========================================

async function gestionarAccionesProducto(evento, realizarPeticion) {

    const boton = evento.target.closest('button[data-accion]');

    if (!boton) return;

    const id = boton.dataset.id;
    const accion = boton.dataset.accion;

    if (accion === 'editar') {

        const producto = listaProductos.find(
            item => String(item.id) === String(id)
        );

        if (producto) {
            mostrarFormularioProducto(realizarPeticion, producto);
        }
    }

    if (accion === 'disponibilidad') {

        const disponible = Number(boton.dataset.estado);

        boton.disabled = true;

        try {

            await realizarPeticion(`/menu/${id}/disponibilidad`, {
                method: 'PATCH',
                body: JSON.stringify({ disponible })
            });

            await consultarProductos(realizarPeticion);

        } catch (error) {

            alert(error.message || 'No se pudo actualizar la disponibilidad.');

            boton.disabled = false;
        }
    }
}

// ==========================================
// FORMULARIO DE PRODUCTOS
// ==========================================

function mostrarFormularioProducto(realizarPeticion, producto = null) {

    if (document.getElementById('ventanaProducto')) return;

    const editando = producto !== null;

    const ventana = document.createElement('div');

    ventana.id = 'ventanaProducto';
    ventana.className = 'fondo-modal';

    const opcionesCategorias = listaCategorias.map(categoria => `

        <option
            value="${escaparHTML(categoria.id)}"
            ${Number(producto?.categoria_id) === Number(categoria.id) ? 'selected' : ''}
        >
            ${escaparHTML(categoria.nombre)}
        </option>

    `).join('');

    ventana.innerHTML = `

        <div class="modal-usuario">

            <div class="encabezado-modal">

                <div>
                    <h2>${editando ? 'Editar producto' : 'Registrar producto'}</h2>
                    <p>Completa la información del producto.</p>
                </div>

                <button type="button" class="boton-cerrar-modal" id="cerrarModalProducto">
                    ×
                </button>

            </div>

            <form id="formularioProducto">

                <div class="rejilla-formulario">

                    <div class="grupo-formulario">
                        <label for="nombreProducto">Nombre</label>

                        <input
                            type="text"
                            id="nombreProducto"
                            name="nombre"
                            value="${escaparHTML(producto?.nombre || '')}"
                            required
                            maxlength="150"
                            placeholder="Nombre del producto"
                        >
                    </div>

                    <div class="grupo-formulario">
                        <label for="categoriaProducto">Categoría</label>

                        <select id="categoriaProducto" name="categoria_id" required>
                            <option value="">Seleccionar categoría</option>
                            ${opcionesCategorias}
                        </select>
                    </div>

                    <div class="grupo-formulario">
                        <label for="precioProducto">Precio (S/)</label>

                        <input
                            type="number"
                            id="precioProducto"
                            name="precio"
                            value="${escaparHTML(producto?.precio ?? '')}"
                            min="0.01"
                            step="0.01"
                            required
                        >
                    </div>

                    <div class="grupo-formulario">
                        <label for="imagenProducto">URL de imagen</label>

                        <input
                            type="url"
                            id="imagenProducto"
                            name="imagen_url"
                            value="${escaparHTML(producto?.imagen_url || '')}"
                            placeholder="https://..."
                        >
                    </div>

                    <div class="grupo-formulario grupo-completo">
                        <label for="descripcionProducto">Descripción</label>

                        <textarea
                            id="descripcionProducto"
                            name="descripcion"
                            rows="3"
                            placeholder="Descripción del producto"
                        >${escaparHTML(producto?.descripcion || '')}</textarea>
                    </div>

                </div>

                <div id="mensajeFormularioProducto" class="mensaje-formulario"></div>

                <div class="acciones-modal">

                    <button type="button" class="boton-secundario" id="cancelarProducto">
                        Cancelar
                    </button>

                    <button type="submit" class="boton-principal" id="guardarProducto">
                        ${editando ? 'Guardar cambios' : 'Registrar producto'}
                    </button>

                </div>

            </form>

        </div>

    `;

    document.body.appendChild(ventana);

    const formulario = document.getElementById('formularioProducto');
    const botonGuardar = document.getElementById('guardarProducto');
    const mensaje = document.getElementById('mensajeFormularioProducto');

    function cerrarModal() {
        ventana.remove();
    }

    document.getElementById('cerrarModalProducto')
        .addEventListener('click', cerrarModal);

    document.getElementById('cancelarProducto')
        .addEventListener('click', cerrarModal);

    ventana.addEventListener('click', evento => {

        if (evento.target === ventana) {
            cerrarModal();
        }
    });

    formulario.addEventListener('submit', async evento => {

        evento.preventDefault();

        mensaje.textContent = '';
        mensaje.className = 'mensaje-formulario';

        if (!formulario.reportValidity()) return;

        const precio = Number(formulario.elements.precio.value);

        if (!Number.isFinite(precio) || precio <= 0) {

            mensaje.textContent = 'El precio debe ser mayor que cero.';
            mensaje.classList.add('error');

            return;
        }

        botonGuardar.disabled = true;
        botonGuardar.textContent = 'Guardando...';

        const datos = {

            nombre: formulario.elements.nombre.value.trim(),
            categoria_id: Number(formulario.elements.categoria_id.value),
            descripcion: formulario.elements.descripcion.value.trim(),
            precio: precio,
            imagen_url: formulario.elements.imagen_url.value.trim(),

            disponible: editando
                ? Number(producto.disponible)
                : 1

        };

        try {

            const ruta = editando
                ? `/menu/${producto.id}`
                : '/menu';

            await realizarPeticion(ruta, {
                method: editando ? 'PUT' : 'POST',
                body: JSON.stringify(datos)
            });

            mensaje.textContent = editando
                ? 'Producto actualizado correctamente.'
                : 'Producto registrado correctamente.';

            mensaje.classList.add('exito');

            await consultarProductos(realizarPeticion);

            setTimeout(cerrarModal, 800);

        } catch (error) {

            mensaje.textContent = error.message || 'No se pudo guardar el producto.';
            mensaje.classList.add('error');

            botonGuardar.disabled = false;

            botonGuardar.textContent = editando
                ? 'Guardar cambios'
                : 'Registrar producto';
        }
    });

    document.getElementById('nombreProducto').focus();
}