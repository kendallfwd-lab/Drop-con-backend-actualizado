# Drop Zone CR

Aplicación full-stack para storefront, administración, catálogo, pedidos, facturación y asistentes de IA.

## Estructura

- `frontend/`: React + Vite, imágenes, catálogo, carrito, promociones y dashboard.
- `backend/`: Express, MySQL, autenticación, servicios de IA, migraciones, seeds y pruebas.
- `backend/n8n/workflows/`: automatizaciones exportadas sin credenciales.
- `scripts/`: arranque coordinado y verificación del stack local.

## Ejecutar desde un clon limpio

Requisitos: Node.js 20 LTS o superior, npm y MySQL 8.

Instalá las dependencias de cada paquete y copiá la plantilla privada del backend:

```powershell
npm --prefix frontend ci
npm --prefix backend ci
Copy-Item backend/.env.example backend/.env
```

Editá `backend/.env` localmente. Nunca lo subás al repositorio. Como mínimo configurá las credenciales de MySQL y un `JWT_SECRET` aleatorio de 32 caracteres o más:

```dotenv
NODE_ENV=development
PORT=4000
FRONTEND_ORIGIN=http://127.0.0.1:5173
COOKIE_SECURE=false
```

Prepará el esquema y catálogo:

```powershell
npm --prefix backend run schema
npm --prefix backend run seed:catalog
```

Para acceder al panel, configurá `ADMIN_EMAIL` y `ADMIN_PASSWORD` privados en `backend/.env`, y ejecutá:

```powershell
npm --prefix backend run create-admin
```

Iniciá los tres servicios con un único comando desde la raíz:

```powershell
npm run dev
```

El stack reserva estrictamente:

- Frontend Vite: `http://127.0.0.1:5173`
- API Express/MySQL: `http://127.0.0.1:4000`
- Catálogo local: `http://127.0.0.1:3001`

Si un puerto está ocupado, el arranque se detiene antes de crear procesos y muestra cuál liberar. No ejecutés otro `json-server` junto a `npm run dev`.

## Verificar la conexión frontend-backend

Con el stack en ejecución, abrí otra terminal y corré:

```powershell
npm run verify:stack
```

La verificación comprueba la conexión de MySQL mediante `/api/health`, el catálogo local, el proxy de Vite hacia `/api/catalog/products` y que una ruta administrativa responda `401` sin sesión.

## Comandos de calidad

```powershell
npm run build:frontend
npm run test:frontend
npm run test:backend
npm run verify:stack
```

También están disponibles `npm run build` y `npm test` como atajos para frontend.

## Producción

Frontend y backend se despliegan como servicios distintos. Durante el build del frontend, configurá `VITE_ADMIN_API_URL=https://api.tu-dominio.com`; nunca puede apuntar a `127.0.0.1` en producción. En el backend configurá:

```dotenv
NODE_ENV=production
FRONTEND_ORIGIN=https://tu-dominio.com
COOKIE_SECURE=true
JWT_SECRET=un-secreto-privado-de-32-caracteres-o-mas
```

La plantilla pública del frontend está en `frontend/.env.example`. Copiala a `frontend/.env.production` (archivo ignorado por Git), reemplazá el dominio por la URL HTTPS real y ejecutá `npm --prefix frontend run build`. Las claves de MySQL, JWT, Gemini y n8n solo viven en `backend/.env` o en el gestor de secretos del proveedor de despliegue.

La API requiere un entorno Node compatible, MySQL accesible y sus variables privadas. Las claves de Gemini y n8n son opcionales y también deben permanecer fuera de Git. No se suben `.env`, contraseñas, tokens ni datos reales.

## Datos comerciales

Las imágenes actuales son ilustraciones de demostración, no fotos verificadas del inventario real. Antes de publicar una oferta, confirmá físicamente versión, color, compatibilidad, disponibilidad, estado, contenido de caja y garantía.

## Drop Zone Logistics

El checkout registra el pedido antes de abrir WhatsApp, valida precios, variantes, descuentos y existencias en el backend, y entrega un token seguro para **Rastrear pedido**. El administrador dispone del apartado **Entregas** con estados versionados y auditoría.

En una base existente, creá primero un respaldo y luego ejecutá `npm --prefix backend run migrate:logistics`. En un clon nuevo, `npm --prefix backend run schema` aplica el esquema y la migración. MySQL conserva solamente el hash del token de seguimiento.

Los comprobantes son internos y no sustituyen facturas electrónicas fiscales. n8n, WhatsApp Cloud e Instagram permanecen desactivados hasta configurar y verificar credenciales autorizadas.
