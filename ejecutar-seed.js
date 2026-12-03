const fs = require('fs');
const path = require('path');
const pool = require('./src/config/database');

async function ejecutarSeed() {
    const archivos = [
        path.join(__dirname, 'database', '002_roles.sql'),
        path.join(__dirname, 'database', 'seeds', '001_roles_mesas.sql'),
        path.join(__dirname, 'database', 'seeds', '002_categorias.sql'),
        path.join(__dirname, 'database', 'seeds', '003_productos.sql')
    ];

    try {
        for (const ruta of archivos) {
            const sql = fs.readFileSync(ruta, 'utf8');
            const consultas = sql
                .split(';')
                .map(consulta => consulta.trim())
                .filter(consulta => consulta.length > 0);

            for (const consulta of consultas) {
                await pool.query(consulta);
            }
            console.log(`Seed aplicado: ${path.basename(ruta)}`);
        }
        console.log('Datos iniciales cargados correctamente.');
    } catch (error) {
        console.error('Error al cargar datos iniciales:', error.message);
        process.exitCode = 1;
    } finally {
        await pool.end();
    }
}

ejecutarSeed();
