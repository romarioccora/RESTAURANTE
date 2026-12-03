const helmet = require('helmet');
const cors = require('cors');

const helmetConfig = helmet();

const corsConfig = cors({
    origin: process.env.CLIENT_URL || true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
    credentials: true
});

module.exports = {
    helmetConfig,
    corsConfig
};