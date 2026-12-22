# Cargas directas en ECU Fuel Academy

- Administración → Academia → cargar video o material.
- Administración → Productos → Archivos → cargar ZIP/PDF u otros archivos privados.
- El navegador solicita una sesión y URLs de fragmentos de 16 MiB; luego envía los bytes directamente a R2, sin base64 ni transferencia por Vercel. La API valida usuario administrador, destino, sesión, número de partes y tamaño real antes de vincular.
- Los endpoints antiguos permanecen disponibles únicamente para cargas ya iniciadas. El nuevo cliente no vuelve automáticamente a ese camino.
- Límites conservados: 5 GiB por archivo de academia, 1 GiB por archivo del catálogo. No se descomprime un ZIP en Vercel.
- No cambia el control de acceso de cursos ni la descarga de compras. Este cambio se limita a las subidas, no al tráfico existente de descargas.

## Antes de activar

En el bucket privado `ecu-fuel-academy`, conservar las reglas CORS existentes y **agregar** una regla específica para el origen autorizado de la página (origen exacto del preview para probar; después https://ecufuelacademy.com y, si se usa, https://www.ecufuelacademy.com). Ejemplo de regla para producción:

```json
{
 "AllowedOrigins": ["https://ecufuelacademy.com"],
 "AllowedMethods": ["PUT"],
 "AllowedHeaders": ["Content-Type"],
 "ExposeHeaders": ["ETag"],
 "MaxAgeSeconds": 3600
}
```

No habilitar acceso público ni usar origen comodín. No reemplazar las reglas existentes. R2 permite hasta 10 minutos por URL de parte, que se renueva al reintentar. Conservar o verificar una política de expiración de multipart incompletos de 7 días. No cambiar otras reglas del bucket.

## Pruebas

`node --test tests/direct-r2-upload.test.mjs` verifica el flujo del JS de administración con un almacenamiento simulado, reintento de parte, validación de tamaño, finalización idempotente, rechazo de sesiones alteradas/ajenas y ausencia de contenido binario en solicitudes a Vercel.

Con credenciales de preview, desde el navegador: crear una lección borrador y un producto borrador exclusivos de prueba; subir MP4 de prueba y ZIP con PDF ficticio, comprobar en Network que PUT va a R2 y que las solicitudes de Vercel son JSON pequeños, verificar tamaño y ETag, reproducir el video como administrador y verificar que usuario sin acceso no obtiene el enlace. Confirmar la asociación privada del ZIP y que no se habilita acceso a un producto no pagado. Borrar los registros y objetos exclusivos de prueba (no tocar datos de clientes). No activar en producción antes de completar esta comprobación.
