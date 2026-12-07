# Drop Zone CR · Christmas Admin Experience 2026

El tema navideño está integrado únicamente en el panel administrativo. La tienda pública, las rutas del backend, MySQL y las automatizaciones no se modifican.

## Activación

En el panel administrativo se puede elegir:

- **Automático en diciembre**: usa la zona horaria `America/Costa_Rica`.
- **Activado permanentemente**: fuerza el diseño navideño.
- **Desactivado**: restaura el diseño original.

La preferencia se guarda localmente en `dropzone-christmas-theme` y se sincroniza entre pestañas mediante el evento `storage`.

## Integración

- `frontend/src/features/admin/christmasTheme.js`: gestor de preferencia y aplicación del atributo `data-seasonal-theme`.
- `frontend/src/features/admin/styles/christmas-theme.css`: tokens, decoraciones, estados responsive y accesibilidad.
- `frontend/public/christmas/`: SVG locales del kit navideño.
- `frontend/src/features/admin/pages/AdminDashboard.jsx`: selector y montaje del tema sobre el root administrativo.

Las decoraciones usan `pointer-events: none`, se ocultan o reducen en pantallas pequeñas y respetan `prefers-reduced-motion`.

## Verificación local

Ejecutá `npm run build` para comprobar la compilación. Para revisar la experiencia, inicia el stack con `npm run dev`, entra a `/admin` y usa el selector del tema. El modo `off` debe dejar el dashboard con sus estilos originales.
