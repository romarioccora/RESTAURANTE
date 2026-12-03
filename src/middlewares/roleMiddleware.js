
function verificarRol(...rolesPermitidos) {
    return (req, res, next) => {
        // VERIFICAR QUE EXISTA UN USUARIO AUTENTICADO
        if (!req.usuario) {
            return res.status(401).json({
                mensaje: 'No estas autenticado'
            });
        }

        // OBTENER ROL DEL TOKEN
        const rolId = Number(req.usuario.rol_id);

        // VERIFICAR PERMISOS
        if (!rolesPermitidos.map(Number).includes(rolId)) {
            return res.status(403).json({
                mensaje: 'No tienes permisos para realizar esta accion'
            });
        }

        next();
    };
}

module.exports = { verificarRol };
