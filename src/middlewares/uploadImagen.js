const multer = require('multer');
const path = require('path');
const fs = require('fs');

// CARPETA DONDE SE GUARDARÁN LAS IMÁGENES
const carpetaUploads = path.join(__dirname, '../../img');

if (!fs.existsSync(carpetaUploads)) {
    fs.mkdirSync(carpetaUploads, { recursive: true });
}

// CONFIGURACIÓN DEL ALMACENAMIENTO
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, carpetaUploads);
    },

    filename: (req, file, cb) => {
        const extension = path.extname(file.originalname).toLowerCase();
        const nombre = `producto-${Date.now()}-${Math.round(Math.random() * 1E9)}${extension}`;

        cb(null, nombre);
    }
});

// VALIDAR TIPO DE ARCHIVO
const fileFilter = (req, file, cb) => {
    const tiposPermitidos = [
        'image/jpeg',
        'image/png',
        'image/webp'
    ];

    if (tiposPermitidos.includes(file.mimetype)) {
        cb(null, true);
    } else {
        cb(new Error('Solo se permiten imágenes JPG, PNG o WEBP'));
    }
};

const uploadImagen = multer({
    storage,
    fileFilter,
    limits: {
        fileSize: 5 * 1024 * 1024
    }
});

module.exports = uploadImagen;