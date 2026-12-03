document.addEventListener('DOMContentLoaded', () => {
    const cartId = localStorage.getItem('cartId');
    const token = localStorage.getItem('qrToken');
    const summary = document.getElementById('summary');
    const payButton = document.getElementById('pay');
    let total = 0;

    document.getElementById('logout').hidden = true;

    async function load() {
        if (!cartId || !token) {
            summary.textContent = 'No encontramos tu carrito. Escanea nuevamente el QR de tu mesa.';
            payButton.disabled = true;
            return;
        }
        try {
            const response = await realizarPeticion(`/carritos/${cartId}`);
            const cart = response.datos || response;
            total = Number(cart.total || 0);
            summary.innerHTML = (cart.productos || []).map(product => `
                <div class="total-line">
                    <span>${Number(product.cantidad)} × ${escapar(product.nombre || product.producto)}</span>
                    <b>${dinero(Number(product.precio) * Number(product.cantidad))}</b>
                </div>
            `).join('') + `<div class="total-line grand"><span>Total</span><b>${dinero(total)}</b></div>`;
            if (!cart.productos?.length || total <= 0) payButton.disabled = true;
        } catch (error) {
            summary.textContent = error.message;
            payButton.disabled = true;
        }
    }

    payButton.addEventListener('click', async () => {
        if (!total || !cartId || !token) return;
        const method = document.getElementById('method').value;
        if (!['yape', 'plin', 'tarjeta'].includes(method)) {
            avisar('Selecciona un método de pago válido.');
            return;
        }
        payButton.disabled = true;
        payButton.textContent = 'Procesando pago simulado…';
        try {
            const response = await realizarPeticion('/pedidos/publico', {
                method: 'POST',
                body: JSON.stringify({
                    token,
                    notas: document.getElementById('notes').value.trim(),
                    metodo: method
                })
            });
            const order = response.datos || {};
            localStorage.removeItem('cartId');
            localStorage.removeItem('sessionId');

            document.querySelector('main').innerHTML = `
                <section class="card" style="max-width:650px;margin:40px auto;text-align:center;padding:38px">
                    <div style="font-size:58px">✅</div>
                    <span class="status pagado">Pago simulado exitosamente</span>
                    <h1>¡Pedido enviado a cocina!</h1>
                    <p class="muted">El pago de demostración fue aprobado y la cocina ya recibió tu pedido.</p>
                    <h2>${escapar(order.codigo || `Pedido #${order.id || ''}`)}</h2>
                    <p>Total: <b>${dinero(order.total || total)}</b></p>
                    <p>Método: <b>${escapar(method.toUpperCase())}</b></p>
                    <p><span class="status confirmado">En espera de preparación</span></p>
                    <a class="btn" href="menu.html?token=${encodeURIComponent(token)}">Volver al menú</a>
                </section>`;
        } catch (error) {
            avisar(error.message);
            payButton.disabled = false;
            payButton.textContent = 'Simular pago y enviar pedido';
        }
    });

    payButton.textContent = 'Simular pago y enviar pedido';
    load();
});
