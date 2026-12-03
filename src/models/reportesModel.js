
const pool = require('../config/database');

// REPORTE DE VENTAS DEL DIA
async function obtenerVentasDelDia() {
    const [ventas] = await pool.query(`
        SELECT
            COUNT(DISTINCT p.id) AS total_pedidos,
            COALESCE(SUM(pg.monto), 0) AS total_ventas
        FROM pagos pg
        INNER JOIN pedidos p ON pg.pedido_id = p.id
        WHERE pg.estado = 'pagado'
        AND DATE(pg.fecha_pago) = CURDATE()
    `);

    return ventas[0];
}

// REPORTE DE VENTAS POR FECHA
async function obtenerVentasPorFecha(fechaInicio, fechaFin) {
    const [ventas] = await pool.query(`
        SELECT
            DATE(pg.fecha_pago) AS fecha,
            COUNT(DISTINCT p.id) AS total_pedidos,
            SUM(pg.monto) AS total_ventas
        FROM pagos pg
        INNER JOIN pedidos p ON pg.pedido_id = p.id
        WHERE pg.estado = 'pagado'
        AND pg.fecha_pago >= ?
        AND pg.fecha_pago < DATE_ADD(?, INTERVAL 1 DAY)
        GROUP BY DATE(pg.fecha_pago)
        ORDER BY fecha ASC
    `, [fechaInicio, fechaFin]);

    return ventas;
}

// REPORTE DE PRODUCTOS MAS VENDIDOS
async function obtenerProductosMasVendidos() {
    const [productos] = await pool.query(`
        SELECT
            pr.id,
            pr.nombre AS producto,
            SUM(dp.cantidad) AS cantidad_vendida
        FROM detalle_pedidos dp
        INNER JOIN productos pr ON dp.producto_id = pr.id
        INNER JOIN pedidos p ON dp.pedido_id = p.id
        WHERE p.estado IN ('listo', 'entregado')
        GROUP BY pr.id, pr.nombre
        ORDER BY cantidad_vendida DESC
        LIMIT 10
    `);

    return productos;
}

// REPORTE DE PEDIDOS POR ESTADO
async function obtenerPedidosPorEstado() {
    const [pedidos] = await pool.query(`
        SELECT
            estado,
            COUNT(*) AS cantidad
        FROM pedidos
        GROUP BY estado
        ORDER BY cantidad DESC
    `);

    return pedidos;
}

// REPORTE DE PAGOS POR METODO
async function obtenerVentasPorMetodoPago() {
    const [pagos] = await pool.query(`
        SELECT
            metodo,
            COUNT(*) AS cantidad_pagos,
            SUM(monto) AS total
        FROM pagos
        WHERE estado = 'pagado'
        GROUP BY metodo
        ORDER BY total DESC
    `);

    return pagos;
}

module.exports = {
    obtenerVentasDelDia,
    obtenerVentasPorFecha,
    obtenerProductosMasVendidos,
    obtenerPedidosPorEstado,
    obtenerVentasPorMetodoPago
};
