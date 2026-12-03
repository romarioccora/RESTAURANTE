document.addEventListener('DOMContentLoaded', async () => {
    if (!exigirSesion([1, 2])) return;
    document.getElementById('userName').textContent = usuarioActual().nombres || 'Personal';
    document.getElementById('logout').onclick = cerrarSesion;
    const box = document.getElementById('orders');
    const search = document.getElementById('orderSearch');
    let groups = [];

    function imagePath(value) {
        if (!value) return '';
        const path = String(value).trim();
        if (/^(https?:|data:image\/)/i.test(path)) return path;
        if (path.startsWith('/')) return path;
        if (path.startsWith('img/')) return `/${path}`;
        return `/img/${path}`;
    }

    function draw() {
        const term = (search?.value || '').trim().toLocaleLowerCase('es');
        const filtered = groups.filter(p => `${p.codigo || ''} ${p.pedido_id || ''} ${p.mesa || ''} ${p.items.map(i => i.producto || '').join(' ')}`.toLocaleLowerCase('es').includes(term));
        box.innerHTML = filtered.map(p => `<article class="card order-card">
            <div class="order-top"><h3>Pedido ${escapar(p.codigo || '#' + p.pedido_id)}</h3><span class="status listo">Listo</span></div>
            <p class="muted">📍 ${escapar(p.mesa || 'Mesa')}</p>
            <ul class="order-items staff-order-items">${p.items.map(i => {
                const img = imagePath(i.imagen_url || i.imagen || i.producto_imagen);
                return `<li class="staff-order-item">${img ? `<img src="${escapar(img)}" alt="" loading="lazy" onerror="this.remove()">` : ''}<span>${i.cantidad} × ${escapar(i.producto)} ${i.notas ? `— ${escapar(i.notas)}` : ''}</span></li>`;
            }).join('')}</ul>
            <button class="btn" data-deliver="${p.pedido_id}">Confirmar entrega</button>
        </article>`).join('') || '<div class="card empty">No hay pedidos que coincidan con la búsqueda.</div>';
    }

    async function load() {
        try {
            const rows = datosDe(await realizarPeticion('/mozo'));
            document.getElementById('stats').innerHTML = `<div class="card"><span class="kpi-label">Pedidos listos</span><div class="kpi">${rows.length}</div></div>`;
            groups = Object.values(rows.reduce((a, x) => { const id = x.pedido_id; a[id] ??= { ...x, items: [] }; a[id].items.push(x); return a; }, {}));
            draw();
        } catch (e) { box.innerHTML = `<div class="card notice">${escapar(e.message)}</div>`; }
    }

    box.onclick = async e => {
        const id = e.target.closest('[data-deliver]')?.dataset.deliver;
        if (!id || !confirm('¿Confirmas que el pedido fue entregado?')) return;
        try { await realizarPeticion(`/mozo/${id}/entregar`, { method: 'PATCH' }); avisar('Pedido entregado'); load(); }
        catch (err) { avisar(err.message); }
    };
    search?.addEventListener('input', draw);
    document.getElementById('refresh').onclick = load;
    load(); setInterval(load, 20000);
});
