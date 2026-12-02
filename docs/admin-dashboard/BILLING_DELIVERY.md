# Facturación y WhatsApp manual-asistido

La migración `npm --prefix backend run migrate:billing` crea snapshots de teléfono por pedido/factura, metadatos de documentos e historial de preparación de entregas.

Rutas administrativas:

- `GET /api/admin/invoices/:id/whatsapp/recipient`: recupera y normaliza el contacto asociado al pedido.
- `POST /api/admin/invoices/:id/whatsapp/prepare`: genera un mensaje y un enlace `wa.me` para revisión y envío manual.
- `GET /api/admin/invoices/:id/whatsapp/history`: muestra los intentos preparados y sus estados.

El flujo no automatiza WhatsApp Web ni marca un mensaje como enviado. Para envíos automáticos se requiere configurar y aprobar WhatsApp Business Cloud API, sus credenciales, plantillas y webhooks.

Los comprobantes continúan siendo documentos comerciales internos y no sustituyen una factura electrónica oficial.
