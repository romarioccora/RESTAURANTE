document.addEventListener('DOMContentLoaded', () => {
    const id = localStorage.getItem('cartId');
    const token = localStorage.getItem('qrToken');
    const box = document.getElementById('cartItems');
    const checkout = document.getElementById('checkout');
    const logout = document.getElementById('logout');
    const backMenu = document.getElementById('backMenu');
    let cartData = null;
    let busy = false;

    if (logout) logout.hidden = true;
    if (backMenu) backMenu.href = `menu.html?token=${encodeURIComponent(token || '')}`;
    document.getElementById('continueShopping')?.setAttribute('href', backMenu?.href || 'menu.html');
    document.getElementById('summaryBack')?.setAttribute('href', backMenu?.href || 'menu.html');

    const money = value => dinero(value);
    const getPayload = response => response?.datos ?? response?.data ?? response ?? {};

    function updateSummary(data) {
        const products = Array.isArray(data?.productos) ? data.productos : [];
        const units = products.reduce((sum, item) => sum + Number(item.cantidad || 0), 0);
        const total = Number(data?.total || 0);
        document.getElementById('count').textContent = `${products.length} ${products.length === 1 ? 'producto' : 'productos'}`;
        document.getElementById('summaryUnits').textContent = units;
        document.getElementById('subtotal').textContent = money(total);
        document.getElementById('total').textContent = money(total);
        if (checkout) checkout.disabled = products.length === 0 || busy;
    }

    function renderProducts(products) {
        if (!products.length) {
            box.className = 'cart-items';
            box.innerHTML = `<div class="cart-empty"><div class="empty-bag">🛒</div><h3>Tu carrito está vacío</h3><p>Aún no agregaste productos. Explora nuestra carta y encuentra algo delicioso.</p><a class="empty-action" href="${backMenu?.href || 'menu.html'}">Explorar el menú</a></div>`;
            return;
        }
        box.className = 'cart-items';
        box.innerHTML = products.map(product => {
            const productId = Number(product.producto_id ?? product.id);
            const quantity = Number(product.cantidad || 1);
            const price = Number(product.precio || 0);
            const image = product.imagen_url || product.imagen;
            let imageUrl = '';
            if (image) {
                const raw = String(image).trim();
                if (/^https?:\/\//i.test(raw) || raw.startsWith('data:image/')) imageUrl = raw;
                else imageUrl = raw.startsWith('/') ? raw : `/${raw.replace(/^\.\//, '')}`;
            }
            const imageMarkup = imageUrl
                ? `<img src="${escapar(imageUrl)}" alt="${escapar(product.nombre || 'Producto')}" onerror="this.style.display='none';this.nextElementSibling.hidden=false"><span class="cart-product-emoji" hidden>🍽️</span>`
                : `<span class="cart-product-emoji">🍽️</span>`;
            return `<article class="cart-product" data-product="${productId}">
                <div class="cart-product-image">${imageMarkup}</div>
                <div class="cart-product-info"><h3>${escapar(product.nombre || product.producto || 'Producto')}</h3><p>${money(price)} <span>por unidad</span></p>
                    <div class="cart-product-controls"><button type="button" class="quantity-control" data-action="minus" data-product="${productId}" aria-label="Reducir cantidad">−</button><b class="quantity-value">${quantity}</b><button type="button" class="quantity-control" data-action="plus" data-product="${productId}" aria-label="Aumentar cantidad">+</button><button type="button" class="remove-product" data-action="remove" data-product="${productId}">Quitar</button></div>
                </div><div class="cart-product-price"><strong>${money(price * quantity)}</strong></div>
            </article>`;
        }).join('');
    }

    async function load() {
        if (!id) {
            box.className = 'cart-items';
            box.innerHTML = `<div class="cart-empty"><div class="empty-bag">🛒</div><h3>No encontramos tu carrito</h3><p>Vuelve a ingresar escaneando el código QR de tu mesa.</p><a class="empty-action" href="../index.html">Volver al inicio</a></div>`;
            updateSummary({ productos: [], total: 0 });
            return;
        }
        try {
            const response = await realizarPeticion(`/carritos/${encodeURIComponent(id)}`);
            cartData = getPayload(response);
            const products = Array.isArray(cartData.productos) ? cartData.productos : [];
            renderProducts(products);
            updateSummary(cartData);
        } catch (error) {
            box.className = 'cart-items';
            box.innerHTML = `<div class="notice">${escapar(error.message || 'No se pudo cargar el carrito.')}</div>`;
            updateSummary({ productos: [], total: 0 });
        }
    }

    box?.addEventListener('click', async event => {
        const button = event.target.closest('[data-action][data-product]');
        if (!button || busy) return;
        const productId = button.dataset.product;
        const action = button.dataset.action;
        const product = cartData?.productos?.find(item => String(item.producto_id ?? item.id) === String(productId));
        if (!product) return;
        const current = Number(product.cantidad || 1);
        busy = true;
        updateSummary(cartData || {});
        try {
            if (action === 'remove' || (action === 'minus' && current <= 1)) {
                await realizarPeticion(`/carritos/${encodeURIComponent(id)}/productos/${encodeURIComponent(productId)}`, { method: 'DELETE' });
            } else {
                const next = action === 'plus' ? current + 1 : current - 1;
                await realizarPeticion(`/carritos/${encodeURIComponent(id)}/productos/${encodeURIComponent(productId)}`, {
                    method: 'PUT', body: JSON.stringify({ cantidad: next })
                });
            }
            await load();
        } catch (error) {
            avisar(error.message || 'No se pudo actualizar el producto.');
        } finally {
            busy = false;
            updateSummary(cartData || {});
        }
    });

    checkout?.addEventListener('click', () => {
        if (!cartData?.productos?.length) {
            avisar('Agrega productos antes de continuar.');
            return;
        }
        location.href = `pago.html?token=${encodeURIComponent(token || '')}`;
    });

    load();
});
