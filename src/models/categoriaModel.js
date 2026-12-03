const pool= require('../config/database')

//LISTAR TODAS LOS CATEGORIAS
async function obtenerCategorias() {
    const [categorias] =await pool.query(
        'SELECT * FROM categorias ORDER BY orden, id'
    )
    return categorias;
}

//BUSACAR CAT POR ID
async function buscarCategoriaPorId(id) {
    const [categorias] = await pool.query(
        'SELECT * FROM categorias WHERE id = ?', [id]
    )
    return categorias[0];
}

// LISTAR CATEGORIAS ACTIVAS PARA MENU PUBLICO
async function obtenerCategoriasActivas() {
    const [categorias] = await pool.query(
        'SELECT * FROM categorias WHERE activo = 1 ORDER BY orden, id'
    )
    return categorias;
}

//REGISTRA CATEGORIAS
async function registrarCategoria(categoria) {
    const {nombre, descripcion, imagen_url, activo, orden}= categoria;

    const [resultado]= await pool.query(
        `INSERT INTO categorias 
        (nombre, descripcion, imagen_url, activo, orden) VALUES (?,?,?,?,?)`,
        [nombre, descripcion, imagen_url, activo, orden]
    )
    return resultado.insertId;
}

//ACTUALIZAR CATEGORIA
async function actualizarCategoria(id, categoria) {
    const {nombre, descripcion, imagen_url, activo, orden}=categoria;

    const [resultado]= await pool.query(
        `UPDATE categorias SET nombre = ?, descripcion = ?, imagen_url = ?,
        activo = ?, orden = ? WHERE id = ?`,
        [nombre, descripcion, imagen_url,activo, orden, id]
    )
    return resultado.affectedRows;
}

//ELIMINAR CATEGORIA
async function eliminarCategoria(id) {
    const [resultado] = await pool.query(
        'DELETE FROM categorias WHERE id = ?',[id]
    )
    return resultado.affectedRows;
}

module.exports={obtenerCategorias, buscarCategoriaPorId,obtenerCategoriasActivas, registrarCategoria, actualizarCategoria, eliminarCategoria}