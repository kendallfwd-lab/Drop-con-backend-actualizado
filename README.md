# Drop Zone CR

Aplicacion full stack para storefront, administracion, catalogo, pedidos, facturacion y asistentes de IA.

## Estructura

- `frontend/`: React + Vite, imagenes, catalogo, carrito, promociones y dashboard.
- `backend/`: Express, MySQL, autenticacion, servicios de IA, migraciones, seeds y pruebas.
- `backend/n8n/workflows/`: automatizaciones exportadas sin credenciales.
- `frontend/docs/` y `backend/docs/`: documentacion por responsabilidad.

## Ejecucion independiente

```powershell
cd frontend
npm ci
npm run dev
```

```powershell
cd backend
npm ci
npm run dev
```

Para levantar los servicios locales juntos desde la raiz:

```powershell
npm run dev
```

Configura `frontend/.env.example` y `backend/.env.example` sin publicar archivos `.env` reales. MySQL, Gemini y n8n permanecen exclusivamente en el backend.

## Verificacion

```powershell
npm run build:frontend
npm run test:frontend
npm run test:backend
```

La reorganizacion conserva los endpoints, los contratos de API, los datos y el diseño existentes; solo cambia la ubicacion de archivos y las rutas necesarias.
