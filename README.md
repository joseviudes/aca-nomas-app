# AcáNomás

Directorio web de negocios locales: los vecinos encuentran comercios de su localidad, ven si están abiertos ahora, guardan favoritos y dejan reseñas.

## Estado

**Versión 1.0.** El MVP, el Sprint 5 y la épica de calidad y entrega (EP-06) están completos: API REST, web pública, panel de dueños con moderación de administradores, pruebas unitarias, de integración y de punta a punta, y despliegue en Supabase, Render y Vercel. Qué hace el sistema: [ERS](docs/ers.md). Cómo se pone en línea: [guía de despliegue](docs/guia-de-despliegue.md).

## Aplicación en línea

Las tres piezas están desplegadas y funcionando:

| Pieza | URL | Hosting |
|---|---|---|
| Web pública | [acanomas-web.vercel.app](https://acanomas-web.vercel.app) | Vercel |
| Panel del dueño | [acanomas-panel.vercel.app](https://acanomas-panel.vercel.app) | Vercel |
| API | [acanomas-api.onrender.com/api](https://acanomas-api.onrender.com/api) | Render |

La base de datos y las fotos están en Supabase (D-71).

Dos cosas para tener en cuenta al probarla:

- La API usa el plan gratuito de Render, que suspende el servicio cuando no se usa. El primer pedido después de un rato puede tardar unos segundos mientras se despierta. Para comprobar que está arriba, `GET /api/health` responde `{"status":"ok"}`.
- Swagger solo se publica en desarrollo (`http://localhost:3000/api/docs`). En producción la documentación interactiva está apagada.

## Qué incluye hoy

El repositorio reúne tres aplicaciones independientes:

- **API (`backend/`):** autenticación con cookie `httpOnly` y roles (`owner`, `customer`, `admin`), catálogo público con localidades, rubros, horarios y cercanía, favoritos, reseñas con puntaje ponderado, moderación de comercios, baja lógica (*soft delete*), fotos JPG, PNG o WebP de hasta 5 MB (en disco local o Supabase Storage) y avisos por correo (consola o Resend).
- **Web pública (`web/`):** buscador de negocios por localidad, rubro, texto y filtro "abiertos ahora", mapa interactivo, ficha pública con canales de contacto y horarios, modal flotante de acceso para vecinos, favoritos en `/guardados` y reseñas con estrellas.
- **Panel (`panel/`):** gestión del comercio para dueños (alta y edición de ficha con pin en el mapa, foto, horario semanal, "hoy no abro", pausa y baja lógica) y pantalla de moderación para administradores en `/admin/solicitudes`.

## Stack

- **Backend:** Node.js, Express 5, TypeScript (ESM), Zod y Swagger (OpenAPI 3.1)
- **Web pública:** Next.js, React, Tailwind CSS, Leaflet y TypeScript (D-27)
- **Panel:** Vite, React, React Router, Tailwind CSS, Leaflet y TypeScript (SPA)
- **Base de datos:** PostgreSQL 17 con Prisma
- **Almacenamiento y correos:** disco local o Supabase Storage para las fotos; consola o Resend para correos transaccionales
- **Desarrollo local:** Docker para PostgreSQL y, de forma opcional, para las tres aplicaciones (D-26, D-33)
- **Pruebas:** Vitest (unitarias e integración) y Playwright (pruebas de punta a punta en `web/` y `panel/`)

## Estructura

```
backend/   API REST (código en src/, pruebas en tests/, base de datos en prisma/)
web/       Web pública con Next.js (D-27)
panel/     Panel del dueño y moderación admin, SPA con Vite y React
docs/      ERS, decisiones, épicas e historias, modelo de datos, diseño de la API, diseño visual, despliegue y escenarios de Postman (D-35)
```

## Cómo se usa

| Quién | Qué hace | Dónde |
|---|---|---|
| **Visitante** | Busca por texto, rubro y localidad, filtra "abierto ahora", ordena por cercanía, mira el mapa y abre la ficha para contactar al negocio por WhatsApp o Instagram | Web pública |
| **Vecino** | Con una cuenta guarda favoritos (`/guardados`) y deja reseñas de 1 a 5 estrellas | Web pública |
| **Dueño** | Crea su ficha con foto y ubicación, carga el horario semanal y marca "hoy no abro" o pausa. La ficha se publica cuando un administrador la aprueba | Panel |
| **Administrador** | Aprueba o rechaza las fichas en `/admin/solicitudes` | Panel |

Para probarlo sin crear cuentas, usar las del [seed](#cuentas-del-seed).

## Requisitos

| Herramienta | Versión | Para qué |
|---|---|---|
| [Node.js](https://nodejs.org) | 24.15 o posterior (está en `.nvmrc`) | Correr el backend, la web y el panel. Con `nvm` o `fnm`, `nvm install` instala la versión de `.nvmrc` y `nvm use` la elige. La web pide la 24.15 porque sus pruebas usan jsdom. Cada app instala sus propias dependencias con `npm install`: no hace falta nada global |
| [Docker](https://www.docker.com) | Docker Desktop, o Docker Engine con Compose v2 o superior | Levantar PostgreSQL (y las apps, si no se instala Node). El comando es `docker compose` (con espacio); el viejo `docker-compose` (con guion) no está soportado |
| [Git](https://git-scm.com) | cualquier versión reciente | Clonar el repositorio |

No hace falta instalar PostgreSQL: corre en un contenedor de Docker. Si ya hay uno instalado en la máquina, no hay conflicto: el contenedor usa el puerto `5433` (D-24).

## Cómo levantar el proyecto

Los comandos funcionan en PowerShell, en Git Bash y en Linux o macOS.

1. Clonar el repositorio y entrar en la carpeta:
   ```
   git clone https://github.com/joseviudes/aca-nomas-app.git
   cd aca-nomas-app
   ```
2. Levantar la base de datos:
   ```
   docker compose up -d
   ```
3. Esperar a que la base esté lista. Este comando tiene que mostrar `(healthy)` en la columna `STATUS`; si muestra `(health: starting)`, esperar unos segundos y repetir:
   ```
   docker compose ps
   ```
4. Crear el archivo de variables de entorno de la API. Los valores de ejemplo ya apuntan a la base del paso 2, así que no hace falta cambiarlos en desarrollo. Qué significa cada variable: [Variables de entorno](#variables-de-entorno).
   ```
   cp backend/.env.example backend/.env
   ```
5. Instalar las dependencias del backend. También genera el cliente de Prisma:
   ```
   cd backend
   npm install
   ```
6. Crear las tablas (aplica las migraciones):
   ```
   npm run db:migrate
   ```
7. Cargar los datos ficticios de desarrollo:
   ```
   npm run db:seed
   ```
8. Levantar el backend:
   ```
   npm run dev
   ```
   Para comprobar que anda, abrir `http://localhost:3000/api/health`. Tiene que responder `{"status":"ok"}`. Todos los endpoints, para verlos y probarlos, están en **Swagger**: `http://localhost:3000/api/docs` (D-34).
9. Levantar la web y el panel, cada uno en otra terminal y desde la raíz del repositorio. No necesitan configuración adicional en desarrollo: ya apuntan a la API del paso 8 (si querés cambiar algo, ver [Variables de entorno](#variables-de-entorno)).
   ```
   cd web
   npm install
   npm run dev
   ```
   ```
   cd panel
   npm install
   npm run dev
   ```
   La web queda en `http://localhost:3001` y el panel en `http://localhost:3002`. Si solo se trabaja en el backend, este paso no hace falta.

| App | Carpeta | Puerto | Comando |
|---|---|---|---|
| Base de datos | — | 5433 | `docker compose up -d` |
| API | `backend/` | 3000 | `npm run dev` |
| Web pública | `web/` | 3001 | `npm run dev` |
| Panel (dueños y admin) | `panel/` | 3002 | `npm run dev` |

### Solo con Docker, sin instalar Node

Después de clonar, un solo comando levanta lo que se elija en modo desarrollo. Se recarga al guardar y la API aplica las migraciones al arrancar (D-26, D-33):

| Quiero levantar | Comando |
|---|---|
| Todo: base, API, web y panel | `docker compose --profile full up --watch` |
| La base y la API | `docker compose --profile api up --watch` |
| Solo la base | `docker compose up -d` |

Los perfiles (`api`, `web`, `panel`, `full`) se combinan, y se puede mezclar Docker con `npm run dev`. La primera vez, cargar los datos con `docker compose exec api npm run db:seed`. El día a día (apagar, resetear la base, traer migraciones nuevas) está en [docs/entorno-local.md](docs/entorno-local.md).

### Cuentas del seed

Todas usan la contraseña `acanomas123`. Son datos ficticios que solo existen en la base local.

| Email | Rol | Uso |
|---|---|---|
| `admin@example.com` | Administrador (`admin`) | Moderación de solicitudes en `/admin/solicitudes` |
| `owner1@example.com` a `owner20@example.com` | Dueño (`owner`) | Gestión de su comercio en el panel |
| `customer1@example.com` a `customer3@example.com` | Vecino / cliente (`customer`) | Favoritos en `/guardados` y reseñas en la web |

## Comandos del backend

Se corren dentro de `backend/`.

| Comando | Qué hace |
|---|---|
| `npm run dev` | Levanta el backend y lo reinicia al guardar un cambio |
| `npm test` | Corre las pruebas unitarias y de integración con Vitest |
| `npm run lint` | Revisa el código con ESLint |
| `npm run format` | Formatea el código con Prettier |
| `npm run typecheck` | Revisa los tipos de TypeScript |
| `npm run build` | Compila a `dist/` |
| `npm run db:migrate` | Aplica migraciones en desarrollo. Si cambió `schema.prisma`, crea una migración nueva |
| `npm run db:migrate:deploy` | Aplica las migraciones pendientes en staging o producción, sin crear nuevas |
| `npm run db:bootstrap` | Carga los datos iniciales de producción (localidades, rubros y administrador inicial) de forma segura e idempotente, sin borrar datos existentes |
| `npm run db:seed` | Borra los datos locales y vuelve a cargar los datos ficticios de desarrollo |
| `npm run db:generate` | Regenera el cliente de Prisma |
| `npm run contract:export` | Exporta `backend/openapi.json` desde los esquemas Zod |

## Pruebas de punta a punta (Playwright E2E)

Tanto la web pública como el panel tienen pruebas de punta a punta con Playwright:

| App | Carpeta | Comando |
|---|---|---|
| Web pública | `web/` | `npm run test:e2e` |
| Panel (dueños y admin) | `panel/` | `npm run test:e2e` |

Requieren la base de datos y la API levantadas (y los navegadores de Playwright instalados con `npx playwright install` la primera vez). Cada PR corre en GitHub Actions `lint`, `format:check`, `typecheck`, `test` y `build` de las tres apps, además de las pruebas de punta a punta (D-56). Cómo correrlas en local: [docs/entorno-local.md](docs/entorno-local.md#pruebas-de-punta-a-punta-de-la-web).

## Variables de entorno

Las variables de entorno son valores de configuración (la dirección de la base, claves, URLs) que se leen de un archivo en vez de escribirse en el código. Cada app tiene el suyo, con un `.env.example` de muestra que dice para qué sirve cada variable. Nunca subir secretos ni archivos `.env` al repositorio.

| App | Archivo de muestra | Se copia a | En desarrollo |
|---|---|---|---|
| API | [`backend/.env.example`](backend/.env.example) | `backend/.env` | **Copiarlo** antes de levantar la API (paso 4) |
| Web pública | [`web/.env.example`](web/.env.example) | `web/.env.local` | Opcional: sin el archivo usa los mismos valores del ejemplo |
| Panel | [`panel/.env.example`](panel/.env.example) | `panel/.env.local` | Opcional: sin el archivo usa los mismos valores del ejemplo |

### En desarrollo

Con copiar `backend/.env.example` alcanza: los valores de ejemplo funcionan tal cual con la base de Docker. Estas son las que importan:

| Variable | App | Valor de ejemplo | Para qué |
|---|---|---|---|
| `DATABASE_URL` | API | `postgresql://postgres:postgres@localhost:5433/aca_nomas` | Conexión a la base de Docker (puerto `5433`) |
| `PORT` | API | `3000` | Puerto de la API |
| `CORS_ORIGINS` | API | `http://localhost:3001,http://localhost:3002` | Orígenes de la web y del panel que pueden llamar a la API |
| `NEXT_PUBLIC_API_URL` | Web | `http://localhost:3000/api` | Dirección de la API, con `/api` y sin `/` final |
| `NEXT_PUBLIC_PANEL_URL` | Web | `http://localhost:3002` | Dirección del panel (enlaces de ingreso y registro) |
| `VITE_API_URL` | Panel | `http://localhost:3000/api` | Dirección de la API, con `/api` y sin `/` final |
| `VITE_WEB_URL` | Panel | `http://localhost:3001` | Dirección de la web pública |

El resto de las variables de `backend/.env.example` (`JWT_SECRET`, `STORAGE_DRIVER`, `EMAIL_DRIVER`, etc.) están comentadas porque en desarrollo no hacen falta: las fotos se guardan en el disco y los correos se imprimen en la consola.

Todo lo que empieza con `NEXT_PUBLIC_` o `VITE_` llega al navegador: nunca poner secretos ahí.

### En producción

Estos son los valores recomendados para el despliegue. Cómo cargarlos en Render, Vercel y Supabase: [guía de despliegue](docs/guia-de-despliegue.md).

**API (`backend/`)**

| Variable | Valor recomendado en producción | Para qué |
|---|---|---|
| `NODE_ENV` | `production` | Activa validaciones estrictas de entorno y cookies seguras |
| `DATABASE_URL` | Cadena de PostgreSQL | Conexión a la base de datos |
| `JWT_SECRET` | Al menos 32 caracteres aleatorios | Firma de los JWT de sesión (obligatoria en producción) |
| `CORS_ORIGINS` | Orígenes públicos de `web` y `panel` separados por coma | Orígenes habilitados para llamar a la API con cookies (D-28) |
| `TRUST_PROXY` | `1` (por defecto en producción) | Cantidad de proxies inversos delante de la API (Express `trust proxy`) |
| `COOKIE_SAME_SITE` | `lax` (o `none` con HTTPS si web, panel y API usan dominios distintos) | Política `SameSite` de la cookie `session` |
| `STORAGE_DRIVER` | `supabase` | Guarda las fotos en Supabase Storage (D-14). Requiere `SUPABASE_URL`, `SUPABASE_STORAGE_BUCKET` y `SUPABASE_SERVICE_ROLE_KEY` |
| `EMAIL_DRIVER` | `resend` | Envía avisos por correo con Resend. Requiere `EMAIL_FROM`, `RESEND_API_KEY`, `ADMIN_NOTIFICATION_EMAIL` y `PANEL_URL` |
| `ADMIN_EMAIL` / `ADMIN_PASSWORD` | Credenciales del admin inicial | Opcionales para `npm run db:bootstrap` (si se define una, ambas son obligatorias; `ADMIN_NAME` toma `"Administrador"` por defecto) |

**Web pública (`web/`) y panel (`panel/`)**

En producción estas variables son obligatorias: sin ellas, la web no compila y el panel no arranca.

| Variable | App | Valor en producción | Para qué |
|---|---|---|---|
| `NEXT_PUBLIC_API_URL` | Web | URL pública de la API, con `/api` y sin `/` final | Dirección de la API que usa el navegador |
| `NEXT_PUBLIC_PANEL_URL` | Web | URL pública del panel, sin `/` final | Enlaces de ingreso y registro |
| `API_INTERNAL_URL` | Web | Opcional. Dirección de la API vista desde el servidor de Next | Solo si el servidor ve la API en otra dirección que el navegador (por ejemplo, dentro de Docker) |
| `VITE_API_URL` | Panel | URL pública de la API, con `/api` y sin `/` final | Dirección de la API |
| `VITE_WEB_URL` | Panel | URL pública de la web, sin `/` final | Enlaces a las fichas públicas |

## Web pública y panel

- **Web pública:** corre en `web/` con dependencias y scripts propios. Ver [web/README.md](web/README.md).
- **Panel:** corre en `panel/` con dependencias y scripts propios. Incluye el panel del dueño y la vista de moderación `/admin/solicitudes`. Ver [panel/README.md](panel/README.md).

En desarrollo, las dos apps llaman a la API en `http://localhost:3000/api` sin configuración extra. La API solo acepta esos orígenes (`localhost:3001` y `localhost:3002`) por CORS (D-28).

## Documentación

- [Especificación de requisitos (ERS)](docs/ers.md)
- [Registro de decisiones](docs/decisiones.md)
- [Épicas e historias](docs/epicas-e-historias.md)
- [Modelo de datos](docs/diagramas/modelo-de-datos.md)
- [Diseño de la API](docs/api.md)
- [Guía de despliegue](docs/guia-de-despliegue.md)
- [Diseño visual: mockup y tokens](docs/diseno.md)
- [Referencia del mockup: capturas de cada pantalla](docs/mockup/README.md)
- [Entorno local: el día a día](docs/entorno-local.md)
- [Escenarios de Postman](docs/postman/aca-nomas.postman_collection.json)
- [Cómo contribuir](CONTRIBUTING.md)

## Licencia

[MIT](LICENSE)
