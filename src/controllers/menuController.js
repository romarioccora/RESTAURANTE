
const menuService = require('../services/menuService');
const categoriaService = require('../services/categoriaService');

// ========================================
// LISTAR TODOS LOS PRODUCTOS
// ========================================
async function listarProductos(req, res, next) {
    try {
        const productos = await menuService.obtenerProductos();

        res.status(200).json({
            mensaje: 'Productos obtenidos correctamente',
            datos: productos
        });
    } catch (error) {
        next(error);
    }
}

// ========================================
// BUSCAR PRODUCTO POR ID
// ========================================
async function obtenerProducto(req, res, next) {
    try {
        const producto = await menuService.buscarProductoPorId(req.params.id);

        if (!producto) {
            return res.status(404).json({
                mensaje: 'Producto no encontrado'
            });
        }

        res.status(200).json({
            mensaje: 'Producto obtenido correctamente',
            datos: producto
        });
    } catch (error) {
        next(error);
    }
}

// ========================================
// LISTAR PRODUCTOS POR CATEGORIA
// ========================================
async function listarProductosPorCategoria(req, res, next) {
    try {
        const productos = await menuService.obtenerProductosPorCategoria(
            req.params.categoria_id
        );

        res.status(200).json({
            mensaje: 'Productos de la categoria obtenidos correctamente',
            datos: productos
        });
    } catch (error) {
        next(error);
    }
}

// ========================================
// REGISTRAR PRODUCTO CON IMAGEN
// ========================================
async function crearProducto(req, res, next) {
    try {

        const producto = {
            ...req.body,

            imagen_url: req.file
                ? `/img/${req.file.filename}`
                : null
        };

        const id = await menuService.registrarProducto(producto);

        res.status(201).json({
            mensaje: 'Producto registrado correctamente',
            id: id,
            imagen_url: producto.imagen_url
        });

    } catch (error) {
        next(error);
    }
}

// ========================================
// ACTUALIZAR PRODUCTO CON IMAGEN
// ========================================
async function modificarProducto(req, res, next) {
    try {

        const { id } = req.params;

        // Buscar producto actual
        const productoActual = await menuService.buscarProductoPorId(id);

        if (!productoActual) {
            return res.status(404).json({
                mensaje: 'Producto no encontrado'
            });
        }

        // Conservar imagen anterior si no se selecciona otra
        const producto = {
            ...req.body,

            imagen_url: req.file
                ? `/img/${req.file.filename}`
                : productoActual.imagen_url
        };

        const resultado = await menuService.actualizarProducto(
            id,
            producto
        );

        if (resultado === 0) {
            return res.status(404).json({
                mensaje: 'Producto no encontrado'
            });
        }

        res.status(200).json({
            mensaje: 'Producto actualizado correctamente',
            imagen_url: producto.imagen_url
        });

    } catch (error) {
        next(error);
    }
}

// ========================================
// CAMBIAR DISPONIBILIDAD DEL PRODUCTO
// ========================================
async function actualizarDisponibilidad(req, res, next) {
    try {
        const resultado = await menuService.cambiarDisponibilidad(
            req.params.id,
            req.body.disponible
        );

        if (resultado === 0) {
            return res.status(404).json({
                mensaje: 'Producto no encontrado'
            });
        }

        res.status(200).json({
            mensaje: 'Disponibilidad del producto actualizada correctamente'
        });
    } catch (error) {
        next(error);
    }
}

// ========================================
// BUSCAR PRODUCTOS POR NOMBRE
// ========================================
async function buscarProductoPorNombre(req, res, next) {
    try {
        const { nombre } = req.query;

        if (!nombre || !nombre.trim()) {
            return res.status(400).json({
                mensaje: 'Debe proporcionar un nombre para buscar'
            });
        }

        const productos = await menuService.buscarProductosPorNombre(nombre);

        res.status(200).json({
            mensaje: 'Busqueda de productos realizada correctamente',
            datos: productos
        });
    } catch (error) {
        next(error);
    }
}

// ========================================
// ELIMINAR PRODUCTO
// ========================================
async function eliminarProducto(req, res, next) {
    try {
        const resultado = await menuService.eliminarProducto(req.params.id);

        if (resultado === 0) {
            return res.status(404).json({
                mensaje: 'Producto no encontrado'
            });
        }

        res.status(200).json({
            mensaje: 'Producto eliminado correctamente'
        });
    } catch (error) {
        next(error);
    }
}

// ========================================
// LISTAR CATEGORIAS PUBLICAS
// ========================================
async function listarCategoriasPublicas(req, res, next) {
    try {
        const categorias = await categoriaService.obtenerCategoriasActivas();

        res.status(200).json({
            mensaje: 'Categorias publicas obtenidas correctamente',
            datos: categorias
        });
    } catch (error) {
        next(error);
    }
}

// ========================================
// LISTAR PRODUCTOS PUBLICOS
// ========================================
async function listarProductosPublicos(req, res, next) {
    try {
        const productos = await menuService.obtenerProductosPublicos();

        res.status(200).json({
            mensaje: 'Productos publicos obtenidos correctamente',
            datos: productos
        });
    } catch (error) {
        next(error);
    }
}

// ========================================
// LISTAR PRODUCTOS PUBLICOS POR CATEGORIA
// ========================================
async function listarProductosPublicosPorCategoria(req, res, next) {
    try {
        const productos = await menuService.obtenerProductosPublicosPorCategoria(
            req.params.categoria_id
        );

        res.status(200).json({
            mensaje: 'Productos de la categoria obtenidos correctamente',
            datos: productos
        });
    } catch (error) {
        next(error);
    }
}

// ========================================
// EXPORTAR FUNCIONES
// ========================================
module.exports = {
    listarProductos,
    obtenerProducto,
    listarProductosPorCategoria,
    crearProducto,
    modificarProducto,
    actualizarDisponibilidad,
    buscarProductoPorNombre,
    eliminarProducto,
    listarCategoriasPublicas,
    listarProductosPublicos,
    listarProductosPublicosPorCategoria
};
