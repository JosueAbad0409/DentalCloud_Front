# Verificación de la versión anterior

Se usó la compilación de producción en Chromium con las solicitudes de API dirigidas a Spring Boot local, PostgreSQL temporal y datos sintéticos. No se utilizaron credenciales de la clínica.

- Se verificaron instalación, compilación, arranque local y seis pruebas unitarias con npm test.
- Se revisaron las siete vistas principales con anchos 360, 390, 768 y 1440 px. El odontograma usa su propio desplazamiento horizontal.
- Se comprobó el inicio de sesión de administrador y el cierre. En una simulación de tres respuestas 401 concurrentes se observó una renovación única y se recuperaron las consultas.
- Se creó un paciente por pasaporte y una consulta con procedimiento, factura parcial y abono posterior. Se descargó el CSV de facturas.
- La primera cita se guardó. La segunda con el mismo especialista y hora mostró el conflicto HTTP 409.
- Se probó guardar una versión del odontograma, crear y aprobar un presupuesto, cargar y descargar archivo, registrar consentimiento, crear tratamiento y guardar horarios.

Queda por verificar el despliegue público, el correo de recuperación, la impresión física, los roles con cuentas de la clínica y la persistencia de archivos en almacenamiento remoto.
