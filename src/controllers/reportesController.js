
const reportesModel = require('../models/reportesModel');

// REPORTE DE VENTAS DEL DIA
async function ventasDelDia(req, res, next) {
    try {
        const ventas = await reportesModel.obtenerVentasDelDia();

        res.json(ventas);
    } catch (error) {
        next(error);
    }
}

// REPORTE DE VENTAS POR FECHA
async function ventasPorFecha(req, res, next) {
    try {
        const { fechaInicio, fechaFin } = req.query;

        // VALIDAR FECHAS
        const formatoFecha = /^\d{4}-\d{2}-\d{2}$/;

        if (
            !fechaInicio ||
            !fechaFin ||
            !formatoFecha.test(fechaInicio) ||
            !formatoFecha.test(fechaFin) ||
            fechaInicio > fechaFin
        ) {
            return res.status(400).json({
                mensaje: 'Debes proporcionar fechas válidas (YYYY-MM-DD)'
            });
        }

        const ventas = await reportesModel.obtenerVentasPorFecha(
            fechaInicio,
            fechaFin
        );

        res.json(ventas);
    } catch (error) {
        next(error);
    }
}

// REPORTE DE PRODUCTOS MAS VENDIDOS
async function productosMasVendidos(req, res, next) {
    try {
        const productos = await reportesModel.obtenerProductosMasVendidos();

        res.json(productos);
    } catch (error) {
        next(error);
    }
}

// REPORTE DE PEDIDOS POR ESTADO
async function pedidosPorEstado(req, res, next) {
    try {
        const pedidos = await reportesModel.obtenerPedidosPorEstado();

        res.json(pedidos);
    } catch (error) {
        next(error);
    }
}

// REPORTE DE VENTAS POR METODO DE PAGO
async function ventasPorMetodoPago(req, res, next) {
    try {
        const pagos = await reportesModel.obtenerVentasPorMetodoPago();

        res.json(pagos);
    } catch (error) {
        next(error);
    }
}

module.exports = {
    ventasDelDia,
    ventasPorFecha,
    productosMasVendidos,
    pedidosPorEstado,
    ventasPorMetodoPago
};
