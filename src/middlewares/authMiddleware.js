const jwt = require('jsonwebtoken')

// VEREFICAR TOKEN 
async function verificarToken(req, res, next) {
    try {
        const encabezado = req.headers.authorization;

        if (!encabezado || !encabezado.startsWith('Bearer ')) {
            return res.status(401).json({mensaje:'token no proporsionado'})
        }
        const token = encabezado.split(' ')[1];
        const datos = jwt.verify(token, process.env.JWT_SECRET);

        req.usuario =datos;
        next();
    } catch (error) {
        return res.status(401).json({mensaje:'Token invalido o expirado'})
    }
    
}

module.exports= {verificarToken};