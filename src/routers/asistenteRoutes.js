
const express = require('express');
const router = express.Router();

const asistenteController = require('../controllers/asistenteController');

// CONSULTAR ASISTENTE
router.post('/consultar', asistenteController.consultarAsistente);

module.exports = router;
