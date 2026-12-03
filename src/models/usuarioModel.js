const pool= require('../config/database')
const bcrypt = require('bcrypt')

//OPTENER TODO USUARIO

async function obtenerUsuarios() {
    const [usuarios] =await pool.query(
        `SELECT u.id, u.rol_id, r.nombre AS rol_nombre, u.nombres, u.apellidos, u.correo,
         u.telefono, u.activo, u.ultimo_acceso, u.fecha_creacion
         FROM usuarios u INNER JOIN roles r ON r.id = u.rol_id ORDER BY u.id`
    ) 
    return usuarios;
}

//BUSCAR POR ID
async function buscarUsuarioPorId(id) {
    const [usuarios]=await pool.query(
        `SELECT u.id, u.rol_id, r.nombre AS rol_nombre, u.nombres, u.apellidos, u.correo,
         u.telefono, u.activo, u.ultimo_acceso, u.fecha_creacion
         FROM usuarios u INNER JOIN roles r ON r.id = u.rol_id WHERE u.id = ?`, [id]
    )
    return usuarios.length >0 ? usuarios[0] : null;
}

//BUSCAR POR CORREO
async function buscarUsuarioPorCorreo(correo) {
    const [usuarios]=await pool.query(
        `SELECT u.*, r.nombre AS rol_nombre
         FROM usuarios u INNER JOIN roles r ON r.id = u.rol_id
         WHERE u.correo = ?`, [correo]
    )
    return usuarios.length > 0 ? usuarios[0] : null;   
}

//REGISTRAR USUARIOS 
async function registrarUsuario(datos) {
    const {rol_id, nombres, apellidos, correo, clave, telefono} = datos;
    const claveCifrada = await bcrypt.hash(clave,10);
    const [resultado] = await pool.query(
        `INSERT INTO usuarios (rol_id, nombres, apellidos, correo, clave, telefono) VALUES (?,?,?,?,?,?)`,
        [rol_id, nombres, apellidos, correo, claveCifrada, telefono ||null]
    )
    return resultado.insertId;
    
    
}

//EXPORTAR FUNCIONES

module.exports={obtenerUsuarios, buscarUsuarioPorId, buscarUsuarioPorCorreo, registrarUsuario}