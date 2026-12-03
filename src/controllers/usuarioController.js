const usuarioRepository = require('../repositories/usuarioRepository')
const bcrypt = require('bcrypt')
const jwt = require('jsonwebtoken')
const rolModel = require('../models/rolModel')


async function iniciarSesion(req, res,next) {
    try {
        const {correo, clave} = req.body;
        //BUSCAR USUARIO
        const usuario = await usuarioRepository.iniciarSesion(correo);

        if (!usuario) {
            return res.status(401).json({mensaje:'correo o contraseña incorrectos'})
        }
        // VIRIFICAR CONTRASEÑA
        const claveCorrecta = await bcrypt.compare(clave, usuario.clave);
        if (!claveCorrecta) {
            return res.status(401).json({mensaje: 'correo o clave incorerstso'})
        }

        //VERIF.. ESTADO
        if (!usuario.activo) {
            return res.status(403).json({mensaje:'usuario desactivo'})
            
        } 
        // Normalizar el rol por nombre para que instalaciones antiguas con IDs distintos sigan funcionando.
        const nombreRol = String(usuario.rol_nombre || '').toLowerCase();
        const rolesNormalizados = {
            administrador: 1, admin: 1, mozo: 2, mesero: 2, cocina: 3, cajero: 4
        };
        const rol_id = rolesNormalizados[nombreRol] || Number(usuario.rol_id);

        const token = jwt.sign({
            id: usuario.id,
            rol_id,
            rol_nombre: usuario.rol_nombre
        }, process.env.JWT_SECRET, { expiresIn: '8h' });

        res.status(200).json({
            mensaje: 'Inicio de sesión correcto',
            token,
            usuario: {
                id: usuario.id,
                nombres: usuario.nombres,
                apellidos: usuario.apellidos,
                correo: usuario.correo,
                rol_id,
                rol_db_id: usuario.rol_id,
                rol_nombre: usuario.rol_nombre
            }
        })
    } catch (error) {
        next(error)
    }
    
}

async function listarRoles(req, res, next) {
    try {
        const roles = await rolModel.obtenerRoles();
        const normalizar = nombre => {
            const key = String(nombre || '').toLowerCase();
            if (['admin', 'administrador'].includes(key)) return 'administrador';
            if (['mozo', 'mesero'].includes(key)) return 'mozo';
            if (key === 'cocina') return 'cocina';
            return null;
        };
        const prioridad = { administrador: 0, mozo: 0, cocina: 0 };
        const seleccionados = new Map();
        for (const rol of roles) {
            const tipo = normalizar(rol.nombre);
            if (!tipo) continue;
            const existente = seleccionados.get(tipo);
            const canonical = String(rol.nombre).toLowerCase() === tipo;
            if (!existente || canonical) seleccionados.set(tipo, { id: rol.id, nombre: tipo });
        }
        res.status(200).json({ mensaje: 'Roles disponibles', datos: [...seleccionados.values()] });
    } catch (error) {
        next(error);
    }
}

//CONTROLADOR USUARIO
//MOSTRAR USURRIOS
async function listarUsuarios(req, res, next) {
    try {
        const usuarios = await usuarioRepository.obtenerUsuarios();
        res.status(200).json({mensaje: 'Usuarios obtenidos corretamente', datos:usuarios})
    } catch (error) {
        next(error)
        
    }
}


// BUSCAR POR ID
async function obtenerUsuario(req, res, next) {
    try {
        const { id } =req.params;
        const usuario = await usuarioRepository.buscarUsuarioPorId(id);
        //VERIFICAR
        if (!usuario) {
            return res.status(404).json({mensaje: 'Usuario no encontrado'})
    
        }
        res.status(200).json({mensaje: 'Usuario encontrado', datos:usuario})
    
    } catch (error) {
        next(error);
        
    }
}

// REGISTRAR USUARIO
async function registrarUsuario(req, res, next) {
    try {
        const datos =req.body;
        const usuario = await usuarioRepository.registrarUsuario(datos);
        res.status(201).json({mensaje: 'Usuario registrado correctamente', datos:usuario})
    } catch (error) {
        next(error)
        
    }
}

module.exports={listarUsuarios, obtenerUsuario, iniciarSesion, registrarUsuario, listarRoles }