
-- ==========================================
-- COMPROBAR LOS DATOS DEL RESTAURANTE
-- ==========================================

-- Ver los roles registrados
SELECT * FROM roles;


-- Ver las mesas registradas
SELECT * FROM mesas;


-- Ver las categorias del menu
SELECT * FROM categorias;


-- Ver los productos con sus categorias
SELECT
    p.id,
    p.nombre AS producto,
    c.nombre AS categoria,
    p.precio,
    p.disponible
FROM productos p
INNER JOIN categorias c
    ON p.categoria_id = c.id
ORDER BY c.orden, p.nombre;


-- Mostrar la cantidad de registros
SELECT
    (SELECT COUNT(*) FROM roles) AS total_roles,
    (SELECT COUNT(*) FROM mesas) AS total_mesas,
    (SELECT COUNT(*) FROM categorias) AS total_categorias,
    (SELECT COUNT(*) FROM productos) AS total_productos;
