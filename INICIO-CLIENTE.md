# DentalCloud · Instalación del cliente

El servidor configurado es https://dentalcloud-di80.onrender.com. La interfaz usa el mismo servidor para la sesión, los datos y la comprobación inicial. No se incluyen contraseñas.

1. Abre la carpeta que contiene package.json. Usa Node 22.22 o 24 y ejecuta npm ci y luego npm start. Abre http://localhost:5173.
2. Usa una cuenta de ensayo del cliente. Los cambios se guardan en su base de datos. Al cambiar desde otro servidor, cierra la pestaña anterior e inicia sesión de nuevo.
3. En UptimeRobot configura un monitor HTTP(S) para https://dentalcloud-di80.onrender.com/health. Si usas un monitor de palabra clave, pide que encuentre "ok":true. Prueba el nuevo monitor antes de retirar el anterior.
4. Para publicar sigue CLOUDFLARE.md. En Render configura CORS_ORIGINS con el origen HTTPS real de Pages sin barra final. En el perfil prod usa solo orígenes HTTPS.
5. Comprueba el inicio de sesión, la carga de la agenda y la recarga con F5. Las rutas /session/* dependen del Worker incluido en public. No publiques con un servidor que solo sirva archivos estáticos.

## Actualización de dependencias

Usa npm ci con el package-lock.json incluido. Se mantiene Angular 20 y se fijan versiones de tar, glob, minimatch y css-what mediante overrides. Al actualizar Angular revisa si siguen siendo necesarios y ejecuta npm audit y npm run check. El módulo de iconos usa @lucide/angular.
