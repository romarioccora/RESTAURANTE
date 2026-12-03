
-- ==========================================
-- ROLES Y MESAS DEL RESTAURANTE
-- ==========================================

-- Registrar los roles del personal

INSERT IGNORE INTO roles (nombre, descripcion) VALUES
('administrador', 'Administra todo el sistema'),
('mozo', 'Confirma la entrega de pedidos listos'),
('cocina', 'Prepara y actualiza los pedidos'),
('cajero', 'Rol heredado para instalaciones anteriores');


-- Registrar las mesas del restaurante

INSERT IGNORE INTO mesas (codigo, nombre, capacidad) VALUES
('MESA-01', 'Mesa 1', 4),
('MESA-02', 'Mesa 2', 4),
('MESA-03', 'Mesa 3', 2),
('MESA-04', 'Mesa 4', 4),
('MESA-05', 'Mesa 5', 6),
('MESA-06', 'Mesa 6', 4),
('MESA-07', 'Mesa 7', 2),
('MESA-08', 'Mesa 8', 4);
