const pool = require('../../src/config/database');

async function migrar() {
    const conn = await pool.getConnection();
    try {
        await conn.query(`
            CREATE TABLE IF NOT EXISTS sesiones_mesa (
                id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
                mesa_id BIGINT UNSIGNED NOT NULL,
                codigo VARCHAR(64) NOT NULL UNIQUE,
                estado ENUM('activa','cerrada') NOT NULL DEFAULT 'activa',
                fecha_inicio TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
                fecha_cierre DATETIME NULL,
                FOREIGN KEY (mesa_id) REFERENCES mesas(id),
                INDEX idx_sesiones_mesa_estado (mesa_id, estado)
            ) ENGINE=InnoDB
        `);

        const [columnas] = await conn.query('SHOW COLUMNS FROM carritos LIKE "sesion_id"');
        if (!columnas.length) {
            await conn.query('ALTER TABLE carritos ADD COLUMN sesion_id BIGINT UNSIGNED NULL AFTER mesa_id');
        }

        // Recupera carritos activos preexistentes creando una sesión para su mesa.
        await conn.query(`
            INSERT INTO sesiones_mesa (mesa_id, codigo, estado)
            SELECT DISTINCT c.mesa_id, UUID(), 'activa'
            FROM carritos c
            WHERE c.sesion_id IS NULL
              AND NOT EXISTS (
                SELECT 1 FROM sesiones_mesa s
                WHERE s.mesa_id = c.mesa_id AND s.estado = 'activa'
              )
        `);
        await conn.query(`
            UPDATE carritos c
            INNER JOIN sesiones_mesa s
              ON s.mesa_id = c.mesa_id AND s.estado = 'activa'
            SET c.sesion_id = s.id
            WHERE c.sesion_id IS NULL
        `);

        const [fk] = await conn.query(`
            SELECT CONSTRAINT_NAME
            FROM information_schema.KEY_COLUMN_USAGE
            WHERE TABLE_SCHEMA = DATABASE()
              AND TABLE_NAME = 'carritos'
              AND COLUMN_NAME = 'sesion_id'
              AND REFERENCED_TABLE_NAME = 'sesiones_mesa'
        `);
        if (!fk.length) {
            await conn.query(`
                ALTER TABLE carritos
                ADD CONSTRAINT fk_carritos_sesion
                FOREIGN KEY (sesion_id) REFERENCES sesiones_mesa(id)
            `);
        }
        const [idx] = await conn.query('SHOW INDEX FROM carritos WHERE Key_name = "idx_carritos_sesion_estado"');
        if (!idx.length) {
            await conn.query('CREATE INDEX idx_carritos_sesion_estado ON carritos (sesion_id, estado)');
        }

        const [metodo] = await conn.query("SHOW COLUMNS FROM pagos LIKE 'metodo'");
        if (metodo.length && !String(metodo[0].Type).includes("'plin'")) {
            await conn.query(`
                ALTER TABLE pagos
                MODIFY metodo ENUM('yape','plin','efectivo','tarjeta','otro')
                NOT NULL DEFAULT 'yape'
            `);
        }

        // Una vez migrados los carritos antiguos, el vínculo queda obligatorio.
        await conn.query('ALTER TABLE carritos MODIFY sesion_id BIGINT UNSIGNED NOT NULL');
        console.log('Migración 003 aplicada: sesiones, carritos y método Plin.');
    } finally {
        conn.release();
    }
}

if (require.main === module) {
    migrar()
        .catch(error => {
            console.error('Error en migración 003:', error.message);
            process.exitCode = 1;
        })
        .finally(() => pool.end());
}

module.exports = migrar;
