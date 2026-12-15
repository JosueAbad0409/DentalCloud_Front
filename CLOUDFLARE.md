# Publicar DentalCloud en Cloudflare Pages desde GitHub

## 1. Verificar el backend

En Render comprueba que el despliegue de DentalCloud incluye las especialidades (commit 13b59dc o posterior). En el registro de Flyway, el esquema dental debe estar en versión 3 o superior. Comprueba https://dentalcloud-di80.onrender.com/health. El estado de salud por sí solo no confirma la migración.

## 2. Subir el frontend

Descomprime DentalCloud_Front_v4.zip. En tu repositorio de frontend deben quedar package.json, angular.json y src directamente en la raíz. Conserva el repositorio Java aparte. Sube también package-lock.json, .nvmrc, public/_headers y los archivos de configuración. No agregues node_modules, dist, claves JWT ni contraseñas. Usa una rama y revisa las diferencias si hiciste cambios locales posteriores.

Para probar en tu equipo ejecuta npm ci y npm start con Node 22.22 o 24. Abre http://localhost:5173. En desarrollo proxy.json apunta a Render. Usa datos de prueba, porque la API configurada es la del servicio real.

## 3. Conectar Pages

En https://dash.cloudflare.com abre Workers & Pages, Create application, Continue to Pages e Import an existing Git repository. Conecta GitHub y autoriza únicamente el repositorio del frontend. Configura el proyecto y selecciona Save and Deploy.

| Campo | Valor |
| --- | --- |
| Production branch | main |
| Framework preset | None |
| Build command | npm run build |
| Build output directory | dist/dentalcloud/browser |
| Root directory | Dejar vacío si package.json está en la raíz |
| NODE_VERSION | 22.22.0 |

Para compilar desde una carpeta interna elige la carpeta que contiene package.json como raíz. La ruta de salida se mantiene relativa a esa carpeta. Pages instala las dependencias antes de la compilación. Deja activada la publicación de main. Si quieres ahorrar compilaciones, limita las ramas que generan vistas previas.

## 4. Conectar Render

Copia la URL estable de producción que te dio Pages. En Render, DentalCloud, Environment, edita CORS_ORIGINS. Utiliza el origen completo con https, sin barra final ni rutas. Ejemplo ficticio para un proyecto llamado dentalcloud-ejemplo:

```dotenv
CORS_ORIGINS=https://dentalcloud-ejemplo.pages.dev
```

Reemplaza el ejemplo con tu origen real. Si ya existen otros orígenes necesarios, conserva los autorizados y separa las entradas con comas. Evita comodines y URLs temporales de vista previa. Guarda el cambio y espera el reinicio de Render. La dirección de la API se configura en src/environments/environment.ts. Si cambia el dominio de Render, actualiza también public/_headers y proxy.json.

## 5. Probar y actualizar

- Abre la dirección de producción, inicia sesión y revisa la agenda, los pacientes y Configuración → Especialidades.
- Si solo falla el inicio de sesión desde Pages, revisa en Red del navegador la petición OPTIONS, el origen permitido en Render y el estado del backend. Nunca compartas tokens ni contraseñas.
- Recarga /agenda. Pages sirve index.html para rutas internas al no existir un 404.html en la raíz. La sesión válida se recupera al recargar en la misma pestaña.
- Para actualizar el sitio edita el código y sube tus cambios a main. No vuelvas a subir un ZIP en cada cambio.
- Despliega desde GitHub para activar public/_worker.js y public/_routes.json. La ruta /session requiere ejecución de servidor. Lee SESION.md.

## Documentación de Cloudflare

- https://developers.cloudflare.com/pages/get-started/git-integration/
- https://developers.cloudflare.com/pages/configuration/serving-pages/
- https://developers.cloudflare.com/pages/platform/limits/
