
const pool = require('../config/database');
const crypto = require('crypto');

// LISTAR TODOS LOS PEDIDOS
async function obtenerPedidos() {
    const [pedidos] = await pool.query(
        'SELECT * FROM pedidos ORDER BY id'
    );

    return pedidos;
}

// BUSCAR PEDIDO POR ID
async function buscarPedidoPorId(id) {
    const [pedidos] = await pool.query(
        'SELECT * FROM pedidos WHERE id = ?',
        [id]
    );

    return pedidos[0];
}

// CONVERTIR PRECIO A CENTIMOS PARA EVITAR ERRORES DECIMALES
function convertirCentimos(valor) {
    const partes = String(valor).split('.');
    const enteros = Number(partes[0]);
    const decimales = Number((partes[1] || '').padEnd(2, '0').slice(0, 2));

    return enteros * 100 + decimales;
}

// REGISTRAR PEDIDO CON SUS PRODUCTOS (ADMINISTRADOR Y MESERO)
async function registrarPedido(pedido) {
    const {
        token,
        cliente_id,
        usuario_id,
        notas,
        productos
    } = pedido;

    if (!token || typeof token !== 'string' || !token.trim()) {
        throw new Error('Token QR no válido');
    }

    if (!Array.isArray(productos) || productos.length === 0) {
        throw new Error('El pedido debe contener al menos un producto');
    }

    const conexion = await pool.getConnection();

    try {
        await conexion.beginTransaction();

        const [mesas] = await conexion.query(
            `SELECT id
             FROM mesas
             WHERE codigo_qr = ?
             LIMIT 1`,
            [token.trim()]
        );

        if (mesas.length === 0) {
            throw new Error('Token QR inválido o mesa no encontrada');
        }

        const mesa_id = mesas[0].id;
        const productosValidados = [];

        for (const producto of productos) {
            const producto_id = Number(producto.producto_id);
            const cantidad = Number(producto.cantidad);

            if (!Number.isInteger(producto_id) || producto_id <= 0) {
                throw new Error('Producto no válido');
            }

            if (!Number.isInteger(cantidad) || cantidad <= 0 || cantidad > 65535) {
                throw new Error('Cantidad de producto no válida');
            }

            const [resultado] = await conexion.query(
                `SELECT id, precio
                 FROM productos
                 WHERE id = ? AND disponible = 1`,
                [producto_id]
            );

            if (resultado.length === 0) {
                throw new Error(
                    `Producto ${producto_id} no encontrado o no disponible`
                );
            }

            productosValidados.push({
                producto_id,
                cantidad,
                precio_unitario: Number(resultado[0].precio)
            });
        }

        const codigo = `PED-${Date.now()}-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;

        const [pedidoRegistrado] = await conexion.query(
            `INSERT INTO pedidos
            (codigo, mesa_id, cliente_id, usuario_id, notas)
            VALUES (?, ?, ?, ?, ?)`,
            [
                codigo,
                mesa_id,
                cliente_id || null,
                usuario_id || null,
                notas || null
            ]
        );

        const pedido_id = pedidoRegistrado.insertId;

        for (const producto of productosValidados) {
            const subtotal = producto.cantidad * producto.precio_unitario;

            await conexion.query(
                `INSERT INTO detalle_pedidos
                (pedido_id, producto_id, cantidad, precio_unitario, subtotal)
                VALUES (?, ?, ?, ?, ?)`,
                [
                    pedido_id,
                    producto.producto_id,
                    producto.cantidad,
                    producto.precio_unitario,
                    subtotal
                ]
            );
        }

        const [totales] = await conexion.query(
            `SELECT COALESCE(SUM(subtotal), 0) AS subtotal
             FROM detalle_pedidos
             WHERE pedido_id = ?`,
            [pedido_id]
        );

        const subtotalPedido = Number(totales[0].subtotal);

        await conexion.query(
            `UPDATE pedidos
             SET subtotal = ?,
                 total = ? - COALESCE(descuento, 0)
             WHERE id = ?`,
            [subtotalPedido, subtotalPedido, pedido_id]
        );

        await conexion.query(
            `UPDATE mesas
             SET estado = 'ocupada'
             WHERE id = ?`,
            [mesa_id]
        );

        await conexion.commit();

        return pedido_id;

    } catch (error) {
        await conexion.rollback();
        throw error;

    } finally {
        conexion.release();
    }
}

// REGISTRAR PEDIDO DESDE EL CARRITO QR
async function registrarPedidoDesdeCarrito(datos) {
    const { token, notas, metodo = 'yape' } = datos;
    if (!token || typeof token !== 'string' || !token.trim()) throw new Error('Token QR no válido');
    if (!['yape', 'plin', 'tarjeta'].includes(metodo)) throw new Error('Método de pago no válido');

    const conexion = await pool.getConnection();
    let transaccionIniciada = false;
    try {
        await conexion.beginTransaction();
        transaccionIniciada = true;

        const [mesas] = await conexion.query(
            `SELECT id FROM mesas WHERE codigo_qr = ? FOR UPDATE`, [token.trim()]
        );
        if (!mesas.length) throw new Error('Token QR inválido o mesa no encontrada');
        const mesa_id = mesas[0].id;

        const [sesiones] = await conexion.query(
            `SELECT id FROM sesiones_mesa WHERE mesa_id = ? AND estado = 'activa' ORDER BY id DESC LIMIT 1 FOR UPDATE`,
            [mesa_id]
        );
        if (!sesiones.length) throw new Error('La mesa no tiene una sesión activa');
        const sesion_id = sesiones[0].id;

        const [carritos] = await conexion.query(
            `SELECT id FROM carritos WHERE mesa_id = ? AND sesion_id = ? AND estado = 'activo' ORDER BY id DESC LIMIT 1 FOR UPDATE`,
            [mesa_id, sesion_id]
        );
        if (!carritos.length) throw new Error('No existe un carrito activo para la sesión de esta mesa');
        const carrito_id = carritos[0].id;

        const [productos] = await conexion.query(
            `SELECT dc.producto_id, dc.cantidad, dc.precio, p.disponible
             FROM detalle_carrito dc INNER JOIN productos p ON p.id = dc.producto_id
             WHERE dc.carrito_id = ? ORDER BY dc.id FOR UPDATE`, [carrito_id]
        );
        if (!productos.length) throw new Error('El carrito está vacío');

        let subtotalCentimos = 0;
        const productosValidados = productos.map(item => {
            const cantidad = Number(item.cantidad);
            if (!Number.isInteger(cantidad) || cantidad <= 0 || cantidad > 65535) throw new Error('Cantidad de producto no válida');
            if (!item.disponible) throw new Error(`El producto ${item.producto_id} ya no está disponible`);
            const precioCentimos = Math.round(Number(item.precio) * 100);
            if (!Number.isFinite(precioCentimos) || precioCentimos < 0) throw new Error('Precio de producto no válido');
            const linea = precioCentimos * cantidad;
            subtotalCentimos += linea;
            return { producto_id: item.producto_id, cantidad, precio: (precioCentimos / 100).toFixed(2), subtotal: (linea / 100).toFixed(2) };
        });
        if (subtotalCentimos <= 0) throw new Error('El total del pedido debe ser mayor a cero');

        const subtotal = (subtotalCentimos / 100).toFixed(2);
        const codigo = `PED-${Date.now()}-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;
        const [pedidoResult] = await conexion.query(
            `INSERT INTO pedidos (codigo, mesa_id, estado, subtotal, descuento, total, notas)
             VALUES (?, ?, 'confirmado', ?, 0.00, ?, ?)`,
            [codigo, mesa_id, subtotal, subtotal, notas || null]
        );
        const pedido_id = pedidoResult.insertId;

        for (const item of productosValidados) {
            await conexion.query(
                `INSERT INTO detalle_pedidos (pedido_id, producto_id, cantidad, precio_unitario, subtotal)
                 VALUES (?, ?, ?, ?, ?)`,
                [pedido_id, item.producto_id, item.cantidad, item.precio, item.subtotal]
            );
        }

        const [pagoResult] = await conexion.query(
            `INSERT INTO pagos (pedido_id, metodo, estado, monto, referencia, fecha_pago)
             VALUES (?, ?, 'pagado', ?, 'SIMULACION_AUTORIZADA', NOW())`,
            [pedido_id, metodo, subtotal]
        );

        const [carritoResult] = await conexion.query(
            `UPDATE carritos SET estado = 'procesado' WHERE id = ? AND estado = 'activo'`, [carrito_id]
        );
        if (carritoResult.affectedRows !== 1) throw new Error('El carrito ya fue procesado o dejó de estar activo');

        await conexion.query(`UPDATE mesas SET estado = 'ocupada' WHERE id = ?`, [mesa_id]);
        await conexion.commit();
        transaccionIniciada = false;
        return { id: pedido_id, codigo, mesa_id, sesion_id, carrito_id, pago_id: pagoResult.insertId,
            subtotal, total: subtotal, estado_pedido: 'confirmado', estado_pago: 'pagado', pago_simulado: true };
    } catch (error) {
        if (transaccionIniciada) await conexion.rollback();
        throw error;
    } finally { conexion.release(); }
}

// ACTUALIZAR ESTADO DEL PEDIDO
async function actualizarEstado(id, estado) {
    const permitidos = ['cancelado', 'confirmado'];
    if (!permitidos.includes(estado)) throw new Error('Estado no permitido desde esta ruta');
    if (estado === 'confirmado') {
        const [resultado] = await pool.query(
            `UPDATE pedidos p SET p.estado = 'confirmado'
             WHERE p.id = ? AND p.estado = 'pendiente'
             AND EXISTS (SELECT 1 FROM pagos pg WHERE pg.pedido_id = p.id AND pg.estado = 'pagado')`, [id]
        );
        return resultado.affectedRows;
    }
    const [resultado] = await pool.query(
        `UPDATE pedidos SET estado = 'cancelado' WHERE id = ? AND estado = 'pendiente'`, [id]
    );
    return resultado.affectedRows;
}

// ELIMINAR PEDIDO
async function eliminarPedido(id) {
    const [resultado] = await pool.query(
        'DELETE FROM pedidos WHERE id = ?',
        [id]
    );

    return resultado.affectedRows;
}

// EXPORTAR
module.exports = {
    obtenerPedidos,
    buscarPedidoPorId,
    registrarPedido,
    registrarPedidoDesdeCarrito,
    actualizarEstado,
    eliminarPedido
};
