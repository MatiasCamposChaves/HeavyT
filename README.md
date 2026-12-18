# HeavyT

HeavyT es una aplicación web para entrenadores personales que centraliza la gestión de clientes, rutinas semanales y seguimiento de entrenamientos. Fue desarrollada como proyecto del curso de Ruby on Rails y React impartido por Universidad CENFOTEC y OfficeSpace Software.

## Funcionalidades implementadas

### Autenticación y perfiles

- Registro e inicio de sesión para entrenadores y clientes.
- Recuperación de contraseña mediante código de un solo uso enviado por correo.
- Redirección y autorización según el rol del usuario.
- Edición de perfil y cambio de contraseña.
- Bloqueo de usuarios y restricción de acceso desde el panel administrativo.

### Entrenador

- Generación y renovación de un código para vincular clientes.
- Visualización de clientes vinculados.
- CRUD de rutinas y ejercicios.
- Banco reutilizable de ejercicios.
- Catálogo permanente de 90 ejercicios con imágenes propias de HeavyT, compartido entre entrenadores.
- Organización de ejercicios por día de la semana y cambio de orden.
- Asignación de rutinas por semanas con fecha de vencimiento.
- Historial de entrenamientos de cada cliente.
- Seguimiento del progreso de los clientes.
- Notificaciones de rutinas próximas a vencer o vencidas.
- Extensión o finalización de asignaciones.

### Cliente

- Vinculación con un entrenador mediante código.
- Consulta de rutinas organizadas por día.
- Registro de series, repeticiones, peso y notas de cada ejercicio.
- Historial de entrenamientos y reporte de progreso.
- Notificaciones de nuevas rutinas y fechas de vigencia.

### Administrador

- Panel con estadísticas generales.
- Búsqueda y filtrado de usuarios.
- Consulta y edición de usuarios.
- Bloqueo y desbloqueo de cuentas.

## Tecnologías

- Ruby 4.0 y Ruby on Rails 8.1
- React 19 e Inertia.js
- Vite y Tailwind CSS
- PostgreSQL
- Minitest
- GitHub Actions
- Brakeman, Bundler Audit y npm audit

## Requisitos

- Ruby 4.0.10
- PostgreSQL
- Node.js 24 y npm
- Bundler

## Instalación local

1. Clona el repositorio e ingresa a la carpeta:

   ```bash
   git clone https://github.com/MatiasCamposChaves/HeavyT.git
   cd HeavyT
   ```

2. Instala las dependencias:

   ```bash
   bundle install
   npm ci
   ```

3. Copia `.env.example` como `.env` y configura las credenciales locales de PostgreSQL. Las variables de correo son opcionales durante el desarrollo.

4. Prepara la base de datos:

   ```bash
   bin/rails db:prepare
   bin/rails db:seed
   ```

5. Inicia Rails y Vite:

   ```bash
   bin/dev
   ```

6. Abre `http://127.0.0.1:3000`.

## Catálogo de ejercicios

Las imágenes optimizadas se incluyen en `public/exercise-catalog` y su relación con los 90 ejercicios se guarda en `db/exercise_catalog.json`. No dependen de la carpeta del escritorio ni de servicios externos.

En una base existente, después de ejecutar las migraciones, instala el catálogo sin crear usuarios de demostración:

```bash
bin/rails db:migrate
bin/rails exercise_catalog:install
```

La instalación es idempotente. `db:seed` también instala el catálogo. Los registros permanentes no se pueden editar o eliminar desde el banco; cada entrenador conserva sus ejercicios propios. Las rutinas guardan la referencia al ejercicio principal y al combinado para mostrar sus imágenes a los clientes.

Las dos variantes de prensa son Prensa 45° y Prensa horizontal. Los grupos Hombro, Core, Isquiosurales y Pantorrilla se integran en los grupos existentes Hombros, Abdomen / core, Isquiotibiales y Pantorrillas.

## Administrador inicial

`bin/rails db:seed` instala el catálogo y crea o conserva un único administrador inicial: `matiascampos974@gmail.com`. No genera cuentas de demostración de entrenadores o clientes.

En una base nueva, configura `HEAVYT_ADMIN_PASSWORD` antes de ejecutar los seeds. Puedes personalizar el correo, nombre y teléfono con `HEAVYT_ADMIN_EMAIL`, `HEAVYT_ADMIN_NAME` y `HEAVYT_ADMIN_PHONE`. Las contraseñas no se guardan en el código. Si la cuenta ya existe y no se proporciona una contraseña, conserva la actual.

## Despliegue piloto

La preparación para Render Free + Neon Free + Brevo Free está en [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md). Incluye los límites gratuitos, variables secretas, carga inicial, respaldos y comprobaciones antes de compartir el acceso con el cliente. No se han creado recursos externos automáticamente.

## Calidad y seguridad

Ejecuta las verificaciones locales con:

```bash
bin/rails test
bin/rubocop
bin/brakeman --no-pager
bin/bundler-audit
npm audit --audit-level=high
npm exec vite build
```

GitHub Actions ejecuta estas verificaciones automáticamente en cada pull request y en cada cambio enviado a `main`.

## Arquitectura

Rails gestiona el dominio, la persistencia, la autenticación y la autorización. React renderiza las interfaces mediante Inertia.js, lo que permite mantener rutas y controladores del lado de Rails sin crear una API separada. PostgreSQL almacena usuarios, perfiles, rutinas, asignaciones y resultados de entrenamiento.

## Próximos pasos

- Despliegue público de la aplicación.
- Suscripciones para entrenadores y pagos con Stripe.
- Ampliación de pruebas de sistema de extremo a extremo.
- Mejoras de accesibilidad y experiencia de usuario.

## Estado del proyecto

Proyecto académico en desarrollo activo. Las funciones principales de administración, gestión de rutinas y seguimiento de entrenamientos están implementadas; pagos y despliegue todavía no forman parte de la versión actual.
