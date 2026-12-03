
-- ==========================================
-- PRODUCTOS DEL MENU
-- ==========================================

-- Registrar productos de ejemplo

INSERT INTO productos (categoria_id, nombre, descripcion, precio)
SELECT c.id, p.nombre, p.descripcion, p.precio
FROM (
    SELECT 'Platos principales' AS categoria,
           'Lomo saltado' AS nombre,
           'Carne salteada con cebolla, tomate y papas' AS descripcion,
           18.00 AS precio

    UNION ALL
    SELECT 'Platos principales', 'Arroz chaufa',
           'Arroz salteado con verduras y huevo', 15.00

    UNION ALL
    SELECT 'Platos principales', 'Pollo a la plancha',
           'Pollo acompañado de arroz y ensalada', 17.00

    UNION ALL
    SELECT 'Entradas', 'Papa a la huancaina',
           'Papas con salsa de huancaina', 10.00

    UNION ALL
    SELECT 'Entradas', 'Ensalada fresca',
           'Ensalada de verduras frescas', 8.00

    UNION ALL
    SELECT 'Bebidas', 'Chicha morada',
           'Bebida tradicional de maiz morado', 5.00

    UNION ALL
    SELECT 'Bebidas', 'Limonada',
           'Bebida natural de limon', 5.00

    UNION ALL
    SELECT 'Bebidas', 'Gaseosa personal',
           'Gaseosa en presentacion personal', 4.00

    UNION ALL
    SELECT 'Postres', 'Arroz con leche',
           'Postre tradicional peruano', 6.00

    UNION ALL
    SELECT 'Postres', 'Gelatina',
           'Postre de gelatina', 4.00

    UNION ALL
    SELECT 'Combos', 'Combo personal',
           'Plato principal con bebida personal', 20.00

    UNION ALL
    SELECT 'Desayunos', 'Pan con pollo',
           'Pan relleno de pollo', 7.00

    UNION ALL
    SELECT 'Especialidades', 'Menu de la casa',
           'Plato especial preparado por el restaurante', 22.00
) AS p
INNER JOIN categorias c ON c.nombre = p.categoria
WHERE NOT EXISTS (
    SELECT 1
    FROM productos existente
    WHERE existente.categoria_id = c.id
      AND existente.nombre = p.nombre
);
