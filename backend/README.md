# Backend Drop Zone CR

API Express y servicios MySQL del proyecto. Las variables privadas se configuran en `.env` a partir de `.env.example`.

```powershell
npm ci
npm run dev
```

Las migraciones y seeds se ejecutan desde `backend/`. Los workflows de n8n están en `n8n/workflows/` y no incluyen credenciales.
