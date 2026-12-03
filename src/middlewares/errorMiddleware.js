
function errorMiddleware(error, req, res, next) {

    console.error('Error:', error.message);

    const statusCode = error.statusCode || 500;

    return res.status(statusCode).json({
        mensaje: error.message || 'Error interno del servidor'
    });
}

module.exports = errorMiddleware;
