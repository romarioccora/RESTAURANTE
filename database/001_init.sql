
-- ==========================================
-- BASE DE DATOS DEL RESTAURANTE QR
-- Creacion de las tablas principales
-- MySQL 8+
-- ==========================================

-- 1. Roles de los trabajadores
CREATE TABLE IF NOT EXISTS roles (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(40) NOT NULL UNIQUE,
    descripcion VARCHAR(150),
    fecha_creacion TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;


-- 2. Usuarios que trabajan en el restaurante
CREATE TABLE IF NOT EXISTS usuarios (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    rol_id BIGINT UNSIGNED NOT NULL,
    nombres VARCHAR(100) NOT NULL,
    apellidos VARCHAR(100),
    correo VARCHAR(150) NOT NULL UNIQUE,
    clave VARCHAR(255) NOT NULL,
    telefono VARCHAR(25),
    activo BOOLEAN NOT NULL DEFAULT TRUE,
    ultimo_acceso DATETIME,
    fecha_creacion TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    fecha_actualizacion TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

    FOREIGN KEY (rol_id) REFERENCES roles(id),
    INDEX idx_usuarios_rol (rol_id),
    INDEX idx_usuarios_activo (activo)
) ENGINE=InnoDB;


-- 3. Datos de los clientes
CREATE TABLE IF NOT EXISTS clientes (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    nombres VARCHAR(120) NOT NULL,
    telefono VARCHAR(25),
    correo VARCHAR(150),
    fecha_creacion TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    fecha_actualizacion TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

    UNIQUE KEY uq_clientes_telefono (telefono),
    UNIQUE KEY uq_clientes_correo (correo)
) ENGINE=InnoDB;


-- 4. Mesas del restaurante
CREATE TABLE IF NOT EXISTS mesas (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    codigo VARCHAR(40) NOT NULL UNIQUE,
    nombre VARCHAR(60) NOT NULL,
    capacidad SMALLINT UNSIGNED NOT NULL DEFAULT 2,
    estado ENUM('disponible','ocupada','inactiva') NOT NULL DEFAULT 'disponible',
    codigo_qr VARCHAR(100) UNIQUE,
    fecha_creacion TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    fecha_actualizacion TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;


-- 5. Categorias de los productos
CREATE TABLE IF NOT EXISTS categorias (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(80) NOT NULL UNIQUE,
    descripcion VARCHAR(255),
    imagen_url VARCHAR(500),
    activo BOOLEAN NOT NULL DEFAULT TRUE,
    orden SMALLINT NOT NULL DEFAULT 0,
    fecha_creacion TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;


-- 6. Productos que ofrece el restaurante
CREATE TABLE IF NOT EXISTS productos (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    categoria_id BIGINT UNSIGNED NOT NULL,
    nombre VARCHAR(120) NOT NULL,
    descripcion TEXT,
    precio DECIMAL(10,2) NOT NULL,
    imagen_url VARCHAR(500),
    disponible BOOLEAN NOT NULL DEFAULT TRUE,
    fecha_creacion TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    fecha_actualizacion TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

    CHECK (precio >= 0),
    FOREIGN KEY (categoria_id) REFERENCES categorias(id),
    INDEX idx_productos_categoria (categoria_id),
    INDEX idx_productos_disponible (disponible)
) ENGINE=InnoDB;


-- 7. Pedidos realizados por los clientes
CREATE TABLE IF NOT EXISTS pedidos (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    codigo VARCHAR(40) NOT NULL UNIQUE,
    mesa_id BIGINT UNSIGNED NOT NULL,
    cliente_id BIGINT UNSIGNED,
    usuario_id BIGINT UNSIGNED,
    estado ENUM('pendiente','confirmado','en_preparacion','listo','entregado','cancelado')
        NOT NULL DEFAULT 'pendiente',
    subtotal DECIMAL(10,2) NOT NULL DEFAULT 0.00,
    descuento DECIMAL(10,2) NOT NULL DEFAULT 0.00,
    total DECIMAL(10,2) NOT NULL DEFAULT 0.00,
    notas TEXT,
    fecha_creacion TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    fecha_actualizacion TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

    CHECK (subtotal >= 0 AND descuento >= 0 AND total >= 0),
    FOREIGN KEY (mesa_id) REFERENCES mesas(id),
    FOREIGN KEY (cliente_id) REFERENCES clientes(id) ON DELETE SET NULL,
    FOREIGN KEY (usuario_id) REFERENCES usuarios(id) ON DELETE SET NULL,
    INDEX idx_pedidos_estado (estado),
    INDEX idx_pedidos_fecha (fecha_creacion),
    INDEX idx_pedidos_mesa_estado (mesa_id, estado),
    INDEX idx_pedidos_cliente (cliente_id)
) ENGINE=InnoDB;


-- 8. Productos incluidos en cada pedido
CREATE TABLE IF NOT EXISTS detalle_pedidos (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    pedido_id BIGINT UNSIGNED NOT NULL,
    producto_id BIGINT UNSIGNED NOT NULL,
    cantidad SMALLINT UNSIGNED NOT NULL,
    precio_unitario DECIMAL(10,2) NOT NULL,
    subtotal DECIMAL(10,2) NOT NULL,
    notas VARCHAR(500),
    fecha_creacion TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CHECK (cantidad > 0),
    CHECK (precio_unitario >= 0 AND subtotal >= 0),
    FOREIGN KEY (pedido_id) REFERENCES pedidos(id) ON DELETE CASCADE,
    FOREIGN KEY (producto_id) REFERENCES productos(id),
    INDEX idx_detalle_pedido (pedido_id),
    INDEX idx_detalle_producto (producto_id)
) ENGINE=InnoDB;


-- 9. Pagos realizados por los clientes
CREATE TABLE IF NOT EXISTS pagos (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    pedido_id BIGINT UNSIGNED NOT NULL,
    metodo ENUM('yape','plin','efectivo','tarjeta','otro') NOT NULL DEFAULT 'yape',
    estado ENUM('pendiente','validando','pagado','rechazado','reembolsado') NOT NULL DEFAULT 'pendiente',
    monto DECIMAL(10,2) NOT NULL,
    referencia VARCHAR(100),
    comprobante_url VARCHAR(500),
    usuario_validador BIGINT UNSIGNED,
    fecha_pago DATETIME,
    fecha_creacion TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    fecha_actualizacion TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

    CHECK (monto >= 0),
    FOREIGN KEY (pedido_id) REFERENCES pedidos(id),
    FOREIGN KEY (usuario_validador) REFERENCES usuarios(id) ON DELETE SET NULL,
    INDEX idx_pagos_pedido (pedido_id),
    INDEX idx_pagos_estado (estado),
    INDEX idx_pagos_fecha (fecha_pago)
) ENGINE=InnoDB;



-- 10. Historial de cambios de estado de los pedidos
CREATE TABLE IF NOT EXISTS historial_pedidos (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    pedido_id BIGINT UNSIGNED NOT NULL,
    usuario_id BIGINT UNSIGNED,
    estado_anterior VARCHAR(30),
    estado_nuevo VARCHAR(30) NOT NULL,
    observacion VARCHAR(255),
    fecha_creacion TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,

    FOREIGN KEY (pedido_id)
        REFERENCES pedidos(id) ON DELETE CASCADE,

    FOREIGN KEY (usuario_id)
        REFERENCES usuarios(id) ON DELETE SET NULL,

    INDEX idx_historial_pedido (pedido_id),
    INDEX idx_historial_fecha (fecha_creacion)
) ENGINE=InnoDB;


CREATE TABLE IF NOT EXISTS sesiones_mesa (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    mesa_id BIGINT UNSIGNED NOT NULL,
    codigo VARCHAR(64) NOT NULL UNIQUE,
    estado ENUM('activa','cerrada') NOT NULL DEFAULT 'activa',
    fecha_inicio TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    fecha_cierre DATETIME NULL,
    FOREIGN KEY (mesa_id) REFERENCES mesas(id),
    INDEX idx_sesiones_mesa_estado (mesa_id, estado)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS carritos (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    mesa_id BIGINT UNSIGNED NOT NULL,
    sesion_id BIGINT UNSIGNED NOT NULL,
    estado ENUM('activo', 'procesado', 'cancelado')
        NOT NULL DEFAULT 'activo',
    fecha_creacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (mesa_id) REFERENCES mesas(id),
    FOREIGN KEY (sesion_id) REFERENCES sesiones_mesa(id),
    INDEX idx_carritos_sesion_estado (sesion_id, estado)
) ENGINE=InnoDB;


CREATE TABLE IF NOT EXISTS detalle_carrito (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    carrito_id BIGINT UNSIGNED NOT NULL,
    producto_id BIGINT UNSIGNED NOT NULL,
    cantidad INT UNSIGNED NOT NULL DEFAULT 1,
    precio DECIMAL(10,2) NOT NULL,

    CHECK (cantidad > 0),
    CHECK (precio >= 0),

    FOREIGN KEY (carrito_id) REFERENCES carritos(id),
    FOREIGN KEY (producto_id) REFERENCES productos(id),

    UNIQUE KEY uk_carrito_producto (carrito_id, producto_id),

    INDEX idx_detalle_carrito (carrito_id),
    INDEX idx_detalle_producto (producto_id)
) ENGINE=InnoDB;


CREATE TABLE carritos (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    mesa_id BIGINT UNSIGNED NOT NULL,
    estado ENUM('activo', 'procesado', 'cancelado')
        NOT NULL DEFAULT 'activo',
    fecha_creacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    FOREIGN KEY (mesa_id) REFERENCES mesas(id)
) ENGINE=InnoDB;


CREATE TABLE IF NOT EXISTS detalle_carrito (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    carrito_id BIGINT UNSIGNED NOT NULL,
    producto_id BIGINT UNSIGNED NOT NULL,
    cantidad INT UNSIGNED NOT NULL DEFAULT 1,
    precio DECIMAL(10,2) NOT NULL,

    CHECK (cantidad > 0),
    CHECK (precio >= 0),

    FOREIGN KEY (carrito_id) REFERENCES carritos(id),
    FOREIGN KEY (producto_id) REFERENCES productos(id),

    UNIQUE KEY uk_carrito_producto (carrito_id, producto_id),

    INDEX idx_detalle_carrito (carrito_id),
    INDEX idx_detalle_producto (producto_id)
) ENGINE=InnoDB;


CREATE TABLE sesion_mesa (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    mesa_id BIGINT UNSIGNED NOT NULL,
    codigo VARCHAR(64) NOT NULL,
    estado ENUM('activa', 'cerrada') NOT NULL DEFAULT 'activa',
    fecha_inicio TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    fecha_fin TIMESTAMP NULL DEFAULT NULL,

    PRIMARY KEY (id),
    UNIQUE KEY uk_sesion_codigo (codigo),
    KEY idx_sesion_mesa (mesa_id),

    CONSTRAINT fk_sesion_mesa
        FOREIGN KEY (mesa_id)
        REFERENCES mesas(id)
        ON UPDATE CASCADE
        ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;