# Piloto gratuito de HeavyT

## Piloto publicado

- Aplicación: [HeavyT](https://heavyt-vr8g.onrender.com).
- Servicio Render Free en Virginia, administrado por el Blueprint del repositorio y con despliegues después de los checks de GitHub.
- Base PostgreSQL 17 en Neon Free, separada de localhost y conectada directamente con TLS.
- Base inicial: un administrador y 90 ejercicios permanentes con sus imágenes. No se importaron los usuarios ni las rutinas de desarrollo.
- Verificado: `/up`, inicio y cierre de sesión del administrador, logo y las 90 imágenes públicas con HTTP 200.
- Recuperación: solicitud desde la app publicada y entrega a Gmail confirmada en Brevo. No se cambió la contraseña del administrador durante la prueba.
- Remitente configurado: `heavyt974@gmail.com`. Brevo sustituye el dominio de envío por `brevosend.com` y mantiene el Gmail como dirección de respuesta. La clave está restringida al correo transaccional y guardada como secreto en Render.
- Respaldo inicial privado creado en `tmp/backups`, excluido de Git. Los respaldos diarios no están automatizados; seguir el procedimiento de esta guía.

Antes de dar acceso al cliente, registrar sus cuentas en esta base y comprobar con ellas la creación, asignación y registro de una rutina. Los datos y cuentas de localhost no se sincronizan automáticamente con la app publicada.

## Servicios elegidos

- **Render Free:** Rails e Inertia/React en el mismo servicio. `render.yaml` declara el plan gratuito y no crea una base de pago.
- **Neon Free:** PostgreSQL externo; no usar la base gratuita de Render, que vence a los 30 días.
- **Brevo Free:** correo transaccional por HTTPS, sin depender de los puertos SMTP bloqueados en Render Free.

El costo puede mantenerse en cero dentro de las cuotas gratuitas. Es un piloto para pocos usuarios: no garantiza disponibilidad, capacidad ni soporte de producción. Elegir siempre Free y revisar las condiciones al registrarse; las políticas de los proveedores pueden cambiar.

Fuentes: [Render Free](https://render.com/docs/free), [Neon Free](https://neon.com/docs/introduction/plans), [Brevo Free](https://help.brevo.com/hc/en-us/articles/208580669-FAQs-What-are-the-limits-of-the-Free-plan).

## Límites

- Render suspende el servicio tras 15 minutos sin tráfico; la siguiente visita puede tardar aproximadamente un minuto. No se usan tareas de ping para evitar esa suspensión.
- Neon Free incluye actualmente 1 GB por proyecto, 100 CU-horas al mes y 5 GB de transferencia pública al mes. Suspende el cómputo tras 5 minutos sin actividad. Al agotar cuotas, el acceso puede quedar limitado; no hay que activar un plan de pago sin decidirlo previamente.
- Brevo Free permite 300 correos diarios, incluye su marca y requiere verificar el remitente y habilitar el envío transaccional.
- La recuperación de Neon Free es limitada: hasta 6 horas y 1 GB de cambios. Conservar respaldos privados adicionales.
- Caché, trabajos y Action Cable usan memoria en una sola instancia. La recuperación de contraseña se envía de forma síncrona; no depende de una cola que se perdería al reiniciar. Antes de incorporar trabajos persistentes o varias réplicas, configurar nuevamente Solid Queue/Cache/Cable.
- Las 90 imágenes del catálogo viajan en el repositorio. No se necesita almacenamiento de archivos adicional. Las futuras imágenes subidas por usuarios requerirán almacenamiento externo persistente.

## 1. Crear Neon

1. Crear una cuenta y un proyecto **Free**, preferiblemente en una región cercana a Virginia, donde se alojará Render.
2. Crear una base PostgreSQL 17 vacía exclusiva para HeavyT, compatible con el cliente de respaldo del contenedor. No usar la base local ni otra con datos ajenos al proyecto.
3. Copiar la conexión **directa**, con `sslmode=require`, para `DATABASE_URL`. Las migraciones de este piloto usan esa misma conexión y no un pooler en modo transacción.
4. Guardarla como secreto en Render; nunca incluirla en Git ni en documentación pública.

## 2. Configurar Brevo

1. Crear una cuenta **Free** y completar la activación del servicio transaccional.
2. Agregar un remitente HeavyT y verificar el correo recibido. El correo verificado será `MAIL_FROM`.
3. Crear una API key y guardarla como secreto `BREVO_API_KEY` en Render.
4. Un dominio propio autenticado es preferible. Para el piloto, Brevo admite verificar una dirección personal y puede reemplazar su dominio por `brevosend.com`; esto no equivale a autenticar el dominio Gmail. Revisar aprobación y entregabilidad antes de dar acceso al cliente.

Fuentes: [Crear remitente](https://help.brevo.com/hc/en-us/articles/208836149-Create-a-new-sender-From-name-and-From-email), [Sustitución del dominio](https://help.brevo.com/hc/en-us/articles/16045394674066-Troubleshooting-Domain-authentication), [API transaccional](https://developers.brevo.com/docs/send-a-transactional-email).

## 3. Crear el servicio Render

1. Conectar el repositorio GitHub y crear un Blueprint usando `render.yaml`, o crear manualmente un Web Service con runtime Ruby y plan **Free**.
2. Build: `bash bin/render-build.sh`. Start: `ruby bin/start-production`. Health check: `/up`.
3. Usar Ruby 4.0.10, indicado en `.ruby-version`, y Node 24. El Blueprint configura Node.
4. Configurar las variables siguientes antes de arrancar. En el panel, consultar el subdominio asignado y usarlo en `APP_HOST`; el primer intento puede fallar hasta completar este dato y volver a desplegar.

| Variable | Valor |
| --- | --- |
| `RAILS_ENV` | `production` |
| `DATABASE_URL` | Conexión directa de Neon con TLS |
| `SECRET_KEY_BASE` | Generado por Render; conservarlo entre despliegues |
| `APP_HOST` | Solo el dominio asignado, como `heavyt-xxxxx.onrender.com`, sin `https://` ni ruta |
| `MAIL_FROM` | Remitente verificado en Brevo |
| `BREVO_API_KEY` | API key secreta de Brevo |
| `HEAVYT_ADMIN_EMAIL` | `matiascampos974@gmail.com` |
| `HEAVYT_ADMIN_PASSWORD` | Contraseña inicial fuerte, guardada solo como secreto |
| `HEAVYT_ADMIN_NAME` | Opcional: nombre del administrador |
| `HEAVYT_ADMIN_PHONE` | Opcional: teléfono del administrador |

Para generar una clave fuera de Render: `ruby -rsecurerandom -e 'puts SecureRandom.hex(64)'`. No ejecutar esto dentro de un log público. `RAILS_MASTER_KEY` solo es necesario si se agregan secretos a las credenciales cifradas de Rails; esta configuración utiliza variables del entorno.

El arranque ejecuta migraciones, instala el catálogo idempotentemente y crea el administrador si no existe. Si ya existe, conserva su contraseña y estado. La creación del entrenador y la limpieza hechas en localhost no viajan con Git: registrar al entrenador en la app publicada o crearlo con un comando administrativo autorizado.

Render Free no tiene pre-deploy command ni shell, por eso estas tareas van en el arranque. Usar una sola instancia y migraciones compatibles durante los despliegues. La configuración espera que pasen los checks de GitHub antes de desplegar cambios posteriores.

## 4. Validar antes de compartir el enlace

- `/up` responde correctamente y el acceso a la app usa HTTPS.
- Iniciar sesión con el administrador; no aparecen usuarios de demostración.
- Registrar el entrenador del cliente y comprobar los 90 ejercicios y sus imágenes.
- Crear una rutina, asignarla a un cliente y guardar un entrenamiento.
- Solicitar recuperación de contraseña para una cuenta de prueba propia y comprobar el correo, la URL HTTPS y el cambio de contraseña.
- Reiniciar o volver a desplegar: usuarios y rutinas persisten y el catálogo no se duplica.
- Comprobar consumo y memoria; ampliar recursos solamente tras decidir pasar a pago.

## Respaldos y restauración

Con `pg_dump` de la misma versión mayor que el servidor o una más reciente y `DATABASE_URL` configurada **en una terminal privada**, ejecutar `ruby bin/backup-database`. El comando genera un archivo en `tmp/backups`, ignorado por Git. Copiarlo a un almacenamiento privado. Hacerlo diariamente mientras se use el piloto y antes de migraciones o cambios importantes; no depender únicamente de las 6 horas de recuperación de Neon.

Para restaurar, crear una base Neon vacía diferente y guardar sus credenciales en un archivo privado de servicios libpq y su archivo de contraseñas (`pg_service.conf` / `pgpass`). Ejecutar `pg_restore --no-owner --no-acl --dbname "service=heavyt_restore" ruta/al/respaldo.dump`. Probar la restauración antes de sustituir `DATABASE_URL` del servicio. No restaurar sobre una base con usuarios activos ni utilizar `--clean` sin una revisión previa.

## Paso a pago

Se puede conservar Neon y ampliar el servicio Render para quitar la suspensión y ganar memoria. Otra opción es mover PostgreSQL a un proveedor administrado de pago mediante respaldo/restauración. Elegir un dominio propio, autenticar el remitente, ampliar la retención de respaldos y configurar trabajos persistentes si se necesitan. El código de Rails/React y el catálogo no requieren reescritura.
