const categoriaService = require('../services/categoriaService')

//CONTROLADOR CATEG..

//MOSTRAS CATEGORIA

async function listarCategorias(req, res, next) {
    try {
        const categorias = await categoriaService.obtenerCategorias()
        res.status(200).json({mensaje: 'categorias obtenida correctamente', datos:categorias})

    } catch (error) {
        next(error)
    }
}

//BUSCAR POR ID
async function obtenerCategoria(req,res,next) {
    try {
        const id = req.params.id;
        const categoria = await categoriaService.buscarCategoriaPorId(id)

        if (!categoria) {
            return res.status(404).json({mensaje:'categorias no encontrada'})
        }
        res.status(200).json({mensaje:'categoria obtenida correctamente', datos:categoria})
    } catch (error) {
        next(error)
    }
}

//REGISTRAR 
async function registrarCategoria(req,res,next) {
    try {
        const datos = req.body;
        const categoria = await categoriaService.registrarCategoria(datos)

        res.status(201).json({mensaje:'categoria registrada correctamente',datos:categoria})
    } catch (error) {
        next(error)
    }
}

//ACTULAIZAR CATEGORIA
async function actualizarCategoria(req,res,next) {
    try {
        const id = req.params.id;
        const datos = req.body;
        const categoria = await categoriaService.actualizarCategoria(id,datos);

        if (!categoria) {
            return res.status(404).json({mensaje:'categoria no encontrado'})
        }
        res.status(200).json({mensaje:'categoria actualizada correctamente',datos:categoria})
    } catch (error) {
        next(error)
    }
}

//ELIMINAR
async function eliminarCategoria(req,res,next) {
    try {
        const id = req.params.id;
        const categoria =await categoriaService.eliminarCategoria(id)

        if (!categoria) {
            return res.status(404).json({mensaje:'categoria no encontrado'})
        }
        res.status(200).json({mensaje:'categoria eliminada correctamente'})
    } catch (error) {
        next(error)   
    }
    
}

module.exports={listarCategorias, obtenerCategoria, registrarCategoria,actualizarCategoria,eliminarCategoria}