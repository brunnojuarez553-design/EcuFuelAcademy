# ECU Fuel Academy

Plataforma web de electrónica automotriz, tienda, centro de calibraciones y academia online.

## Desarrollo y despliegue

- `npm ci`
- Configurar `SUPABASE_URL` y `SUPABASE_PUBLISHABLE_KEY` en el entorno.
- `npm run build` genera la configuración pública en `dist/config.js`.
- Vercel publica el directorio `dist`.

La autenticación y los permisos se gestionan en Supabase. Las claves privadas pertenecen exclusivamente al backend.
