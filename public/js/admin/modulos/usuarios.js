// ==========================================
// RESTAURANTE QR
// MÓDULO DE USUARIOS
// ==========================================

const nombresRoles = {
    1: 'Administrador',
    2: 'Mozo',
    3: 'Cocina'
};

let listaUsuarios = [];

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

function formatearFecha(fecha) {

    if (!fecha) return 'Sin registro';

    const fechaConvertida = new Date(fecha);

    if (Number.isNaN(fechaConvertida.getTime())) {
        return 'Sin registro';
    }

    return fechaConvertida.toLocaleDateString('es-PE');
}

// ==========================================
// CARGAR MÓDULO
// ==========================================

export async function cargarModuloUsuarios(contenidoVista, realizarPeticion) {

    contenidoVista.innerHTML = `

        <div class="encabezado-modulo">

            <div>
                <h2>Personal del restaurante</h2>
                <p>Consulta y administra las cuentas del personal.</p>
            </div>

            <button class="boton-principal" id="botonNuevoUsuario">
                <span>＋</span>
                Nuevo usuario
            </button>

        </div>

        <div class="panel-usuarios">

            <div class="barra-herramientas">

                <div class="campo-busqueda">
                    <span>⌕</span>

                    <input
                        type="search"
                        id="buscarUsuario"
                        placeholder="Buscar por nombre, correo o teléfono..."
                    >
                </div>

                <button class="boton-secundario" id="botonActualizarUsuarios">
                    ↻ Actualizar
                </button>

            </div>

            <div class="tabla-contenedor">

                <table class="tabla-usuarios">

                    <thead>
                        <tr>
                            <th>USUARIO</th>
                            <th>CORREO</th>
                            <th>TELÉFONO</th>
                            <th>ROL</th>
                            <th>ESTADO</th>
                            <th>REGISTRO</th>
                        </tr>
                    </thead>

                    <tbody id="tablaUsuarios">
                        <tr>
                            <td colspan="6" class="tabla-cargando">
                                Cargando usuarios...
                            </td>
                        </tr>
                    </tbody>

                </table>

            </div>

            <div class="pie-tabla">
                <span id="totalUsuariosTabla">Consultando usuarios...</span>
            </div>

        </div>

    `;

    await consultarUsuarios(realizarPeticion);

    document.getElementById('buscarUsuario')
        .addEventListener('input', evento => {

            const busqueda = evento.target.value.toLowerCase().trim();

            const filtrados = listaUsuarios.filter(usuario => {

                const texto = `
                    ${usuario.nombres || ''}
                    ${usuario.apellidos || ''}
                    ${usuario.correo || ''}
                    ${usuario.telefono || ''}
                `.toLowerCase();

                return texto.includes(busqueda);
            });

            mostrarUsuarios(filtrados);
        });

    document.getElementById('botonActualizarUsuarios')
        .addEventListener('click', () => consultarUsuarios(realizarPeticion));

    document.getElementById('botonNuevoUsuario')
        .addEventListener('click', () => mostrarFormularioUsuario(realizarPeticion));
}

// ==========================================
// CONSULTAR USUARIOS
// ==========================================

async function consultarUsuarios(realizarPeticion) {

    const tabla = document.getElementById('tablaUsuarios');
    const total = document.getElementById('totalUsuariosTabla');

    if (!tabla || !total) return;

    tabla.innerHTML = `
        <tr>
            <td colspan="6" class="tabla-cargando">
                Cargando usuarios...
            </td>
        </tr>
    `;

    try {

        const respuesta = await realizarPeticion('/usuarios');

        listaUsuarios = Array.isArray(respuesta.datos)
            ? respuesta.datos
            : [];

        mostrarUsuarios(listaUsuarios);

    } catch (error) {

        console.error('Error al consultar usuarios:', error);

        tabla.innerHTML = `
            <tr>
                <td colspan="6" class="tabla-error">
                    No se pudieron cargar los usuarios.
                    <br>
                    ${escaparHTML(error.message)}
                </td>
            </tr>
        `;

        total.textContent = 'Error al consultar los registros';
    }
}

// ==========================================
// MOSTRAR USUARIOS
// ==========================================

function mostrarUsuarios(usuarios) {

    const tabla = document.getElementById('tablaUsuarios');
    const total = document.getElementById('totalUsuariosTabla');

    if (!tabla || !total) return;

    if (usuarios.length === 0) {

        tabla.innerHTML = `
            <tr>
                <td colspan="6" class="tabla-vacia">
                    No se encontraron usuarios.
                </td>
            </tr>
        `;

        total.textContent = '0 usuarios encontrados';

        return;
    }

    tabla.innerHTML = usuarios.map(usuario => {

        const nombreCompleto = `
            ${usuario.nombres || ''}
            ${usuario.apellidos || ''}
        `.trim();

        const inicial = nombreCompleto.charAt(0).toUpperCase();

        const rol = nombresRoles[Number(usuario.rol_id)] || 'Sin rol';

        const activo = Number(usuario.activo) === 1;

        return `

            <tr>

                <td>
                    <div class="usuario-tabla">

                        <div class="avatar-tabla">
                            ${escaparHTML(inicial)}
                        </div>

                        <div>
                            <strong>${escaparHTML(nombreCompleto)}</strong>
                            <small>ID: ${escaparHTML(usuario.id)}</small>
                        </div>

                    </div>
                </td>

                <td>${escaparHTML(usuario.correo)}</td>

                <td>${escaparHTML(usuario.telefono || 'No registrado')}</td>

                <td>
                    <span class="etiqueta-rol rol-${Number(usuario.rol_id)}">
                        ${escaparHTML(rol)}
                    </span>
                </td>

                <td>
                    <span class="estado-usuario ${activo ? 'activo' : 'inactivo'}">
                        ${activo ? 'Activo' : 'Inactivo'}
                    </span>
                </td>

                <td>${escaparHTML(formatearFecha(usuario.fecha_creacion))}</td>

            </tr>

        `;

    }).join('');

    total.textContent = `Mostrando ${usuarios.length} de ${listaUsuarios.length} usuarios`;
}

// ==========================================
// FORMULARIO DE REGISTRO
// ==========================================

function mostrarFormularioUsuario(realizarPeticion) {

    if (document.getElementById('ventanaUsuario')) return;

    const ventana = document.createElement('div');

    ventana.id = 'ventanaUsuario';
    ventana.className = 'fondo-modal';

    ventana.innerHTML = `

        <div class="modal-usuario">

            <div class="encabezado-modal">

                <div>
                    <h2>Registrar usuario</h2>
                    <p>Completa los datos del nuevo integrante.</p>
                </div>

                <button type="button" class="boton-cerrar-modal" id="cerrarModalUsuario">
                    ×
                </button>

            </div>

            <form id="formularioUsuario">

                <div class="rejilla-formulario">

                    <div class="grupo-formulario">
                        <label for="nombresUsuario">Nombres</label>

                        <input
                            type="text"
                            id="nombresUsuario"
                            name="nombres"
                            placeholder="Ingrese los nombres"
                            required
                            maxlength="100"
                        >
                    </div>

                    <div class="grupo-formulario">
                        <label for="apellidosUsuario">Apellidos</label>

                        <input
                            type="text"
                            id="apellidosUsuario"
                            name="apellidos"
                            placeholder="Ingrese los apellidos"
                            required
                            maxlength="100"
                        >
                    </div>

                    <div class="grupo-formulario">
                        <label for="correoUsuario">Correo electrónico</label>

                        <input
                            type="email"
                            id="correoUsuario"
                            name="correo"
                            placeholder="ejemplo@correo.com"
                            required
                        >
                    </div>

                    <div class="grupo-formulario">
                        <label for="telefonoUsuario">Teléfono</label>

                        <input
                            type="tel"
                            id="telefonoUsuario"
                            name="telefono"
                            placeholder="Ingrese el teléfono"
                        >
                    </div>

                    <div class="grupo-formulario">
                        <label for="claveUsuario">Contraseña</label>

                        <input
                            type="password"
                            id="claveUsuario"
                            name="clave"
                            placeholder="Ingrese una contraseña"
                            required
                            minlength="6"
                        >
                    </div>

                    <div class="grupo-formulario">
                        <label for="rolUsuario">Rol del usuario</label>

                        <select id="rolUsuario" name="rol_id" required>
                            <option value="">Seleccionar rol</option>
                            <option value="1">Administrador</option>
                            <option value="2">Mozo</option>
                            <option value="3">Cocina</option>
                        </select>
                    </div>

                </div>

                <div id="mensajeFormularioUsuario" class="mensaje-formulario"></div>

                <div class="acciones-modal">

                    <button type="button" class="boton-secundario" id="cancelarUsuario">
                        Cancelar
                    </button>

                    <button type="submit" class="boton-principal" id="guardarUsuario">
                        Registrar usuario
                    </button>

                </div>

            </form>

        </div>

    `;

    document.body.appendChild(ventana);

    const formulario = document.getElementById('formularioUsuario');
    const botonGuardar = document.getElementById('guardarUsuario');
    const mensaje = document.getElementById('mensajeFormularioUsuario');

    function cerrarModal() {
        ventana.remove();
    }

    document.getElementById('cerrarModalUsuario')
        .addEventListener('click', cerrarModal);

    document.getElementById('cancelarUsuario')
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

        botonGuardar.disabled = true;
        botonGuardar.textContent = 'Registrando...';

        const datosUsuario = {

            nombres: formulario.elements.nombres.value.trim(),
            apellidos: formulario.elements.apellidos.value.trim(),
            correo: formulario.elements.correo.value.trim(),
            clave: formulario.elements.clave.value,
            telefono: formulario.elements.telefono.value.trim(),
            rol_id: Number(formulario.elements.rol_id.value)

        };

        try {

            await realizarPeticion('/usuarios', {
                method: 'POST',
                body: JSON.stringify(datosUsuario)
            });

            mensaje.textContent = 'Usuario registrado correctamente.';
            mensaje.classList.add('exito');

            await consultarUsuarios(realizarPeticion);

            setTimeout(cerrarModal, 900);

        } catch (error) {

            mensaje.textContent = error.message || 'No se pudo registrar el usuario.';
            mensaje.classList.add('error');

            botonGuardar.disabled = false;
            botonGuardar.textContent = 'Registrar usuario';

        }
    });

    document.getElementById('nombresUsuario').focus();
}