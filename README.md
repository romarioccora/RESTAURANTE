# Restaurant QR

Sistema web de restaurante con menú digital por QR, carrito, pago simulado, cocina, mozo, administración y asistente IA Groq.

## Flujo del cliente

1. El administrador inicia sesión y genera el QR de cada mesa.
2. El cliente escanea el QR y abre `/pages/menu.html?token=...`.
3. El menú carga categorías y productos disponibles desde la API.
4. El cliente elige cantidades y agrega productos al carrito de la sesión de mesa.
5. En el pago selecciona Yape, Plin o tarjeta. El modo actual es de **simulación**: no cobra dinero real; registra el pago como pagado y confirma el pedido.
6. El pedido aparece en Cocina. Cocina lo pasa a `en_preparacion` y luego a `listo`.
7. Mozo ve únicamente pedidos listos y confirma su entrega. Al finalizar el último pedido activo, la mesa y su sesión se liberan.

## Requisitos

- Node.js 18 o superior.
- MySQL 8 (Railway MySQL).
- API Key de Groq para el asistente.
- URL pública del servicio para generar QR válidos.

## Configuración local

1. Copia `.env.example` a `.env`.
2. Completa DB_HOST, DB_PORT, DB_USER, DB_PASSWORD, DB_NAME, JWT_SECRET y GROQ_API_KEY.
3. En local usa `CLIENT_URL=http://localhost:3000`.
4. Instala dependencias: `npm install`.
5. Prepara las tablas y aplica la migración: `npm run db:setup`.
6. Si aún no existe una cuenta administradora, ejecuta `npm run crear:admin` y sigue las preguntas para crearla.
7. Inicia: `npm run dev`.
8. Abre `http://localhost:3000`.

## Railway

Configura las variables del servicio Node:

- `PORT` (Railway la proporciona).
- `RAILWAY_PUBLIC_DOMAIN` (Railway la proporciona al generar dominio público) o `CLIENT_URL=https://TU-DOMINIO.up.railway.app`.
- `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_NAME` con los datos del plugin MySQL de Railway.
- `JWT_SECRET` con una cadena aleatoria larga.
- `GROQ_API_KEY` y `GROQ_MODEL`.

El backend y el frontend se sirven desde el mismo servicio Express; por eso `CLIENT_URL` debe apuntar al dominio público de este servicio, no a `localhost` ni al puerto 5173.

Después de configurar la base de datos, ejecuta una sola vez `npm run db:setup` para crear tablas y aplicar la migración 003. En Railway puede ejecutarse desde la terminal del proyecto conectado.

## Roles

- Administrador: gestión general.
- Mozo: consulta pedidos listos y confirma entregas.
- Cocina: inicia preparación y marca pedidos como listos.

La base de datos conserva el rol heredado de cajero para compatibilidad con instalaciones anteriores, pero no forma parte del flujo operativo principal.

## Scripts

- `npm start`: servidor de producción.
- `npm run dev`: servidor con Nodemon.
- `npm run db:setup`: crea tablas y aplica migraciones.
- `npm test`: comprobaciones automatizadas del proyecto.

## Seguridad y pagos

Los pagos de Yape, Plin y tarjeta son simulados. No se integra una pasarela financiera real ni se debe presentar esta simulación como un cobro auténtico. No subas `.env` a Git ni compartas tus credenciales de Railway o Groq.
