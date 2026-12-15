# DentalCloud · Angular

## Versión 4

Consulta [SESION.md](SESION.md) antes de desplegar. Esta versión usa un Worker de Pages e incluye un servidor local compatible con la recuperación de la sesión.

## Versión 3

Para publicar con GitHub sigue [la guía de Cloudflare Pages](CLOUDFLARE.md). Si el backend ya usa Flyway V3, conserva ese despliegue y ajusta solo el origen de Pages en Render.

Los esqueletos reutilizables están en src/app/shared/components/esqueleto. Cada pantalla controla sus cargas mediante fetchData y pending, sin demoras artificiales. Los estilos respetan la preferencia de movimiento reducido. Las confirmaciones, campos de texto y mensajes de SweetAlert2 se gestionan en src/app/core/services/alertas.service.ts. El navegador controla el aviso al cerrar una pestaña con cambios pendientes.

## Instalar la actualización

1. Respalda Supabase y despliega primero DentalCloud-Back. Consulta ARRANQUE_SUPABASE.md. Espera a que Render complete Flyway V3 y el servicio responda en /health.
2. Sustituye los archivos del frontend en la raíz de tu proyecto de Angular, junto a package.json. Mantén los cambios propios que hayas realizado desde la versión anterior. Instala Node 22.22 o 24 y ejecuta npm ci y npm start. Abre http://localhost:5173.
3. En desarrollo, proxy.json redirige /api y /health al servicio de Render. Al cambiar el proxy reinicia Angular. La compilación de producción usa src/environments/environment.ts. Verifica que el dominio de la clínica esté permitido en CORS_ORIGINS del backend.
4. En tu alojamiento conectado a GitHub configura npm ci && npm run build y publica dist/dentalcloud/browser. Las rutas internas de Angular deben resolver a index.html al recargar. No subas claves, archivos de entorno privados ni node_modules.

Abrir-DentalCloud.cmd abre la compilación incluida. Para editar y ver cambios usa npm start. Ejecuta npm run check para probar y recompilar.

## Primer uso

1. En Configuración → Especialidades revisa los nombres importados. Para crear otra escribe solo el nombre, por ejemplo Ortodoncia.
2. En Configuración → Usuarios pulsa Nuevo usuario y elige Odontólogo. Si la persona ya tenía citas o consultas, elige su perfil anterior para conservar el vínculo. Verifica la identidad antes de confirmar. Si es nueva conserva Crear perfil nuevo. Elige una especialidad, escribe el nombre, el correo y una contraseña inicial segura. El teléfono es opcional.
3. En Agenda de citas confirma que aparece el odontólogo con su especialidad. Reserva una cita de prueba. Los perfiles sin cuenta no quedan disponibles para citas nuevas con SEED_DEMO=false.
4. Para cambiar la especialidad de una persona edita su usuario. Para corregir un nombre en todo el catálogo edita la especialidad. Una especialidad en uso queda protegida. La desactivación de una cuenta conserva el historial. Reasigna o cancela las citas pendientes antes de desactivarla.

## Organización

- src/app/admin/configuracion administra clínica, horarios, especialidades, plantillas, auditoría y contraseña.
- src/app/admin/usuarios administra cuentas. core/services/equipo.service.ts realiza las solicitudes y core/utils/cuenta.ts prepara solo los campos permitidos por rol.
- recepcion/agenda y doctor/nueva-consulta utilizan el directorio de profesionales. Los tratamientos tienen categorías comerciales independientes.
- docs/openapi.json documenta los endpoints. Los ejemplos gráficos en docs corresponden a la versión anterior.
"# DentalCloud_Front" 
