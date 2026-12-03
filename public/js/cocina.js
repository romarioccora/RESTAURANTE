document.addEventListener('DOMContentLoaded', () => {
    if (!exigirSesion([1, 3])) return;
    document.getElementById('userName').textContent = usuarioActual().nombres || 'Cocina';
    document.getElementById('logout').onclick = cerrarSesion;
    const box = document.getElementById('orders');
    const search = document.getElementById('orderSearch');
    let all = [], filter = 'todos';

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
        const rows = all.filter(x => (filter === 'todos' || x.estado === filter) && `${x.codigo || ''} ${x.pedido_id || ''} ${x.mesa || ''} ${x.producto || ''}`.toLocaleLowerCase('es').includes(term));
        const groups = Object.values(rows.reduce((a, x) => { a[x.pedido_id] ??= { ...x, items: [] }; a[x.pedido_id].items.push(x); return a; }, {}));
        box.innerHTML = groups.map(p => `<article class="card order-card">
            <div class="order-top"><h3>Comanda ${escapar(p.codigo || '#' + p.pedido_id)}</h3><span class="status ${p.estado}">${escapar(String(p.estado || '').replace('_', ' '))}</span></div>
            <p class="muted">📍 ${escapar(p.mesa || 'Mesa')} · ${p.fecha_creacion ? new Date(p.fecha_creacion).toLocaleTimeString('es-PE', { hour: '2-digit', minute: '2-digit' }) : ''}</p>
            <ul class="order-items staff-order-items">${p.items.map(i => {
                const img = imagePath(i.imagen_url || i.imagen || i.producto_imagen);
                return `<li class="staff-order-item">${img ? `<img src="${escapar(img)}" alt="" loading="lazy" onerror="this.remove()">` : ''}<span><b>${i.cantidad} ×</b> ${escapar(i.producto)} ${i.nota_producto ? `<br><small>${escapar(i.nota_producto)}</small>` : ''}</span></li>`;
            }).join('')}</ul>
            ${p.estado === 'confirmado' ? `<button class="btn" data-state="en_preparacion" data-id="${p.pedido_id}">Iniciar preparación</button>` : p.estado === 'en_preparacion' ? `<button class="btn" data-state="listo" data-id="${p.pedido_id}">Marcar como listo ✓</button>` : '<span class="status listo">Completado</span>'}
        </article>`).join('') || '<div class="card empty">No hay comandas que coincidan con la búsqueda.</div>';
    }

    async function load() { try { all = datosDe(await realizarPeticion('/cocina')); draw(); } catch (e) { box.innerHTML = `<div class="card notice">${escapar(e.message)}</div>`; } }
    box.onclick = async e => {
        const id = e.target.closest('[data-id]')?.dataset.id;
        const state = e.target.closest('[data-state]')?.dataset.state;
        if (!id || !state) return;
        try { await realizarPeticion(`/cocina/${id}/estado`, { method: 'PATCH', body: JSON.stringify({ estado: state }) }); avisar('Estado actualizado'); load(); }
        catch (err) { avisar(err.message); }
    };
    document.querySelectorAll('.filter').forEach(b => b.onclick = () => { filter = b.dataset.filter; document.querySelectorAll('.filter').forEach(x => x.classList.toggle('active', x === b)); draw(); });
    search?.addEventListener('input', draw);
    document.getElementById('refresh').onclick = load;
    load(); setInterval(load, 15000);
});
