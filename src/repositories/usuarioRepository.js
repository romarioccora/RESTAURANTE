const usuarioModel = require('../models/usuarioModel')

//OPTENER TODO USUARIOS

async function obtenerUsuarios() {
    return await usuarioModel.obtenerUsuarios()
}

//BUSCAR POR ID
async function buscarUsuarioPorId(id) {
    return await usuarioModel.buscarUsuarioPorId(id)
}

//BUSCAR USUARIOS POR CORREO
async function buscarUsuarioPorCorreo(correo) {
    return await usuarioModel.buscarUsuarioPorCorreo(correo)
}

//INICAR SESION
async function iniciarSesion(correo) {
    return await usuarioModel.buscarUsuarioPorCorreo(correo);
    
}

//REGISTRAR USUARIO
async function registrarUsuario(datos) {
    return await usuarioModel.registrarUsuario(datos);
    
}

//EXPORTAR MFUNCION
module.exports={obtenerUsuarios, buscarUsuarioPorId, buscarUsuarioPorCorreo, iniciarSesion, registrarUsuario}