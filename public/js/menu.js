
document.addEventListener('DOMContentLoaded', async () => {

    // ========================================
    // VARIABLES PRINCIPALES
    // ========================================

    const params = new URLSearchParams(location.search);

    let token = params.get('token');

    const pathToken = location.pathname.match(
        /\/menu\/mesa\/([^/]+)/
    );

    if (!token && pathToken) {
        token = decodeURIComponent(pathToken[1]);
    }

    let menu = [];
    let categories = [];
    let cartId = null;
    let active = 'all';

    const productsBox = document.getElementById('products');
    const notice = document.getElementById('menuNotice');
    const categoriesBox = document.getElementById('categories');
    const searchInput = document.getElementById('menuSearch');
    const floatingCartCount = document.getElementById('floatingCartCount');
    const floatingCart = document.getElementById('floatingCart');
    let searchTerm = '';

    const tableLabel = document.getElementById('tableLabel');
    const cartLink = document.getElementById('cartLink');
    const cartCount = document.getElementById('cartCount');
    const logout = document.getElementById('logout');

    // AURA
    const assistantBox = document.getElementById('assistantBox');
    const assistantForm = document.getElementById('assistantForm');
    const assistantInput = document.getElementById('assistantInput');
    const assistantMessages = document.getElementById('assistantMessages');

    const btnMinimize = document.getElementById('minimizeAssistant');
    const btnOpen = document.getElementById('openAssistant');

    const history = [];

    if (!productsBox || !notice) {
        console.error('No se encontraron los elementos del menú.');
        return;
    }

    // ========================================
    // NORMALIZAR RUTAS DE IMAGENES
    // ========================================

    function obtenerRutaImagen(imagen) {

        if (!imagen) return null;

        const ruta = String(imagen).trim();

        if (!ruta) return null;

        // Imagen Base64
        if (ruta.startsWith('data:image/')) {
            return ruta;
        }

        // Imagen almacenada como URL completa
        if (/^https?:\/\//i.test(ruta)) {
            return ruta;
        }

        // Evitar rutas peligrosas
        if (/^(javascript:|vbscript:)/i.test(ruta)) {
            return null;
        }

        // Normalizar separadores de Windows
        const limpia = ruta.replace(/\\/g, '/');

        // Ruta absoluta del servidor
        if (limpia.startsWith('/')) {
            return limpia;
        }

        // Ruta guardada como img/archivo.jpg
        if (limpia.startsWith('img/')) {
            return `/${limpia}`;
        }

        // Ruta relativa que contiene una carpeta
        if (limpia.includes('/')) {
            return `/${limpia}`;
        }

        // Solo nombre del archivo
        return `/img/${limpia}`;
    }

    // ========================================
    // VALIDAR TOKEN QR
    // ========================================

    if (!token) {

        notice.hidden = false;
        notice.textContent =
            'Escanea el código QR de tu mesa para consultar el menú.';

        productsBox.innerHTML = `
            <div class="card empty">
                No se puede iniciar un pedido sin el código QR de una mesa.
            </div>
        `;

        assistantBox?.remove();
        btnOpen?.remove();

        return;
    }

    localStorage.setItem('qrToken', token);

    // ========================================
    // CARGAR MENU Y SESION
    // ========================================

    try {

        notice.textContent = 'Cargando menú de tu mesa...';

        const response = await realizarPeticion(
            `/qr/menu/${encodeURIComponent(token)}`
        );

        const data = response.datos;

        if (!data || !data.mesa) {
            throw new Error('No se pudo identificar la mesa.');
        }

        if (data.mesa.estado === 'inactiva') {
            throw new Error('Esta mesa no está disponible.');
        }

        // PRODUCTOS Y CATEGORIAS
        menu = Array.isArray(data.productos)
            ? data.productos
            : [];

        categories = Array.isArray(data.categorias)
            ? data.categorias
            : [];

        if (tableLabel) {
            tableLabel.textContent =
                `Atención para ${data.mesa.nombre || data.mesa.codigo}`;
        }

        notice.hidden = true;

        // ========================================
        // CREAR O RECUPERAR SESION
        // ========================================

        const sessionResponse = await realizarPeticion('/sesiones', {
            method: 'POST',
            body: JSON.stringify({ token })
        });

        const session = sessionResponse.datos?.sesion ||
            sessionResponse.datos;

        if (!session?.id) {
            throw new Error('No se pudo iniciar la sesión de la mesa.');
        }

        localStorage.setItem('sessionId', session.id);

        // ========================================
        // CREAR O RECUPERAR CARRITO
        // ========================================

        const cartResponse = await realizarPeticion(
            `/carritos/sesion/${encodeURIComponent(session.id)}`,
            {
                method: 'POST'
            }
        );

        const cartData = cartResponse.datos || {};

        cartId = cartData.carrito?.id || cartData.id;

        if (!cartId) {
            throw new Error('No se pudo iniciar el carrito de esta mesa.');
        }

        localStorage.setItem('cartId', cartId);

        // ========================================
        // MOSTRAR MENU
        // ========================================

        drawCategories();
        drawProducts();

        const cartUrl = `carrito.html?token=${encodeURIComponent(token)}`;
        if (cartLink) cartLink.href = cartUrl;
        if (floatingCart) floatingCart.href = cartUrl;

        if (logout) {
            logout.hidden = true;
        }

        // Aura permanece cerrada hasta que el cliente decida abrirla.
        assistantBox?.classList.add('minimized');
        btnOpen?.classList.add('visible');

        await updateCartCount();

        console.log('Menú cargado correctamente.');
        console.log('Productos encontrados:', menu.length);

    } catch (error) {

        notice.hidden = false;
        notice.textContent = error.message;

        productsBox.innerHTML = `
            <div class="card empty">
                ${escapar(error.message)}
            </div>
        `;

        assistantBox?.remove();
        btnOpen?.remove();

        console.error('Error al cargar menú:', error);

        return;
    }

    // ========================================
    // DIBUJAR CATEGORIAS
    // ========================================

    function drawCategories() {
        if (!categoriesBox) return;
        const fixedTabs = [
            { key: 'menu-dia', label: 'Menú del día' },
            { key: 'principales', label: 'Platos principales' },
            { key: 'bebidas', label: 'Bebidas' },
            { key: 'postres', label: 'Postres' }
        ];
        categoriesBox.innerHTML = fixedTabs.map(tab => `
            <button type="button" class="category-chip category-${tab.key} ${active === tab.key ? 'active' : ''}"
                data-cat="${tab.key}" aria-pressed="${active === tab.key}">
                <span class="category-dot"></span>${tab.label}
            </button>
        `).join('');
    }

    // ========================================
    // DIBUJAR PRODUCTOS E IMAGENES AUTOMATICAS
    // ========================================

    function drawProducts() {

        const normalize = value => String(value || '')
            .toLocaleLowerCase('es')
            .normalize('NFD')
            .replace(/[\u0300-\u036f]/g, '')
            .trim();

        const rows = menu.filter(product => {
            const category = categories.find(item => String(item.id) === String(product.categoria_id));
            const categoryName = product.categoria_nombre || product.categoria || category?.nombre || product.nombre_categoria || '';
            let categoryText = normalize(categoryName)
                .replace(/platos principales/g, 'plato principal')
                .replace(/bebidas/g, 'bebida')
                .replace(/postres/g, 'postre');
            const marcadoMenuDia = [product.menu_del_dia, product.es_menu_dia, product.destacado_menu]
                .some(value => value === true || value === 1 || value === '1' || value === 'true');
            const menuDia = marcadoMenuDia || normalize(product.tipo_menu) === 'menu_dia' || categoryText.includes('menu del dia');
            let matchesCategory = active === 'all';
            if (active === 'menu-dia') matchesCategory = menuDia;
            if (active === 'principales') matchesCategory = categoryText.includes('plato principal');
            if (active === 'bebidas') matchesCategory = categoryText.includes('bebida');
            if (active === 'postres') matchesCategory = categoryText.includes('postre');

            const text = normalize(`${product.nombre || ''} ${product.descripcion || ''} ${categoryName}`);
            return matchesCategory && text.includes(normalize(searchTerm));
        });

        productsBox.innerHTML = rows.map(product => {

            const rutaImagen = obtenerRutaImagen(
                product.imagen_url
            );

            const imagen = rutaImagen
                ? `

                    <img
                        src="${escapar(rutaImagen)}"
                        alt="${escapar(product.nombre)}"
                        loading="lazy"
                        onerror="
                            this.onerror=null;
                            this.style.display='none';
                            this.nextElementSibling.hidden=false;
                        ">

                    <span
                        class="product-placeholder"
                        hidden>
                        🍽️
                    </span>

                `
                : `

                    <span class="product-placeholder">
                        🍽️
                    </span>

                `;

            return `

                <article class="card product-card">

                    <div class="product-img">

                        ${imagen}

                    </div>

                    <div class="product-body">

                        <span class="product-category-tag category-tag-${(() => {
                            const name = String(product.categoria_nombre || product.categoria || categories.find(c => String(c.id) === String(product.categoria_id))?.nombre || product.nombre_categoria || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
                            if (name.includes('bebida')) return 'bebidas';
                            if (name.includes('postre')) return 'postres';
                            if (name.includes('menu del dia')) return 'menu-dia';
                            return 'principales';
                        })()}">${escapar(product.categoria_nombre || product.categoria || categories.find(c => String(c.id) === String(product.categoria_id))?.nombre || product.nombre_categoria || 'Producto')}</span>

                        <h3>
                            ${escapar(product.nombre)}
                        </h3>

                        <p class="muted">
                            ${escapar(
                                product.descripcion ||
                                'Preparado al momento'
                            )}
                        </p>

                        <div class="order-top">

                            <span class="price">
                                ${dinero(product.precio)}
                            </span>

                            <div class="product-add">

                                <input
                                    type="number"
                                    min="1"
                                    max="30"
                                    value="1"
                                    aria-label="Cantidad de ${escapar(product.nombre)}"
                                    data-qty="${Number(product.id)}">

                                <button
                                    type="button"
                                    class="btn"
                                    data-add="${Number(product.id)}">

                                    <span>＋</span> Agregar

                                </button>

                            </div>

                        </div>

                    </div>

                </article>

            `;

        }).join('') || `

            <div class="card empty">
                No hay productos disponibles en esta categoría.
            </div>

        `;
    }

    // ========================================
    // CAMBIAR CATEGORIAS
    // ========================================

    searchInput?.addEventListener('input', () => {
        searchTerm = searchInput.value.trim().toLocaleLowerCase('es');
        drawProducts();
    });

    categoriesBox?.addEventListener('click', event => {

        const button = event.target.closest('[data-cat]');

        if (!button) return;

        active = button.dataset.cat;

        drawCategories();
        drawProducts();

    });

    // ========================================
    // AGREGAR PRODUCTOS AL CARRITO
    // ========================================

    productsBox.addEventListener('click', async event => {

        const button = event.target.closest('[data-add]');

        if (!button) return;

        const productId = Number(button.dataset.add);

        const quantityInput = productsBox.querySelector(
            `[data-qty="${productId}"]`
        );

        const quantity = Math.max(
            1,
            Math.min(30, Number(quantityInput?.value) || 1)
        );

        button.disabled = true;
        button.textContent = 'Agregando...';

        try {

            await realizarPeticion(
                `/carritos/${encodeURIComponent(cartId)}/productos`,
                {
                    method: 'POST',
                    body: JSON.stringify({
                        producto_id: productId,
                        cantidad: quantity
                    })
                }
            );

            await updateCartCount();

            avisar('¡Producto agregado al carrito!');

            if (quantityInput) {
                quantityInput.value = 1;
            }

        } catch (error) {

            avisar(error.message);

        } finally {

            button.disabled = false;
            button.innerHTML = '<span>＋</span> Agregar';

        }

    });

    // ========================================
    // ACTUALIZAR CONTADOR DEL CARRITO
    // ========================================

    async function updateCartCount() {

        try {

            const response = await realizarPeticion(
                `/carritos/${encodeURIComponent(cartId)}`
            );

            // El endpoint devuelve { carrito, productos, cantidad_productos, total }.
            // Antes se tomaba solamente response.datos.carrito (la fila de BD),
            // que no contiene cantidad_productos y por eso siempre mostraba 0.
            const cart = response?.datos || response?.data || response || {};
            const total = Number(
                cart.cantidad_productos ??
                cart.cantidad_total ??
                cart.total_cantidad ??
                (Array.isArray(cart.productos)
                    ? cart.productos.reduce((sum, item) => sum + Number(item.cantidad || 0), 0)
                    : 0)
            );
            if (cartCount) cartCount.textContent = String(total);
            if (floatingCartCount) floatingCartCount.textContent = String(total);
            cartLink?.classList.toggle('has-items', total > 0);
            floatingCart?.classList.toggle('has-items', total > 0);

        } catch (error) {

            console.error(
                'Error al actualizar el contador:',
                error
            );

        }

    }

    // ========================================
    // ASISTENTE VIRTUAL AURA
    // ========================================

    function addAssistantMessage(text, role) {

        if (!assistantMessages) return;

        const message = document.createElement('p');

        message.className = `assistant-message ${role}`;

        message.textContent = text;

        assistantMessages.appendChild(message);

        assistantMessages.scrollTop =
            assistantMessages.scrollHeight;

    }

    // ========================================
    // ENVIAR MENSAJE A AURA
    // ========================================

    assistantForm?.addEventListener('submit', async event => {

        event.preventDefault();

        const message = assistantInput.value.trim();

        if (!message) return;

        const button = assistantForm.querySelector('button');

        if (button.disabled) return;

        assistantInput.value = '';

        addAssistantMessage(message, 'user');

        button.disabled = true;
        button.textContent = '...';

        try {

            const response = await realizarPeticion(
                '/asistente/consultar',
                {
                    method: 'POST',
                    body: JSON.stringify({
                        mensaje: message,
                        historial: history.slice(-8)
                    })
                }
            );

            const answer =
                response.datos?.respuesta ||
                'No pude generar una respuesta.';

            addAssistantMessage(answer, 'bot');

            history.push(
                { role: 'user', content: message },
                { role: 'assistant', content: answer }
            );

            if (history.length > 8) {
                history.splice(0, history.length - 8);
            }

        } catch (error) {

            addAssistantMessage(
                `No pude responder en este momento: ${error.message}`,
                'bot'
            );

        } finally {

            button.disabled = false;
            button.textContent = 'Enviar';

            assistantInput.focus();

        }

    });

    // ========================================
    // MINIMIZAR AURA
    // ========================================

    btnMinimize?.addEventListener('click', () => {

        assistantBox?.classList.add('minimized');

        btnOpen?.classList.add('visible');

    });

    // ========================================
    // ABRIR AURA
    // ========================================

    btnOpen?.addEventListener('click', () => {

        assistantBox?.classList.remove('minimized');

        btnOpen?.classList.remove('visible');

        assistantInput?.focus();

    });



});
