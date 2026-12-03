const pool = require('../config/database')

//BUSCAR ROLES 
async function obtenerRoles() {
    const [roles] = await pool.query(
        'SELECT * FROM roles ORDER BY id'
    )
    return roles;
}

//BUSCAR ROL POR ID
async function buscarRolPorId(id) {
    const [roles] = await pool.query(
        'SELECT * FROM roles WHERE id = ?',[id]
    )
    return roles.length > 0? roles[0]: null;
}

//EXPORTA FUNCIONES
module.exports={obtenerRoles, buscarRolPorId}