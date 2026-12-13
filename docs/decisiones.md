# AcáNomás — Registro de decisiones

Cada decisión técnica o de proceso queda registrada con su motivo y las alternativas que se descartaron. Si una decisión cambia, **no se borra**: se marca como reemplazada y se agrega una nueva.

## Historial de versiones

| Versión | Fecha      | Autor           | Cambios                                                                                                                                                                                                               |
| ------- | ---------- | --------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 0.1     | 30/10/2026 | Equipo AcáNomás | Registro inicial                                                                                                                                                                                                      |
| 0.2     | 03/11/2026 | Tobias          | Agrega D-21. Corrige el nombre del repositorio en D-16 (`aca-nomas-app`)                                                                                                                                              |
| 0.3     | 03/11/2026 | José            | Agrega D-22 (modelo de datos) y divide la fila del modelo y la API en D-20                                                                                                                                            |
| 0.4     | 03/11/2026 | Tobias          | Agrega la rama `develop` a las decisiones diferidas (D-20)                                                                                                                                                            |
| 0.5     | 04/11/2026 | Tobias          | Agrega la respuesta paginada y la librería de logs a las decisiones diferidas (D-20)                                                                                                                                  |
| 0.6     | 04/11/2026 | Tobias          | Agrega D-23: registro central de rutas en `routes.ts`                                                                                                                                                                 |
| 0.7     | 04/11/2026 | Tobias          | Actualiza D-22 con la revisión del modelo. En D-07, "pausa" pasa a `isPaused`                                                                                                                                         |
| 0.8     | 05/11/2026 | Tobias          | D-22 pasa a `Aceptada`. Agrega D-24: PostgreSQL local en el puerto 5433                                                                                                                                               |
| 0.9     | 05/11/2026 | Tobias          | Agrega D-25: diseño de la API en dos niveles y respuesta paginada. Cierra esos dos temas en D-20                                                                                                                      |
| 0.10    | 05/11/2026 | Tobias          | Agrega D-26: API en Docker para desarrollo, con perfiles de Docker Compose                                                                                                                                            |
| 0.11    | 05/11/2026 | Josi            | Agrega D-27: frontend con Next.js para la web pública. Cierra ese tema en D-20                                                                                                                                        |
| 0.12    | 06/11/2026 | Tobias          | Agrega D-28 a D-32: CORS, URLs en español, `fetch` con `http-client`, estructura del frontend y React Router. Suma a D-20 la cookie en producción y TanStack Query                                                    |
| 0.13    | 06/11/2026 | Tobias          | Agrega D-33: la web y el panel en Docker para desarrollo, y `API_INTERNAL_URL`                                                                                                                                        |
| 0.14    | 06/11/2026 | Tobias          | Resuelve la localidad inicial en D-20: Mantilla, Corrientes                                                                                                                                                           |
| 0.15    | 06/11/2026 | Tobias          | Agrega D-34: documentación de la API con OpenAPI y Swagger. Actualiza D-25: el detalle por endpoint pasa a Swagger                                                                                                    |
| 0.16    | 06/11/2026 | Tobias          | Agrega D-35 a D-37: Postman para escenarios, el estado de las tareas solo en Trello y las herramientas que no se suman por ahora. Actualiza D-15, D-25, D-30 y D-34                                                   |
| 0.17    | 06/11/2026 | Tobias          | Agrega D-38: estilos con Tailwind y los tokens del mockup (06/11/2026). El equipo pasa a ser de 5 (D-37)                                                                                                              |
| 0.18    | 07/11/2026 | Tobias          | Agrega D-39 (ramas `develop` y `main`, una rama y un PR por historia) y D-40 (reparto por área y frontend con datos de ejemplo). Actualiza D-16 y D-17. Cierra la rama `develop` en D-20                              |
| 0.19    | 07/11/2026 | Tobias          | D-39 suma las protecciones de las ramas en GitHub (`develop` sin aprobaciones, CI no obligatoria). D-16 remite a D-39                                                                                                 |
| 0.20    | 17/11/2026 | Josi            | Agrega D-41: Luxon como librería de fechas. Completa D-12. Suma "turno" y "próxima apertura" a la tabla de D-08                                                                                                       |
| 0.21    | 10/11/2026 | José            | Agrega D-42 como pendiente: si Swagger declara en cada endpoint los errores comunes. Se escribió como D-41 en la rama de US-01 y se renumeró al traer D-41 de `develop`                                               |
| 0.22    | 10/11/2026 | José            | Agrega D-43: mensajes de validación de Zod en español. Se escribió como D-42 y se renumeró por lo mismo                                                                                                               |
| 0.23    | 17/11/2026 | Tobias          | Agrega D-44 y D-45 como pendientes: parámetros de la URL de la web en español y `pages/` con componentes de servidor en la web. Se escribieron como D-43 y D-44 y se renumeraron al traer las decisiones de `develop` |
| 0.24    | 21/11/2026 | Tobias          | Agrega D-46 como pendiente: código HTTP de la página 404 de la ficha. La nota de D-45 suma la ficha de US-08                                                                                                          |
| 0.25    | 21/11/2026 | Tobias          | Acepta D-45 (opción A: `pages/` con componentes de servidor en la web) y D-46 (opción A: la 404 de la ficha responde 200 con `noindex`)                                                                               |
| 0.26    | 21/11/2026 | Tobias          | Agrega y acepta D-47: carpeta `metadata/` en los módulos de la web, para la vista previa de cada pantalla                                                                                                             |
| 0.27    | 22/11/2026 | Tobias          | Agrega y acepta D-48 (zona horaria y hora actual en la ficha) y D-49 (texto de estado y horario de la semana en la ficha), de US-09                                                                                   |
| 0.28    | 23/11/2026 | Tobias          | Agrega y acepta D-50: caché de los datos fijos de la API en la web, de US-03. La nota de D-44 suma `?rubro=` y cómo se trata un parámetro inválido                                                                    |
| 0.29    | 23/11/2026 | Josi            | Agrega y acepta D-51: una zona horaria inválida en la base responde 500 y se registra, de la duda de la PR #19                                                                                                        |
| 0.30    | 30/11/2026 | Tobias          | Agrega y acepta D-52: contraseña de 8 a 72 caracteres y costo de bcrypt, de US-12                                                                                                                                     |
| 0.31    | 30/11/2026 | Tobias          | La nota de D-44 suma `?q=`, el parámetro de la búsqueda de US-02, y cómo se trata un `q` vacío o demasiado largo                                                                                                      |
| 0.32    | 30/11/2026 | Tobias          | Acepta D-44 (opción A: parámetros de la URL en español, con `?q=` como excepción para la búsqueda). Agrega y acepta D-53: pruebas de hooks y componentes en la web con jsdom y Testing Library, de US-02              |
| 0.33    | 30/11/2026 | Tobias          | Agrega D-54 como pendiente: qué pasa con el listado de la web cuando el navegador no corre JavaScript, de la revisión de US-02                                                                                        |
| 0.34    | 30/11/2026 | Tobias          | Acepta D-54 (opción A: la web necesita JavaScript y lo avisa con `<noscript>`)                                                                                                                                        |
| 0.35    | 30/11/2026 | José            | Agrega y acepta D-55: la búsqueda de texto ignora mayúsculas y tildes con la extensión `unaccent` de PostgreSQL, de US-02                                                                                             |
| 0.36    | 30/11/2026 | Tobias          | Agrega y acepta D-56: pruebas de punta a punta de la web con Playwright, en local y en la CI                                                                                                                          |
| 0.37    | 30/11/2026 | Tobias          | Agrega y acepta D-57: contrato de la API compartido mediante OpenAPI, tipos y constantes generadas                                                                                                                    |
| 0.38    | 30/11/2026 | Tobias          | Agrega y acepta D-58: foto del negocio con `<img>` nativo y marcador por defecto en `BusinessPhoto`, de US-11                                                                                                         |
| 0.39    | 30/11/2026 | José            | Agrega y acepta D-59: el filtro `openNow` calcula el estado de los negocios con `isOpenNow` y pagina el resultado en el servicio, de US-04                                                                            |
| 0.40    | 01/12/2026 | Tobias          | La nota de D-44 suma `?abierto=si`, el parámetro del filtro "Abierto ahora" de US-04, y cómo se tratan valores inválidos                                                                                              |
| 0.41    | 01/12/2026 | Tobias          | Agrega y acepta D-60: tarjetas, ramas y PR por grupo de funcionalidades y por área. Marca D-39 y D-40 como reemplazadas parcialmente                                                                                  |
| 0.42    | 01/12/2026 | José            | Agrega y acepta D-61: el listado se ordena (abiertos primero y por cercanía) y suma la distancia en el servicio, de US-05 y US-06. D-59 pasa a reemplazada parcialmente                                               |
| 0.43    | 01/12/2026 | Tobias          | Agrega y acepta D-62: geolocalización del visitante en el cliente sin coordenadas en la URL. Actualiza la nota de D-44 sobre US-06 (renumerada desde D-61 al integrar D-61 de US-05·06 BE)                             |
| 0.44    | 01/12/2026 | José            | Agrega y acepta D-63 y D-64: la sesión (JWT en cookie, `GET /api/auth/me`, `JWT_SECRET`) y el control de acceso del panel (límite de login, `requireAuth`, `requireBusinessOwner`), de US-13·14 BE. Completa D-10 |
| 0.45    | 01/12/2026 | José            | Agrega y acepta D-65: ficha del dueño (un negocio por dueño, localidad asignada por el servidor, formato de los canales, slug), de US-15·16·17 BE. Resuelve en D-20 "un dueño con varios negocios" para el MVP |
| 0.46    | 03/12/2026 | José            | Agrega y acepta D-66: horario semanal, "hoy no abro", pausa y estado con motivo del dueño (rutas, forma del estado y reglas de los turnos), de US-21·23·24·25 BE                                               |
| 0.47    | 03/12/2026 | José            | Agrega y acepta D-67: enlaces de contacto de la ficha pública (`url` en cada canal y `directionsUrl` para "Cómo llegar"), de US-10 BE |
| 0.48    | 03/12/2026 | José            | Agrega y acepta D-68: subida de la foto del negocio (`PUT /api/businesses/:slug/photo`), puerto `StorageService` con adaptador local y de Supabase Storage, y validación por el contenido del archivo, de US-19 BE. Completa D-14 |
| 0.49    | 03/12/2026 | José            | Agrega y acepta D-69: ubicación del negocio (`lat` y `lng` en el listado, en la ficha del dueño y al editar), de US-07·18 BE. Completa D-13 y D-67 |
| 0.50    | 05/12/2026 | Equipo AcáNomás | Agrega y acepta D-70: múltiples localidades (`GET /api/localities`, filtro `locality` en `GET /api/businesses` y seed ampliado) |
| 0.51    | 09/12/2026 | José            | Agrega y acepta D-71: hosting del primer despliegue (Vercel para la web y el panel, Render para la API) y cookie entre dominios. Cierra esos dos temas en D-20 |
| 0.52    | 09/12/2026 | José            | Agrega y acepta D-72: RLS en todas las tablas con una migración de Prisma y una prueba que exige RLS en las tablas nuevas. Cumple la tarea asociada de D-04 |
| 0.53    | 09/12/2026 | José            | Agrega y acepta D-73: correos del despliegue con el remitente de prueba de Resend y su alcance para la demo. Completa D-71 |
| 0.54    | 09/12/2026 | José            | Agrega y acepta D-74: la extensión `unaccent` pasa al esquema `extensions` en Supabase con una migración de Prisma. Corrige la nota de D-55 sobre el esquema |
| 0.55    | 09/12/2026 | José            | Agrega y acepta D-75: imagen de producción de la API (`backend/Dockerfile.prod`) que construye Render. Completa D-71 y D-26 |
| 0.56    | 10/12/2026 | José            | Agrega y acepta D-76: `main` es la rama de producción y de ahí despliegan Render y Vercel. Reemplaza parcialmente D-75 (auto-deploy desde `develop`) y completa D-39 |
| 0.57    | 11/12/2026 | Equipo AcáNomás | Agrega y acepta D-77 (roles, moderación de fichas y baja lógica) y D-78 (favoritos, reseñas y orden por puntaje ponderado), que se habían implementado en el Sprint 5 sin quedar registradas. Revisión para la versión 1.0 del ERS: cierra en D-20 la aprobación de fichas y los rubros, y suma una nota a D-18 |

## Índice

| ID   | Decisión                                                                              | Estado                                                    |
| ---- | ------------------------------------------------------------------------------------- | --------------------------------------------------------- |
| D-01 | Tipo de producto: directorio de negocios locales                                      | Aceptada                                                  |
| D-02 | Backend con Node.js, Express 5 y TypeScript, sin NestJS                               | Aceptada                                                  |
| D-03 | Base de datos relacional PostgreSQL, con JSONB para datos flexibles                   | Aceptada                                                  |
| D-04 | Docker local en desarrollo y pruebas; Supabase solo como base en staging y producción | Aceptada                                                  |
| D-05 | Prisma como ORM                                                                       | Aceptada                                                  |
| D-06 | Arquitectura en capas por módulos, con puertos y adaptadores en los bordes            | Aceptada                                                  |
| D-07 | Estructura de carpetas y convenciones de nombres                                      | Aceptada                                                  |
| D-08 | Idioma: código en inglés; interfaz y documentación en español                         | Aceptada                                                  |
| D-09 | Validación con Zod y middlewares                                                      | Aceptada                                                  |
| D-10 | Autenticación propia con bcrypt y JWT en cookie                                       | Aceptada                                                  |
| D-11 | Convenciones de la API                                                                | Aceptada                                                  |
| D-12 | Zona horaria por localidad y `isOpenNow` como función pura                            | Aceptada (librería de fechas elegida en D-41)             |
| D-13 | Mapas con Leaflet y OpenStreetMap                                                     | Aceptada                                                  |
| D-14 | Fotos mediante un puerto de almacenamiento                                            | Aceptada                                                  |
| D-15 | Herramientas de calidad y pruebas                                                     | Aceptada                                                  |
| D-16 | Reglas de Git y repositorio público                                                   | Aceptada (ramas y aprobación de PR actualizadas por D-39) |
| D-17 | Organización del trabajo                                                              | Aceptada (reparto y etiquetas actualizados por D-40)      |
| D-18 | Un único MVP                                                                          | Aceptada                                                  |
| D-19 | Patrones de diseño                                                                    | Aceptada                                                  |
| D-20 | Decisiones diferidas                                                                  | Pendiente                                                 |
| D-21 | Sin atribución a IA en commits y PR                                                   | Aceptada                                                  |
| D-22 | Modelo de datos                                                                       | Aceptada                                                  |
| D-23 | Registro central de rutas en `routes.ts`                                              | Aceptada                                                  |
| D-24 | PostgreSQL local en el puerto 5433                                                    | Aceptada                                                  |
| D-25 | Diseño de la API en dos niveles y respuesta paginada                                  | Aceptada (el detalle por endpoint pasa a D-34)            |
| D-26 | API en Docker para desarrollo, con perfiles de Docker Compose                         | Aceptada                                                  |
| D-27 | Frontend con Next.js para la web pública                                              | Aceptada                                                  |
| D-28 | CORS con lista de orígenes permitidos                                                 | Aceptada                                                  |
| D-29 | URLs del frontend en español                                                          | Aceptada                                                  |
| D-30 | `fetch` con un `http-client` propio en los dos frontends                              | Aceptada                                                  |
| D-31 | Estructura del frontend por módulos y capas                                           | Aceptada                                                  |
| D-32 | React Router en el panel                                                              | Aceptada                                                  |
| D-33 | Web y panel en Docker para desarrollo                                                 | Aceptada                                                  |
| D-34 | Documentación de la API con OpenAPI y Swagger, generada desde Zod                     | Aceptada                                                  |
| D-35 | Postman para escenarios, no como catálogo de endpoints                                | Aceptada                                                  |
| D-36 | El estado de las tareas vive solo en Trello                                           | Aceptada                                                  |
| D-37 | Herramientas que no se suman por ahora                                                | Aceptada                                                  |
| D-38 | Estilos con Tailwind CSS y los tokens del mockup                                      | Aceptada                                                  |
| D-39 | Ramas `develop` y `main`, con una rama y un PR por historia                           | Reemplazada parcialmente por D-60                         |
| D-40 | Reparto por área y frontend en paralelo con datos de ejemplo                          | Reemplazada parcialmente por D-60                         |
| D-41 | Luxon como librería de fechas                                                         | Aceptada                                                  |
| D-42 | Errores comunes en Swagger                                                            | Pendiente                                                 |
| D-43 | Mensajes de validación de Zod en español                                              | Aceptada                                                  |
| D-44 | Parámetros de la URL de la web en español                                             | Aceptada                                                  |
| D-45 | `pages/` con componentes de servidor en los módulos de la web                         | Aceptada                                                  |
| D-46 | Código HTTP de la página 404 de la ficha                                              | Aceptada                                                  |
| D-47 | Carpeta `metadata/` en los módulos de la web                                          | Aceptada                                                  |
| D-48 | Zona horaria y hora actual en la ficha                                                | Aceptada                                                  |
| D-49 | Texto de estado y horario de la semana de la ficha                                    | Aceptada                                                  |
| D-50 | Caché de datos fijos de la API en la web                                              | Aceptada                                                  |
| D-51 | Zona horaria inválida en una localidad                                                | Aceptada                                                  |
| D-52 | Contraseña de 8 a 72 caracteres y costo de bcrypt                                     | Aceptada                                                  |
| D-53 | Pruebas de hooks y componentes en la web con jsdom y Testing Library                  | Aceptada                                                  |
| D-54 | Listado de la web sin JavaScript                                                      | Aceptada                                                  |
| D-55 | Búsqueda de texto sin mayúsculas ni tildes con `unaccent`                             | Aceptada                                                  |
| D-56 | Pruebas de punta a punta de la web con Playwright                                     | Aceptada                                                  |
| D-57 | Contrato de la API compartido entre backend, web y panel                              | Aceptada                                                  |
| D-58 | Foto del negocio con `<img>` nativo y marcador por defecto en `BusinessPhoto`         | Aceptada                                                  |
| D-59 | Filtro `openNow` calculado con `isOpenNow` y paginado en el servicio                  | Reemplazada parcialmente por D-61                         |
| D-60 | Tarjetas, ramas y PR por grupo de funcionalidades y por área                          | Aceptada                                                  |
| D-61 | Orden del listado y distancia calculados en el servicio                               | Aceptada                                                  |
| D-62 | Geolocalización del visitante en el cliente sin coordenadas en la URL                 | Aceptada                                                  |
| D-63 | Sesión con JWT en cookie `session`, `GET /api/auth/me` y `JWT_SECRET`                 | Aceptada                                                  |
| D-64 | Control de acceso del panel: límite de login, `requireAuth` y `requireBusinessOwner`  | Aceptada                                                  |
| D-65 | Ficha del dueño: un negocio por dueño, localidad del servidor, canales y slug         | Aceptada                                                  |
| D-66 | Horario semanal, "hoy no abro", pausa y estado con motivo del dueño                   | Aceptada                                                  |
| D-67 | Enlaces de contacto de la ficha pública: `url` en cada canal y `directionsUrl`          | Aceptada                                                  |
| D-68 | Subida de la foto del negocio: `StorageService`, validación por contenido y Supabase Storage | Aceptada                                                  |
| D-69 | Ubicación del negocio: `lat` y `lng` en el listado, en la ficha del dueño y al editar | Aceptada                                                  |
| D-70 | Múltiples localidades: `GET /api/localities`, filtro `locality` en `GET /api/businesses` y seed ampliado | Aceptada |
| D-71 | Hosting del primer despliegue: Vercel (web y panel), Render (API) y cookie entre dominios | Aceptada |
| D-72 | Seguridad a nivel de fila (RLS) en todas las tablas, con una migración de Prisma | Aceptada |
| D-73 | Correos del despliegue con el remitente de prueba de Resend | Aceptada |
| D-74 | La extensión `unaccent` pasa al esquema `extensions` en Supabase, con una migración de Prisma | Aceptada |
| D-75 | Imagen de producción de la API: `backend/Dockerfile.prod` en dos etapas, que construye Render | Reemplazada parcialmente por D-76 |
| D-76 | `main` es la rama de producción: Render y Vercel despliegan desde `main`, no desde `develop` | Aceptada |
| D-77 | Roles `owner`, `customer` y `admin`, moderación de fichas y baja lógica | Aceptada |
| D-78 | Favoritos, reseñas y orden del listado por puntaje ponderado | Aceptada |

---

## D-01 Tipo de producto: directorio de negocios locales

- **Decisión:** AcáNomás es un directorio web de negocios locales (plataforma de descubrimiento), no un CRM ni un e-commerce.
- **Motivo:** el objetivo es que los vecinos encuentren negocios y sepan si están abiertos. No hay carrito, pagos ni gestión de clientes.
- **Descartado:** CRM (gestiona clientes propios) y e-commerce (la compra ocurre dentro del sistema).

## D-02 Backend con Node.js, Express 5 y TypeScript, sin NestJS

- **Decisión:** API REST con Express 5 y TypeScript.
- **Motivo:** aplicar lo visto en el curso y entender lo que los frameworks esconden. Express 5 maneja los errores de funciones `async` sin `try/catch` en cada ruta.
- **Descartado:** NestJS (esconde conceptos que se quieren aprender).
- **Nota:** el curso usa ESM (`"type": "module"`); definir el `tsconfig` una sola vez al inicio.

## D-03 Base de datos relacional PostgreSQL, con JSONB para datos flexibles

- **Decisión:** modelo principalmente relacional. `JSONB` solo donde el dato es flexible o anidado.
- **Motivo:** las relaciones (dueño, negocio, localidad, rubro) encajan mejor en SQL. `JSONB` aporta flexibilidad de documentos donde hace falta.
- **Descartado:** MongoDB (se evaluó por el curso; se prefirió el modelo relacional).
- **Nota:** BSON es de MongoDB; el equivalente en PostgreSQL es `JSONB`.

## D-04 Docker local en desarrollo y pruebas; Supabase solo como base en staging y producción

- **Decisión:** cada integrante usa su propio PostgreSQL local con Docker. Supabase se usa únicamente como base de datos cuando exista un despliegue.
- **Motivo:** evitar que se pisen los datos y las migraciones, y no depender de internet. Se aplican los conceptos del curso (autenticación propia).
- **Descartado:** base compartida de Supabase para desarrollo; Supabase Auth.
- **Tareas asociadas:**
  - Mismo major de PostgreSQL que Supabase.
  - Dos URLs de conexión en Supabase (pooler para la app, directa para migraciones).
  - Activar RLS en todas las tablas antes del primer despliegue (resuelta en D-72).
  - Seed con datos de prueba y `migrate reset` para volver al estado inicial.

## D-05 Prisma como ORM

- **Decisión:** Prisma, con migraciones versionadas en el repositorio y un script de seed.
- **Motivo:** es el más usado, tiene tipos generados y buena experiencia de desarrollo.
- **Descartado:** Drizzle (válido, más cercano a SQL) y TypeORM (menos recomendado hoy).
- **Nota:** PostGIS no tiene soporte nativo en Prisma. Para el MVP la distancia se calcula en la aplicación (Haversine).

## D-06 Arquitectura en capas por módulos, con puertos y adaptadores en los bordes

- **Decisión:** monolito modular con capas `controllers → services → repositories`. Lo externo (base, fotos, mails) se conecta por **puertos** (interfaces) con **adaptadores** (clases que las implementan).
- **Motivo:** es la arquitectura vista en clase, con la inversión de dependencias que permite probar sin infraestructura real y cambiar de tecnología sin tocar la lógica.
- **Reglas:**
  1. Las capas fluyen hacia abajo y no se saltean.
  2. Los módulos se hablan por servicios, nunca por repositorios ni tablas ajenas.
  3. Todo lo externo está detrás de un puerto.
  4. El dominio es puro: no importa Express ni Prisma.
- **Descartado:** Clean pura (más código repetido: mappers y un caso de uso por acción), hexagonal pura, MVC con servicio sin separar datos.
- **Cómo describirla:** arquitectura en capas organizada por módulos, con inversión de dependencias en la infraestructura.

## D-07 Estructura de carpetas y convenciones de nombres

- **Decisión:**
  - Módulos en `modules/`, con una subcarpeta por capa: `routes/`, `controllers/`, `services/`, `repositories/`, `schemas/`, `domain/`.
  - Contratos en `shared/ports/`; implementaciones en `infrastructure/` (una subcarpeta por capacidad: `database/`, `storage/`, `mailer/`).
  - `app.ts` arma Express, `server.ts` abre el puerto, `container.ts` conecta las dependencias.
- **Convenciones:** archivos en `kebab-case` con sufijo de rol (`business.service.ts`); clases en `PascalCase`; variables en `camelCase`; constantes en `UPPER_SNAKE_CASE`; tablas en `snake_case` y plural; interfaces sin prefijo `I`; las implementaciones se nombran por la tecnología (`PrismaBusinessRepository`).
- **Nota:** los repositorios viven dentro de cada módulo, y en `infrastructure/database/` queda solo el cliente de Prisma. Es una decisión práctica, distinta de clean pura.

## D-08 Idioma

- **Decisión:** código, base de datos y rutas de la API en inglés. Interfaz, documentación, descripciones de commits y de PR en español.
- **Motivo:** el inglés es el estándar de la industria y evita mezclar idiomas en los nombres.

| Español          | Inglés          |
| ---------------- | --------------- |
| negocio          | `business`      |
| ficha            | `listing`       |
| rubro            | `category`      |
| localidad        | `locality`      |
| dueño            | `owner`         |
| horario          | `openingHours`  |
| abierto ahora    | `isOpenNow`     |
| hoy no abro      | `closedToday`   |
| pausa            | `isPaused`      |
| turno            | `shift`         |
| próxima apertura | `nextOpeningAt` |

## D-09 Validación con Zod y middlewares

- **Decisión:** los esquemas de Zod cumplen el rol de DTO. Un middleware `validate(schema)` valida cuerpo, parámetros y consulta. Los tipos se obtienen con `z.infer`. Las variables de entorno también se validan con Zod al arrancar.
- **Aclaración:** DAO y DTO son cosas distintas. El DAO/repositorio accede a datos; el DTO describe la forma de los datos que viajan.

## D-10 Autenticación propia con bcrypt y JWT en cookie

- **Decisión:** registro y login con email y contraseña (bcrypt). Sesión con JWT de vida corta en cookie `httpOnly` y `SameSite`. Roles `owner` y `admin`. Límite de intentos en el login.
- **Motivo:** aplicar lo visto en la clase de hashing y JWT.
- **Futuro:** enlace mágico por email y cuentas de vecinos (fuera del MVP).

## D-11 Convenciones de la API

- **Decisión:**
  - Prefijo `/api` sin número de versión (`/api/businesses`). Se agrega versión solo si aparece un cliente externo.
  - Rutas con sustantivos en plural.
  - Errores: `{ "error": { "code": "BUSINESS_NOT_FOUND", "message": "...", "details": [] } }`.
  - Paginación con `?page=1&limit=20`, y la respuesta incluye el total.
  - Fechas en ISO 8601 UTC.
- **Motivo:** el frontend y la API se despliegan juntos, por lo que el versionado no aporta valor hoy.

## D-12 Zona horaria por localidad y `isOpenNow` como función pura

- **Decisión:** cada localidad guarda su zona horaria IANA (`America/Argentina/Buenos_Aires`). `isOpenNow(hours, now, timezone)` recibe la hora actual como parámetro. Se usa una librería de fechas (Luxon o date-fns-tz).
- **Motivo:** se puede probar con cualquier fecha y evita los errores típicos de horarios.
- **Casos a probar:** turnos partidos, cierre pasada la medianoche, días sin turnos, "hoy no abro", pausa.
- **Nota:** la librería elegida es Luxon (D-41).

## D-13 Mapas con Leaflet y OpenStreetMap

- **Decisión:** el dueño marca la ubicación con un clic en el mapa (sin convertir direcciones en coordenadas). La ubicación del visitante se pide con la geolocalización del navegador.
- **Motivo:** gratis y sin clave de API.
- **Descartado:** Google Maps (requiere cuenta de facturación).
- **Nota:** revisar la política de uso de los mosaicos antes de desplegar.

## D-14 Fotos mediante un puerto de almacenamiento

- **Decisión:** puerto `StorageService`. Adaptador local en desarrollo y Supabase Storage al desplegar. Formatos JPG, PNG y WebP de hasta 5 MB.
- **Motivo:** caso real de puertos y adaptadores, y desarrollo sin depender de internet.

## D-15 Herramientas de calidad y pruebas

| Herramienta       | Uso                                                                                  | Cuándo                                   |
| ----------------- | ------------------------------------------------------------------------------------ | ---------------------------------------- |
| Vitest            | Pruebas unitarias (`isOpenNow`, servicios)                                           | Desde el inicio                          |
| Postman           | Escenarios de varios pasos con sesión; colección exportada en `docs/postman/` (D-35) | Desde el inicio                          |
| Supertest         | Pruebas de endpoints contra una base de pruebas                                      | Cuando existan los endpoints principales |
| Playwright        | Flujos completos en el navegador                                                     | Cuando exista el frontend                |
| ESLint y Prettier | Estilo de código                                                                     | Desde el inicio                          |
| GitHub Actions    | Lint y pruebas en cada PR                                                            | Desde el inicio                          |

- **Reglas de arquitectura:** se verifican también con reglas de importación en ESLint (por ejemplo, los servicios no importan Prisma).

## D-16 Reglas de Git y repositorio público

- **Decisión:**
  - Repositorio público con datos ficticios y sin secretos (`.env` ignorado, `.env.example` de muestra, análisis de secretos de GitHub activo).
  - `main` protegida: PR obligatorio y aprobación final del responsable del repositorio. (D-39 lo precisa: `main` exige 1 aprobación de un compañero.)
  - Ramas: `feat/`, `fix/`, `docs/`, `chore/` + descripción corta en inglés (`feat/business-search`).
  - Commits convencionales: tipo en inglés y descripción en español (`feat(businesses): agrega búsqueda por texto`).
  - Plantilla de PR con lista de verificación y revisión cruzada entre compañeros.
- **Nombres:** `aca-nomas-app` en carpetas y repositorio; "AcáNomás" en la interfaz.
- **Nota:** D-39 actualiza dos puntos: las ramas salen de `develop` (no de `main`) y un PR a `develop` lo aprueba cualquier compañero, no solo el responsable del repositorio.

## D-17 Organización del trabajo

- **Decisión:** tablero Kanban en Trello con tareas técnicas chicas (de uno a dos días). Cada integrante toma tareas y se las asigna. Máximo dos tarjetas en curso por persona.
- **Columnas:** Épicas · Backlog · Sprint actual · En curso · En revisión · Hecho.
- **Etiquetas:** una por épica, una por área (backend, panel, web).
- **Primera semana:** la base (esqueleto, `tsconfig`, Docker, esquema, seed, CI) la arman dos personas; el resto prepara historias y la colección de Postman.
- **Ritmo:** sprints semanales hasta la entrega de mediados de diciembre.
- **Nota:** D-40 actualiza el reparto y las etiquetas: cada persona es dueña de un área del código, y el área va en la descripción de la historia (línea "Área del código") en lugar de una etiqueta.
- **Definición de hecho:** funciona, tiene prueba, pasó revisión de PR y está mergeado.

## D-18 Un único MVP

- **Decisión:** el MVP incluye todos los requisitos del ERS, también mapa, foto y geolocalización. La prioridad indica el orden de construcción y qué se recorta último si el plazo se complica.
- **Plazo:** mediados de diciembre de 2026.
- **Nota (11/12/2026):** el alcance real creció más allá de la lista original del ERS: cuentas de vecinos, favoritos, reseñas, varias localidades y moderación entraron en el Sprint 5. El ERS 1.0 lo refleja (RF-27 a RF-36) y D-77 y D-78 registran las decisiones técnicas.

## D-19 Patrones de diseño

| Patrón                                                                 | Dónde                                    | Fase   |
| ---------------------------------------------------------------------- | ---------------------------------------- | ------ |
| Repository                                                             | `repositories/`                          | MVP    |
| Inyección de dependencias por constructor, conectada en `container.ts` | Servicios y repositorios                 | MVP    |
| Adapter                                                                | `infrastructure/`                        | MVP    |
| Middleware (cadena de responsabilidad)                                 | Autenticación, validación, errores, logs | MVP    |
| DTO con Zod                                                            | `schemas/`                               | MVP    |
| Strategy                                                               | Ordenamiento de resultados               | MVP    |
| Jerarquía de errores                                                   | `AppError` y subclases                   | MVP    |
| Singleton                                                              | Cliente único de Prisma                  | MVP    |
| Decorator                                                              | Repositorio con caché                    | Fase 2 |
| Observer                                                               | Registro de visitas y métricas           | Fase 2 |
| Specification / Query Object                                           | Filtros combinables                      | Fase 2 |

- **Criterio:** un patrón se aplica cuando resuelve un problema real.

## D-20 Decisiones diferidas

| Tema                           | Valor por defecto                                                                                  | Estado                                |
| ------------------------------ | -------------------------------------------------------------------------------------------------- | ------------------------------------- |
| Localidad inicial              | Mantilla, Corrientes. El seed la usa con centro en la plaza                                        | Resuelta                              |
| Aprobación de fichas nuevas    | Nacen `pending` y las aprueba un administrador. Antes: se publicaban de inmediato                  | Resuelta en D-77                      |
| Un dueño con varios negocios   | El modelo lo permite; la interfaz del MVP muestra uno                                              | Resuelta para el MVP en D-65          |
| Rubros                         | Lista fija chica por seed y `db:bootstrap`; la administración de rubros queda fuera de la versión 1.0 | Resuelta para la versión 1.0       |
| Frontend de la web pública     | Next.js o renderizado en el servidor para vistas previas al compartir; panel como SPA con Vite     | Resuelta en D-27                      |
| Hosting del primer despliegue  | Vercel para la web y el panel, Render para la API (planes gratuitos)                               | Resuelta en D-71                      |
| Modelo de datos                | Definido en D-22                                                                                   | Resuelta                              |
| Diseño de la API               | Definido en D-25 (`docs/api.md`)                                                                   | Resuelta                              |
| Rama `develop`                 | `develop` para el sprint y `main` para lo entregado                                                | Resuelta en D-39                      |
| Respuesta paginada             | `{ data, page, limit, total }`, con `limit` máximo de 100                                          | Resuelta en D-25                      |
| Librería de logs               | Logger propio mínimo con `console` (una línea por request)                                         | Se evalúa antes del primer despliegue |
| Cookie de sesión en producción | Dominios del hosting y `COOKIE_SAME_SITE=none`. Antes se pensó en un dominio propio (D-28)         | Resuelta en D-71                      |
| Estado de servidor en el panel | Hooks propios sobre el `http-client` (D-30). Se evalúa TanStack Query                              | Con las primeras pantallas con datos  |

## D-21 Sin atribución a IA en commits y PR

- **Decisión:** los commits y los PR no llevan `Co-Authored-By` ni mencionan a Claude u otra herramienta de IA.
- **Motivo:** el autor del commit es quien sube el cambio y responde por él. Algunas herramientas agregan la atribución por defecto, así que la regla tiene que estar escrita.
- **Descartado:** dejar que cada integrante decida, porque el historial queda inconsistente.
- **Nota:** la regla está en `CONTRIBUTING.md` y en la skill `git-y-pr`.

## D-22 Modelo de datos

- **Decisión:**
  - Seis tablas: `localities`, `categories`, `users`, `businesses`, `opening_hours` y `contact_channels`. El diagrama está en `docs/diagramas/modelo-de-datos.md`.
  - Identificadores UUID v7: empiezan con la fecha, así los registros quedan ordenados y el índice rinde mejor.
  - Una sola tabla `users` con la columna `role` (`owner` o `admin`). El visitante no tiene cuenta, por lo que no es un usuario.
  - El rubro del negocio es obligatorio.
  - Una sola foto por negocio. La imagen vive en el almacenamiento (D-14); la base guarda solo su clave en `photo_key`, y el adaptador arma la URL según el entorno.
  - Los horarios van en una tabla (`opening_hours`), con un turno por fila. Los canales de contacto van en otra (`contact_channels`), cada uno con su visibilidad.
  - Los roles y los tipos de canal son enums de PostgreSQL (`user_role` y `channel_type`).
  - `JSONB` para los medios de pago (`payment_methods`): una lista de etiquetas validada con Zod en el borde, y un `CHECK` que asegura que sea una lista. El resto del modelo es relacional.
  - Restricciones en la base: `day_of_week` entre 1 y 7, latitud y longitud juntas o ninguna, `RESTRICT` al borrar un usuario, rubro o localidad en uso, y `CASCADE` en turnos y canales.
  - Índices en las claves foráneas que usan el listado y el panel. Los rubros tienen `slug` para el filtro. Todas las tablas tienen `created_at` y `updated_at`.
  - "Hoy no abro" se guarda como la fecha local (`closed_today_date`), así vence solo al cambiar el día. La pausa se guarda en `is_paused`.
  - El estado "abierto ahora" no se guarda: se calcula con `isOpenNow`.
- **Motivo:** las relaciones entre dueño, negocio, localidad y rubro encajan en SQL (D-03). Los horarios en filas permiten leer todos los turnos juntos para `isOpenNow` y validar que no se superpongan. Guardar la fecha de "hoy no abro" evita un proceso que lo reinicie cada día. Los medios de pago son una lista de etiquetas sin relaciones que solo se muestra, el caso de dato flexible de D-03; Zod valida los valores antes de guardar. Los enums hacen que la base rechace roles y tipos de canal inválidos. Guardar la clave de la foto evita que las fotos se rompan al cambiar de entorno o de almacenamiento. Un rol en una sola tabla de cuentas coincide con D-10.
- **Descartado:** identificadores enteros autoincrementales; tabla `owners` separada de los administradores; tabla de fotos (se retoma si se quieren varias por negocio); guardar la URL completa de la foto; enum de PostgreSQL o tabla con relación muchos a muchos para los medios de pago; texto libre para roles y tipos de canal; guardar el estado "abierto ahora" en la base.
- **Nota:** el rol `admin` existe en el modelo, pero el panel de administración está fuera del MVP, por lo que no tiene interfaz. Si más adelante se agregan cuentas de vecinos, se suma un valor nuevo al rol con una migración. El equipo terminó la revisión el 05/11/2026.

## D-23 Registro central de rutas en `routes.ts`

- **Decisión:** las rutas de todos los módulos se registran en `src/routes.ts`. Ese archivo arma un único router (`createApiRouter`) y `app.ts` lo monta bajo `/api`. Cada módulo sigue definiendo sus rutas en su carpeta `routes/`.
- **Motivo:** `app.ts` arma la cadena de middlewares (logs, JSON, rutas, 404 y errores). La lista de rutas cambia cada vez que se agrega un módulo, por otra razón. Separarlas deja `app.ts` legible de un vistazo y evita que crezca con cada módulo.
- **Descartado:** registrar cada router con `app.use()` directo en `app.ts`, porque mezcla las dos responsabilidades y se llena a medida que aparecen módulos.
- **Nota:** complementa a D-07. El prefijo `/api` (D-11) se define una sola vez, en `app.ts`; en `routes.ts` las rutas van sin el prefijo (`/businesses`).

## D-24 PostgreSQL local en el puerto 5433

- **Decisión:** el `docker-compose.yml` expone PostgreSQL en el puerto `5433` de la máquina (`5433:5432`). `DATABASE_URL` en `backend/.env.example` apunta a `localhost:5433`.
- **Motivo:** quien ya tiene PostgreSQL instalado en su máquina lo tiene ocupando el `5432`. Con `5433` el contenedor y la instalación conviven sin conflicto, y todo el equipo usa la misma URL.
- **Descartado:** el `5432` por defecto, porque obliga a apagar el PostgreSQL instalado o a que cada uno cambie el puerto en su `.env`.
- **Nota:** dentro del contenedor PostgreSQL sigue en `5432`; solo cambia el puerto de la máquina. Complementa a D-04.

## D-25 Diseño de la API en dos niveles y respuesta paginada

- **Decisión:**
  - La API se diseña en dos niveles, en `docs/api.md`. Las **reglas comunes** (forma de las respuestas, paginación, errores, nombres, fechas y códigos HTTP) se definen una vez y valen para todos los módulos. El **detalle de cada endpoint** (campos, ejemplo y errores propios) lo escribe quien implementa la historia, en el mismo PR.
  - El documento tiene además una lista de los endpoints del MVP, sacada de las historias. Se actualiza en el PR que agrega o cambia un endpoint.
  - Una lista se responde siempre paginada: `{ data, page, limit, total }`. `limit` es 20 por defecto y 100 como máximo.
  - Un recurso se responde como objeto directo, sin envoltorio.
  - Un negocio se identifica por su `slug` en todas las rutas, públicas y del panel.
- **Motivo:** especificar cada campo de todos los módulos antes de programar lleva a un documento que se desactualiza al implementar. Con las reglas comunes definidas, cada integrante diseña los endpoints de su historia sin coordinar cada detalle, y la revisión del PR verifica que las respete. El slug nunca cambia (RN-05), así que sirve como único identificador del negocio.
- **Descartado:** diseñar el detalle de todos los endpoints antes de empezar; envolver también los recursos sueltos en `{ data }`; usar el `id` en las rutas del panel y el `slug` en las públicas, porque habría dos identificadores para lo mismo.
- **Nota:** complementa a D-11. La colección de Postman (`docs/postman/`) sigue a `docs/api.md`. Actualizada por D-34 (el detalle por endpoint pasa a Swagger) y D-35 (Postman guarda escenarios).
- **Actualización (06/11/2026):** el detalle de cada endpoint ya no se escribe en `docs/api.md`: se genera con OpenAPI desde los esquemas Zod y se ve en Swagger (D-34). Las reglas comunes y la lista de endpoints siguen en `docs/api.md`.

## D-26 API en Docker para desarrollo, con perfiles de Docker Compose

- **Decisión:**
  - `backend/Dockerfile` es una imagen de **desarrollo**: corre `npm run dev`, que reinicia el servidor al guardar. Al arrancar aplica las migraciones pendientes.
  - `docker-compose.yml` usa perfiles para elegir qué levantar. Sin perfil levanta solo la base de datos; con `--profile api` levanta también la API.
  - Los cambios llegan al contenedor con Compose Watch (`up --watch`): copia cada archivo guardado de `src/` y `tests/`, y reconstruye la imagen si cambian las dependencias o la carpeta `prisma/`.
  - El frontend se suma más adelante con su propio perfil.
  - La imagen usa Debian slim (`node:24-bookworm-slim`), no Alpine.
- **Motivo:** que un integrante pueda trabajar en el proyecto con solo Docker, sin instalar Node ni configurar dependencias. Quien prefiere Node en su máquina sigue usando `npm run dev` y levanta solo la base. Compose Watch y no una carpeta montada porque en Windows con Docker Desktop el contenedor no se entera de los archivos guardados y el reinicio automático falla. Debian slim porque `bcrypt` trae binarios compilados para glibc, la biblioteca de C que usa Debian y no Alpine.
- **Descartado:** una imagen de producción ahora, porque depende del hosting, que no está definido (D-20); montar la carpeta del backend como volumen, por el problema de Windows; un segundo archivo de compose para la API, porque obliga a pasar los dos archivos en cada comando; levantar siempre la API con la base, porque choca con `npm run dev` en el puerto 3000.
- **Nota:** complementa a D-04 y D-24. La imagen de producción se define con el hosting del primer despliegue.

## D-27 Frontend con Next.js para la web pública

- **Decisión:**
  - La web pública se construye con Next.js (TypeScript, App Router), en la carpeta `web/`, hermana de `backend/`.
  - El panel se mantiene como SPA con Vite y React, en `panel/`, tal como ya figuraba por defecto en D-20.
  - Ambos frontends validan con Zod en el borde (formularios, parámetros), igual que el backend (D-09).
- **Motivo:** las fichas de negocio se comparten por WhatsApp y redes, y necesitan vista previa (título, imagen, descripción) al pegar el enlace. Eso requiere que el HTML llegue armado desde el servidor, algo que una SPA con Vite no da sin trabajo extra. El panel es privado y no necesita SEO ni vista previa, así que una SPA alcanza y es más simple.
- **Descartado:** Vite + SPA también para la web pública, porque pierde la vista previa al compartir sin agregar una capa de renderizado aparte.
- **Nota:** el equipo tuvo la primera clase de React del bootcamp el 05/11/2026, lo que desbloquea las dos tareas de inicialización de EP-00 (`[WEB]` y `[PANEL]`).

## D-28 CORS con lista de orígenes permitidos

- **Decisión:**
  - El backend usa el paquete `cors` con una lista explícita de orígenes en la variable `CORS_ORIGINS`, separados por comas y validados con Zod. Fuera de producción, por defecto: `http://localhost:3001` (web) y `http://localhost:3002` (panel). En producción es obligatoria: si falta, la API no arranca.
  - Va con `credentials: true`, para que viaje la cookie de sesión (D-10).
  - Una request sin encabezado `Origin` (Postman, curl, otro servidor) pasa igual: CORS lo aplica el navegador.
- **Motivo:** la API, la web y el panel corren como servidores separados. Un origen es protocolo + dominio + puerto, así que el navegador trata a cada uno como otro sitio y bloquea la respuesta si la API no lo permite. Las llamadas que hace Next desde el servidor no pasan por CORS.
- **Descartado:** `origin: '*'`, porque el navegador lo rechaza cuando viaja una cookie; un proxy de Vite solo en desarrollo, porque en producción las apps también van separadas y el problema volvería; escribir los orígenes en el código, porque cambian en cada entorno.
- **Nota:** en producción, si la API y los frontends quedan en dominios distintos, la cookie pasa a ser de terceros y los navegadores la bloquean cada vez más. La idea era usar un dominio propio con subdominios; para el primer despliegue se resolvió de otra forma en D-71.

## D-29 URLs del frontend en español

- **Decisión:** las URLs que ve el usuario en la web y en el panel van en español: `/negocios/[slug]`, `/ingresar`, `/mis-negocios`. Las rutas de la API siguen en inglés (D-08) y el código también.
- **Motivo:** el vecino lee, comparte y escribe esas URLs. Un enlace como `/negocios/panaderia-la-espiga` se entiende al pegarlo en WhatsApp.
- **Descartado:** URLs en inglés, porque mezclan idiomas en lo que ve el usuario.
- **Nota:** el nombre del componente sigue en inglés (`BusinessPage`); solo cambia el texto de la URL.

## D-30 `fetch` con un `http-client` propio en los dos frontends

- **Decisión:**
  - Las dos apps llaman a la API con `fetch` a través de `src/shared/api/http-client.ts`, el único archivo que usa `fetch` directamente.
  - El `http-client` arma la URL desde `config/env.ts`, manda siempre `credentials: 'include'`, convierte el JSON y, si la respuesta no es `ok`, lanza un `ApiError` con el `code`, el `message` y los `details` del formato de errores de la API. Opcionalmente valida la respuesta con un esquema Zod.
  - Todo error sale como `ApiError`: sin conexión (`NETWORK_ERROR`), respuesta que no es JSON o no coincide con el esquema (`INVALID_RESPONSE`) y errores de la API con su propio `code`. Las pantallas nunca reciben un `ZodError` ni un `TypeError`.
  - La URL base va en `NEXT_PUBLIC_API_URL` (web) y `VITE_API_URL` (panel), documentada en el `.env.example` de cada app. En desarrollo vale por defecto `http://localhost:3000/api`; en producción es obligatoria.
  - Hay una copia del `http-client` en cada app (D-31). Un cambio en una se repite en la otra. La única diferencia es que la web elige la URL según corra en el servidor o en el navegador (D-33).
- **Motivo:** Next extiende `fetch` en el servidor con caché (`next: { revalidate, tags }`) y Axios no la aprovecha. Lo que suma Axios (JSON automático, error en 4xx y 5xx, configuración común) lo cubre un archivo chico. Usar lo mismo en las dos apps hace que las llamadas se escriban igual en todo el proyecto.
- **Descartado:** Axios en las dos apps, por la caché de Next; Axios en el panel y `fetch` en la web, porque son dos formas de hacer lo mismo; un valor por defecto también en producción, porque si se olvida la variable la app compila, apunta a `localhost` y ninguna llamada funciona sin que nada lo avise.
- **Nota:** la copia en dos apps se revisa si aparece otra pieza para compartir entre la web y el panel (D-37).

## D-31 Estructura del frontend por módulos y capas

- **Decisión:**
  - Las dos apps se organizan por módulo, con los mismos nombres que el backend (`auth`, `businesses`, `opening-hours`…), en `src/modules/`.
  - Dentro de cada módulo, las capas son `pages` (arma la pantalla) → `hooks` (estado y lógica) → `api` (llamadas HTTP), más `components` (solo vista, por props), `schemas` (Zod) y `domain` (funciones puras).
  - Un módulo usa a otro solo por su `index.ts`. ESLint lo verifica con `no-restricted-imports`, como las capas del backend (D-15). Lo que usan dos o más módulos va en `src/shared/`.
  - En la web, `src/app/` solo tiene rutas finas que usan los módulos. Los datos se piden en el servidor y solo lo interactivo lleva `'use client'`.
  - Los componentes de React se nombran en `PascalCase.tsx`; el resto de los archivos, en `kebab-case`.
  - "Abierto ahora" no se recalcula en el frontend: lo devuelve la API.
  - El detalle está en la skill `estructura-del-frontend`.
- **Motivo:** es la misma idea que el backend (D-06): separar vista, lógica y acceso a datos, y que cada integrante encuentre las cosas en el mismo lugar en las tres apps.
- **Descartado:** carpetas por tipo (`components/`, `hooks/` y `services/` globales), porque con varios módulos mezclan todo; un paquete compartido de tipos entre backend y frontend, porque necesita _workspaces_ y es demasiado para el tamaño del proyecto.

## D-32 React Router en el panel

- **Decisión:** el panel usa React Router (paquete `react-router`, modo _data_ con `createBrowserRouter`). Todas las rutas se registran en `src/app/router.tsx`.
- **Motivo:** es el router más usado y documentado para una SPA con React, y el más probable en el curso. Tener todas las rutas en un archivo sigue la idea de D-23 en el backend.
- **Descartado:** TanStack Router, que tiene mejor tipado pero menos material para aprender; ruteo propio con estado, porque no maneja el historial ni los enlaces.
- **Nota:** desde la versión 8, `RouterProvider` se importa de `react-router/dom` y todo lo demás de `react-router`. Ya no existe `react-router-dom`.

## D-33 Web y panel en Docker para desarrollo

- **Decisión:**
  - `web/Dockerfile` y `panel/Dockerfile` son imágenes de **desarrollo**, con la misma base que la API (`node:24-bookworm-slim`). Corren `npm run dev` escuchando en `0.0.0.0`.
  - `docker-compose.yml` suma los perfiles `web` y `panel`, y `full` para levantar todo. La API queda en `api` y `full`. Los perfiles se combinan.
  - Los cambios llegan con Compose Watch, igual que en la API (D-26). Si cambia la configuración (`next.config.ts`, `vite.config.ts`, `index.html`), se reinicia el contenedor; si cambia `package-lock.json`, se reconstruye la imagen.
  - La web y el panel no dependen de la API para arrancar: se pueden levantar contra una API que corra con `npm run dev`.
  - La web suma la variable `API_INTERNAL_URL`, solo del servidor: es la dirección de la API vista desde el servidor de Next. En Docker vale `http://api:3000/api`. El `http-client` la usa en el servidor y la pública en el navegador (D-30).
- **Motivo:** completar lo que D-26 dejó para más adelante: que un integrante levante el proyecto entero con solo Docker. `API_INTERNAL_URL` hace falta porque dentro de un contenedor `localhost` es el propio contenedor: el navegador llega a la API por `localhost:3000`, pero el servidor de Next no. En producción pasa lo mismo cuando la API está en una red interna.
- **Descartado:** que la web y el panel dependan de la API en el compose, porque obligaría a levantarla aunque se use `npm run dev`; red del host (`network_mode: host`), porque en Docker Desktop para Windows no es confiable; un perfil por combinación posible, porque los perfiles ya se combinan.
- **Nota:** complementa a D-26. Las imágenes de producción se definen con el hosting.

## D-34 Documentación de la API con OpenAPI y Swagger, generada desde Zod

- **Decisión:**
  - El detalle de cada endpoint se documenta con OpenAPI 3.1, generado con `zod-openapi` desde los **mismos esquemas Zod** que validan la ruta.
  - Cada módulo declara sus endpoints en `routes/<módulo>.openapi.ts` y se registran en `src/openapi.ts`, igual que las rutas en `src/routes.ts` (D-23). El formato de error común está en `shared/openapi/` (`ErrorResponse`).
  - Swagger UI se sirve en `/api/docs` y la especificación en `/api/openapi.json`. Están activos en todos los entornos menos producción.
  - Roles: **Swagger** para ver y probar un endpoint mientras se programa; **Postman** (`docs/postman/`) para correr colecciones enteras de pruebas de una vez y guardar escenarios. Postman puede importar `/api/openapi.json` para armar las requests.
  - `docs/api.md` sigue teniendo las reglas comunes y la lista de endpoints del MVP (D-25).
- **Motivo:** escribir el detalle a mano en `docs/api.md` se desactualiza apenas cambia un campo. Generado desde Zod, la documentación es el mismo código que valida: si cambia el esquema, cambia la documentación. Swagger además deja probar cada endpoint desde el navegador y, como se sirve desde la misma API, manda la cookie de sesión sin configurar nada.
- **Descartado:** escribir el YAML de OpenAPI a mano, porque es otra copia que se desactualiza; `@asteasolutions/zod-to-openapi`, que obliga a registrar cada esquema por separado, mientras que `zod-openapi` usa `.meta()` nativo de Zod 4; Swagger también en producción, porque expone la forma de toda la API sin aportar a los usuarios; reemplazar Postman, porque Swagger no corre colecciones ni guarda escenarios.
- **Nota:** actualiza a D-25, que dejaba el detalle por endpoint en `docs/api.md`. El papel de Postman lo precisa D-35.

## D-35 Postman para escenarios, no como catálogo de endpoints

- **Decisión:**
  - El catálogo de endpoints es Swagger (D-34). La colección de Postman no repite cada endpoint: guarda **escenarios**, es decir, flujos de varios pasos que usan la sesión o variables (por ejemplo: iniciar sesión → editar la ficha → ver el cambio en la ficha pública).
  - Para probar un endpoint suelto en Postman, se importa `http://localhost:3000/api/openapi.json` (Import > Link) en lugar de escribir la request a mano.
  - Las pruebas automáticas de la API son pruebas de integración con Supertest (D-15), que corren en la CI en cada PR. Postman no las reemplaza.
  - Las requests `[Pendiente]` que ya están en la colección se quedan hasta que su endpoint esté en Swagger. Ahí se sacan, salvo que formen parte de un escenario.
- **Motivo:** mantener cada endpoint a mano en Postman y también en Swagger es la misma información dos veces, y la copia de Postman se queda vieja. Los flujos con sesión son justo lo que Swagger no hace.
- **Descartado:** sacar Postman, porque es la forma más cómoda de correr un flujo con cookie y figura en D-15 y en el ERS (RNF-09); mantener la colección como catálogo completo, por la duplicación.
- **Nota:** precisa los papeles de Swagger y Postman de D-34 y la fila de Postman de D-15.

## D-36 El estado de las tareas vive solo en Trello

- **Decisión:**
  - Trello es la única fuente del **estado** de las tareas: qué está hecho, en curso o pendiente.
  - `epicas-e-historias.md` es el **plan**: épicas, historias, criterios de aceptación y una primera lista de tareas para armar las tarjetas.
  - Cuando la tarjeta de una historia ya existe, sus tareas se agregan, cambian o dividen **solo en Trello**. El documento no se vuelve a sincronizar con el checklist: se actualiza solo si cambia el alcance de la historia o sus criterios.
  - El documento no tilda tareas ni lleva un conteo de tareas.
- **Motivo:** el checklist estaba en los dos lugares y se desincronizó dos veces (el total de tareas de EP-00 y el texto de la CI).
- **Descartado:** sincronizar los dos a mano, por lo anterior; borrar las tareas del documento, porque las historias que todavía no tienen tarjeta las necesitan como plan.

## D-37 Herramientas que no se suman por ahora

- **Decisión:** por ahora no se agregan Storybook, monorepo con _workspaces_ (un paquete compartido entre las apps), Dependabot ni _pre-commit hooks_ (Husky y lint-staged).
- **Motivo:** somos 5 y el MVP tiene fecha. Cada herramienta suma configuración y mantenimiento sin resolver un problema concreto de hoy. Los errores de lint, formato, tipos y pruebas ya los frena la CI en cada PR, y correr `lint` antes de subir sigue siendo regla (`CONTRIBUTING.md`).
- **Descartado:** sumarlas "por las dudas", por el costo de mantenerlas.
- **Nota:** se revisa cada una si aparece su motivo: _workspaces_, si además del `http-client` hay más código para compartir entre la web y el panel (D-30); Storybook, si hay varios componentes visuales reutilizables; Dependabot, si el proyecto sigue después de la entrega.

## D-38 Estilos con Tailwind CSS y los tokens del mockup

- **Decisión:**
  - La web y el panel usan Tailwind CSS 4: `@tailwindcss/postcss` en la web (Next) y `@tailwindcss/vite` en el panel.
  - Los colores, las tipografías y las formas del mockup se declaran como **tokens** en el `@theme` de `src/shared/ui/theme.css`, con nombres en inglés (`ink`, `paper`, `brand`, `accent`, `alert`, `font-display`…). Hay una copia en cada app, como el `http-client` (D-30): un cambio en una se repite en la otra en el mismo PR.
  - Las pantallas usan solo esos tokens: nada de colores sueltos (`bg-[#00473C]`). Si falta uno, se agrega al tema.
  - Las fuentes se sirven desde la app: `next/font` en la web y `@fontsource` en el panel.
  - El mockup es una referencia, no un plano: los tokens se respetan siempre; la distribución y los detalles de cada pantalla puede cambiarlos quien la arma, explicándolo en el PR con una captura. El detalle está en `docs/diseno.md`.
- **Motivo:** con cinco personas armando pantallas a la vez, los tokens evitan que cada uno invente su propio color o botón. Tailwind funciona igual en Next y en Vite, y en la versión 4 el tema se declara en CSS, sin archivo de configuración. El mockup tiene un estilo propio (verde oscuro y verde lima, formas de píldora, sin sombras) que se arma bien con clases utilitarias.
- **Descartado:** CSS Modules, porque cada pantalla tiene su archivo de estilos y la coherencia depende de que todos usen las mismas variables a mano; una librería de componentes (MUI, shadcn/ui), porque su estética choca con la del mockup y habría que pisarla en cada componente; CSS-in-JS (styled-components), porque corre en el navegador y no se lleva bien con los Server Components de Next.
- **Nota:** Tailwind, el tema y los componentes base de `shared/ui` se instalaron con HT-02. Los tokens salen del mockup del 06/11/2026; si el mockup cambia, se actualizan el tema y `docs/diseno.md` en el mismo PR.

## D-39 Ramas `develop` y `main`, con una rama y un PR por historia

- **Decisión:**
  - Dos ramas fijas y protegidas: `develop` tiene el trabajo del sprint y `main` tiene lo entregado. `develop` es la rama por defecto del repositorio.
  - **Protecciones en GitHub:** PR obligatorio en las dos ramas, sin `push --force` y sin poder borrarlas. `main` exige 1 aprobación; `develop` exige 0, y que lo mire un compañero es un acuerdo del equipo. La CI **no** es obligatoria en ninguna: quien acepta el PR mira que esté en verde. El detalle, con los demás ajustes, está en `CONTRIBUTING.md` ("Configuración de GitHub").
  - **Una rama por historia**, desde `develop` actualizada, con el código de la historia: `feat/us-01-business-list`. Si la historia tiene backend y pantalla, las dos personas trabajan en la **misma rama**: una en `backend/` y la otra en `web/` o `panel/`.
  - En una rama compartida, antes de cada `push` se hace `git pull --rebase`, y nunca `push --force`.
  - **Un PR por historia**, contra `develop`, cuando la historia está completa. Lo aprueba **cualquier compañero** que no la haya hecho.
  - Al cerrar el sprint, después de la demo, se abre un PR de `develop` a `main`. Se mergea con _merge commit_, nunca con _squash_, para que las dos ramas no se separen.
  - **Arreglo urgente:** una rama `hotfix/` desde `main`, con PR directo a `main`. Después, un PR de `main` a `develop` para que el arreglo no se pierda. Las ramas de historias en curso se actualizan desde `develop` cuando lo necesitan (`git merge develop`).
  - La CI corre en los PR contra `develop` y contra `main`.
- **Motivo:** somos pocos para revisar PR. Un PR chico por cada parte de una historia (el contrato, el backend, la pantalla) deja trabajo esperando revisión y obliga a revisar cambios mínimos. Con un PR por historia, cada PR es una historia terminada y se revisa una sola vez. `develop` deja trabajar el sprint sin tocar lo que se muestra: `main` siempre tiene una versión que pasó por la demo, y encaja con staging (`develop`) y producción (`main`).
- **Descartado:** seguir solo con `main` y ramas cortas (GitHub Flow), porque `main` tendría trabajo a medias del sprint; Git Flow completo, con ramas `release`, porque es para productos con versiones numeradas; un PR chico para el contrato antes del resto, por la espera de revisión; una rama por persona en lugar de por historia, porque el frontend no vería el contrato hasta que se mergee.
- **Nota:** el PR de una historia supera muchas veces los 400 renglones: ese límite de `CONTRIBUTING.md` pasa a ser solo una recomendación para PR que no son de una historia. Resuelve la fila de `develop` de D-20 y actualiza D-16.

## D-40 Reparto por área y frontend en paralelo con datos de ejemplo

- **Decisión:**
  - **Reparto por área.** Cada persona es dueña de un área del código y toma las historias que la tocan. En el backend, un dueño por módulo: `businesses` (con `categories`), `auth` y `opening-hours`. En el frontend, un dueño por app: `web` y `panel`, cada uno con todos los módulos de su app. Ser dueño es tomar primero esas historias, conocer ese código y revisar los PR que lo tocan; no es exclusivo.
  - La épica dice **qué** ve el usuario (planificar y demo); el área dice **quién** la hace. Cada historia lo indica en su descripción: `**Área del código:** businesses (backend) · web`.
  - **El contrato primero.** El primer commit del backend en la rama de la historia es el contrato: el esquema de Zod de la respuesta en `schemas/` y su documentación en `routes/<módulo>.openapi.ts` (D-34), sin la lógica. Quien lo sube tilda la tarea "Contrato" y lo avisa en un comentario de la tarjeta.
  - **El frontend no espera al backend.** Con el contrato, arma la pantalla con **datos de ejemplo**: la función de `api/` del módulo devuelve los datos de `api/<módulo>.fixtures.ts`, validados con el mismo esquema de Zod. La página y el hook no se enteran.
  - **La última tarea del frontend es conectar con la API:** la función de `api/` pasa a usar el `http-client` (D-30). La historia no está terminada sin esa tarea.
  - El checklist de una historia con pantalla sigue este orden: `[BE] Contrato` → tareas de backend → tareas de pantalla con datos de ejemplo → `[WEB]` o `[PANEL] Conectar con la API`.
- **Motivo:** la épica y el código no coinciden (EP-01, EP-02 y EP-04 usan `businesses`), así que repartir por épica hace que dos personas toquen la misma carpeta. Repartir por área evita pisarse. Con el contrato acordado el primer día, el frontend avanza en paralelo, y conectar es un cambio chico en un solo archivo porque los datos de ejemplo ya tienen la forma real.
- **Descartado:** repartir por épica, por lo anterior; un dueño por módulo de punta a punta, porque `businesses` tiene casi la mitad de las historias y `categories` una sola, y porque obliga a cada uno a manejar Next y Vite; MSW para simular la API, porque suma una herramienta (D-37); que el frontend espere al backend terminado, porque frena a dos personas.
- **Nota:** el área va en la descripción y no como etiqueta, para que se lea junto a la épica al abrir la tarjeta. Actualiza las etiquetas por área de D-17.

## D-41 Luxon como librería de fechas

- **Decisión:**
  - El backend usa **Luxon** para las fechas con zona horaria. D-12 dejaba abierta la elección entre Luxon y date-fns-tz.
  - La configuración está en `backend/src/config/luxon.ts` y la cargan el servidor (`server.ts`) y las pruebas (`vitest.config.ts`). Hace dos cosas:
    - Una zona horaria inválida lanza un error (`throwOnInvalid`), en lugar de dar un estado inventado.
    - Una fecha sin zona explícita se arma en UTC (`defaultZone`), nunca en la zona de la máquina. Así el resultado es el mismo en la compu de cada uno, en la CI y en el servidor.
  - El dominio (`isOpenNow`) recibe y devuelve tipos simples: horas `HH:mm`, fechas `AAAA-MM-DD` y `Date`. Luxon queda adentro de la función y no se filtra a los servicios ni a la API.
- **Motivo:** Luxon trae las zonas horarias IANA integradas: "este instante en `America/Argentina/Buenos_Aires`" es una sola llamada (`setZone`). Numera los días de 1 (lunes) a 7 (domingo), igual que `opening_hours.day_of_week`, y sus fechas son inmutables: sumar un día devuelve una fecha nueva y no cambia la original.
- **Descartado:** date-fns-tz, porque trabaja sobre `Date`, que siempre se muestra en la zona de la máquina, y es fácil mezclar la hora local con la de UTC. Además necesita date-fns y numera el domingo como 0. La API `Temporal` de JavaScript, porque Node 24 todavía no la trae sin una opción experimental.
- **Nota:** `npm install` en Windows puede borrar del `package-lock.json` los binarios opcionales de otras plataformas (los de `@rolldown/binding-*` y `lightningcss-*`). Sin ellos, la CI en Linux no puede correr las pruebas. Antes de subir un cambio de dependencias, revisar con `git diff package-lock.json` que solo cambien los paquetes agregados.

## D-42 Errores comunes en Swagger

- **Decisión:** pendiente. Falta definir si cada endpoint declara en Swagger los errores comunes que vienen de los middlewares globales (`500 INTERNAL_ERROR` y `400 INVALID_JSON`) o solo sus errores propios. Las opciones son:
  - **A. Solo los errores propios.** Los comunes quedan documentados una sola vez, en la sección 3 de `docs/api.md`.
  - **B. Todos, sumados desde `src/openapi.ts`.** El registro central los agrega a cada endpoint, así ningún módulo los repite ni se olvida.
- **Motivo:** cualquier endpoint puede devolver esos errores. Por ejemplo, un `GET /api/businesses` con un cuerpo JSON mal formado responde `INVALID_JSON`. Pero `docs/api.md` solo pide declarar los errores propios (sección 5), y la regla afecta a todos los módulos, así que no se resuelve desde una sola historia.
- **Nota:** mientras no se decida, rige la opción A. Surgió al documentar el listado de negocios (US-01).

## D-43 Mensajes de validación de Zod en español

- **Decisión:**
  - Cada app configura una sola vez el idioma español de Zod (`z.config(z.locales.es())`). En el backend está en `backend/src/config/zod.ts`: lo importa `app.ts` antes que cualquier esquema y Vitest lo carga en `setupFiles`.
  - Ese idioma es la base: ningún mensaje de validación sale en inglés. Cuando el mensaje que arma Zod no se entiende bien, el esquema trae uno propio. Pasa sobre todo en los campos que la persona completa en un formulario.
  - `web/` y `panel/` hacen lo mismo en su propia configuración cuando sumen el primer formulario.
- **Motivo:** los mensajes de Zod llegan a la persona en el `details` de `VALIDATION_ERROR` y en los formularios, y los mensajes van en español (`docs/api.md`). Sin configurar nada, Zod los arma en inglés (`Too big: expected number to be <=100`).
- **Descartado:** escribir un mensaje propio en cada regla de cada esquema, porque el que se olvida sale en inglés; traducir los mensajes en el middleware `validate`, porque repite lo que Zod ya trae.
- **Nota:** algunos mensajes del idioma de Zod suenan forzados (`Inválido dirección de correo electrónico`). Por eso quedan permitidos los mensajes propios.

## D-44 Parámetros de la URL de la web en español

- **Decisión:** opción A. Los parámetros de la URL de la web pública (lo que va después del `?`) van en español: `/?pagina=2`, `/?rubro=panaderia`. La web los traduce a los nombres de la API (`page`, `category`) al pedir los datos. La única excepción es la búsqueda, que usa `?q=` (`/?q=pan&rubro=panaderia`), con el mismo nombre que en la API.
- **Motivo:** el vecino ve y comparte esas URLs, igual que las rutas (D-29), y D-29 cubre las rutas, pero no los parámetros. `q` es la convención de búsqueda de casi todos los sitios (Google, YouTube y la mayoría de los demás): cualquiera la reconoce, y un nombre en español sería más largo sin ser más claro.
- **Descartado:** B, en inglés e iguales a la API (`/?page=2&category=panaderia`). No hay traducción, pero la URL que ve el vecino mezcla idiomas.
- **Nota:**
  - Estuvo pendiente desde la versión 0.23 con estas dos opciones, y mientras tanto rigió la opción A: el listado de US-01 usa `?pagina=`, el filtro de US-03 usa `?rubro=`, la búsqueda de US-02 usa `?q=` y el filtro "Abierto ahora" de US-04 usa `?abierto=si`. La ubicación del visitante de US-06 no viaja en la URL (D-62).
  - Un parámetro de la URL mal formado o que no existe se ignora, sin mostrar un error. Un rubro inválido se muestra como "Todo", igual que una `?pagina=` inválida vuelve a la 1. Un rubro bien formado que no existe (`?rubro=heladeria`) muestra el estado vacío del listado con "Ver todos".
  - Un `q` vacío o de más de 100 caracteres (`MAX_SEARCH_LENGTH`) se ignora y el listado se muestra sin búsqueda: así la API nunca recibe un `q` que respondería con un 400.
  - Para US-04, el parámetro es `?abierto=si` (sin tilde, consistente con `?pagina=` y `?rubro=`), y la web lo traduce a `openNow=true` al pedir los datos a la API. Solo `si` (o `sí`, sin distinguir mayúsculas ni espacios en los bordes) activa el filtro; cualquier otro valor se trata como desactivado sin error, y cuando está desactivado se omite de la URL para mantener `/` limpio. Si llega repetido, vale el primer valor.

## D-45 `pages/` con componentes de servidor en los módulos de la web

- **Decisión:** opción A. Un módulo de `web/` tiene una carpeta `pages/` con componentes de servidor asíncronos (componentes que piden los datos en el servidor con `await`). La ruta de `app/` queda fina: lee `params` o `searchParams` dentro de un `<Suspense>` y le pasa los valores al componente de `pages/`, que pide los datos y arma la pantalla. La skill `estructura-del-frontend` suma `pages/` al árbol de la web.
- **Descartado:** B, que la ruta de `app/` pida los datos y arme la pantalla, y el módulo solo aporte `api`, `components` y `schemas`. Llena `app/` de lógica, cuando D-29 y la skill la dejan solo para rutas, y deja a la web sin la capa `pages` que D-31 da a todos los módulos.
- **Motivo:** la web tiene `cacheComponents: true` y no hay un `loading.tsx` global. Con esa configuración, leer `searchParams` fuera de un `<Suspense>` bloquea el prerender (que Next arme la página antes de que alguien la pida). D-31 lista `pages` como capa de los módulos, pero el árbol de la web en `estructura-del-frontend` no la incluye, y dice que en la web esa capa es `app/`.
- **Nota:** el listado de US-01 la usa: `app/page.tsx` y `modules/businesses/pages/BusinessListPage.tsx`. La ficha de US-08 también: `app/negocios/[slug]/page.tsx` lee `params` dentro del `<Suspense>` y usa `modules/businesses/pages/BusinessDetailPage.tsx`. Con `params` pasa lo mismo que con `searchParams`.

## D-46 Código HTTP de la página 404 de la ficha

- **Decisión:** opción A. La página 404 de una ficha que no existe (`/negocios/[slug]`, US-08) responde con código HTTP 200 y lleva `<meta name="robots" content="noindex">`. El visitante ve la página 404 y los buscadores no la guardan.
- **Descartado:**
  - Responder 404 a todos. Obliga a pedir el negocio antes de empezar a mandar la página: sacar el `<Suspense>` (se pierde el esqueleto de carga y se bloquea el prerender, D-45) o consultar la API desde el proxy, con dos pedidos por visita.
  - Llamar a `notFound()` también en `generateMetadata`. Se probó: solo da 404 a los bots que leen el HTML sin JavaScript (WhatsApp); Chrome y Googlebot siguen recibiendo 200, porque a ellos Next les manda la metadata después de empezar la página. No cambia nada importante y suma un caso más.
- **Motivo:** la web tiene `cacheComponents: true`, y la ficha se pide dentro de un `<Suspense>` (D-45). Cuando `notFound()` se llama ahí, Next ya empezó a mandar la página con código 200, así que no lo puede cambiar: muestra `not-found.tsx` y agrega el `noindex`. El criterio de US-08 se cumple para el visitante, y la API sí responde 404 (RF-08). Lo que cambia es lo que ven los buscadores y las herramientas que miran el código HTTP.
- **Nota:** surgió al armar la ficha de US-08. Googlebot respeta el `noindex`, así que una ficha que no existe no queda en el buscador. Si más adelante hace falta el 404 HTTP en la web (por ejemplo, para un monitor de enlaces rotos), se revisa con esta decisión.

## D-47 Carpeta `metadata/` en los módulos de la web

- **Decisión:** un módulo de `web/` tiene una carpeta `metadata/` con las funciones que arman la metadata de una pantalla (título y vista previa al compartir, D-27). Cada archivo se llama `<pantalla>.metadata.ts` y exporta una función `<pantalla>Metadata`, que la ruta de `app/` llama desde `generateMetadata`. Puede usar `api/` y `domain/`, y nunca lanza un `ApiError`. La metadata fija de una ruta, que no depende de datos, se escribe directo en la ruta con `export const metadata`, sin archivo aparte. La skill `estructura-del-frontend` suma `metadata/` al árbol de la web.
- **Descartado:**
  - Dejarla en `pages/`, junto al componente de la pantalla. Funcionaba, pero esa carpeta es para componentes que arman la pantalla, y la metadata no lo es.
  - Escribirla dentro de `app/<ruta>/page.tsx`. Es lo que muestra la documentación de Next, pero engorda la ruta, que D-45 deja fina.
- **Motivo:** la metadata de una pantalla pide datos a la API, así que no puede ir en `domain/` (funciones puras). Se espera más de una (por ejemplo, otras pantallas públicas), y una carpeta propia evita mezclarlas con los componentes.
- **Nota:** surgió al revisar la ficha de US-08, donde `business-detail.metadata.ts` estaba en `pages/`. Hoy hay una sola; si queda como la única, se sigue pudiendo escribir directo en la ruta.

## D-48 Zona horaria y hora actual en la ficha

- **Decisión:**
  - La web toma la zona horaria de la respuesta de la API (`schedule.timezone`), no de una constante. Es la zona de la localidad (D-12).
  - El estado (`status.state`) sale siempre de la API (D-31). La web no lo recalcula: solo le da formato.
  - "Hoy" sale de `schedule.today`, nunca del reloj del navegador.
  - Para el texto relativo ("en 40 min", "mañana", "el viernes") la web usa la hora del servidor. `BusinessDetailPage` la lee con `new Date()` después de pedir el negocio y dentro del `<Suspense>` de la ruta, y la pasa por parámetro a los componentes. Así es compatible con `cacheComponents` (D-45): leer el reloj antes de algo dinámico haría que Next congele la hora al prerenderizar.
  - La función que arma el texto (`domain/business-status-text.ts`) es pura: recibe el estado, la hora y la zona por parámetro.
- **Motivo:** el estado ya lo calcula la API con las reglas RN-01 a RN-04, y repetirlo en la web daría dos resultados posibles. La zona viene en la respuesta para que la web sirva en otra localidad sin cambiar código. La hora del servidor y la zona de la localidad dan el mismo texto en cualquier navegador, sin importar la zona de la máquina del visitante.
- **Descartado:**
  - Mostrar solo el texto absoluto, sin hora actual en la web. Con `today` (un día de la semana) no se distingue "hoy" de "el próximo <día>" cuando la próxima apertura cae el mismo día de la semana que hoy.
  - Sumar a la API un campo `todayDate` con la fecha local, porque agrega un campo al contrato para algo que la web resuelve con la hora y la zona.
- **Nota:** el texto relativo ("en 40 min") puede quedar desfasado si la pestaña queda abierta mucho tiempo; la hora absoluta ("· 12:40") sigue siendo correcta. El listado no usa esto todavía. Surgió al armar la ficha de US-09.

## D-49 Texto de estado y horario de la semana de la ficha

- **Decisión:** la línea de texto bajo la etiqueta de estado de la ficha sigue estas reglas (`domain/business-status-text.ts`):

  | Estado         | Texto                                                                                                                                                                                                                                                      |
  | -------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
  | `open`         | Si faltan 60 minutos o menos, "Cierra en 40 min · 12:40", en negrita. Si no: "Cierra a las 13:01", "Cierra mañana a las 02:00", "Cierra el viernes a las 12:00" o "Cierra el próximo martes a las 09:00". Con `closesAt` en `null`, "Abierto las 24 horas" |
  | `closed`       | Igual que `open`, con "Abre…". Con `nextOpeningAt` en `null`, sin línea                                                                                                                                                                                    |
  | `closed_today` | "Vuelve mañana a las 09:00" o "Vuelve el viernes a las 09:00". Nunca va en negrita ni dice "en N min": la etiqueta ya dice "Hoy no abre"                                                                                                                   |
  | `paused`       | Sin línea, solo la etiqueta                                                                                                                                                                                                                                |
  - Si la hora ya pasó, o la fecha o la zona horaria no son válidas, no hay línea. La ficha no se rompe.
  - Formato `es-AR` de 24 horas (`00:00`, nunca `24:00`). Los minutos se redondean hacia arriba ("en 1 min", nunca "en 0 min"). Los días se comparan en el calendario local de la zona (D-48). "El próximo <día>" se usa desde los 7 días de diferencia.
  - **Horario de la semana** (`components/WeeklySchedule.tsx`): los 7 días siempre visibles, sin desplegar. Hoy va resaltado en `brand`, con "Hoy" y `aria-current="date"`. Los turnos se escriben "08:00 – 13:00 · 17:00 – 21:30". Un turno que cruza la medianoche va en el día en que empieza (RN-02). Un día sin turnos dice "Cerrado" (RN-03).

- **Motivo:** el mockup muestra ejemplos sueltos, no todos los casos. Escribir las reglas evita que la ficha y el listado digan cosas distintas para el mismo negocio. "Mañana" se dice siempre que el cambio es otro día: con turnos encadenados, el cierre de mañana puede ser más tarde que la hora actual, y sin "mañana" se leería como de hoy. La pausa no lleva texto porque la API no guarda el motivo, e inventarlo ("por vacaciones") sería mentir.
- **Descartado:**
  - "Cierra a las 02:00" pasada la medianoche, como el mockup, por lo anterior.
  - Los turnos como en el mockup ("08–13 y 16:30–21:30"), porque mezcla horas con y sin minutos. Con `HH:mm` siempre, se leen igual todos los días.
  - Un horario plegable, porque el mockup lo muestra entero.
- **Nota:** las diferencias con el mockup están en la sección 5 de `docs/mockup/web.md`. El texto corto de la fila del listado en celular ("Cierra 02:00") queda pendiente para otra historia.

## D-50 Caché de datos fijos de la API en la web

- **Decisión:**
  - Los datos que no dependen de la URL ni de la hora (hoy, los rubros) se piden en una función con `'use cache'` (la directiva de Next que guarda el resultado de una función en su caché).
  - Si la API responde, la función usa `cacheLife('hours')`. Si falla, no lanza el error: devuelve el fallo como valor con `cacheLife('seconds')`, y la capa `api/` lo relanza como `ApiError`. La convención de errores no cambia (D-30).
  - Ese `fetch` no lleva `next.revalidate`: la duración tiene una sola fuente, `cacheLife`.
  - El rubro elegido, que sale de `searchParams`, se resuelve aparte, en la parte dinámica de la página.
  - El `fetch` sigue pasando solo por el `http-client` (D-30).
  - Hoy lo usa `listCategories` en `web/src/modules/businesses/api/businesses.api.ts`.
- **Motivo:** con `cacheComponents` (D-45), el filtro entra en la parte estática de la página y en la precarga, sin mostrar el esqueleto en cada carga, y los rubros se piden como mucho una vez por hora. Un fallo no queda guardado en la parte estática: dura como mucho un minuto y se vuelve a pedir.
- **Descartado:**
  - `next: { revalidate }` en el `fetch` dentro de la parte dinámica. Los rubros quedarían detrás de `searchParams` y nunca entrarían en la parte estática.
  - Lanzar el error dentro de la función cacheada. El filtro vacío quedaría guardado por horas.
  - Pedir los rubros junto con el listado. Se perderían la caché y la precarga.
- **Nota:** complementa a D-30 y a D-45. Si aparece otro dato fijo (por ejemplo, las localidades), se usa el mismo patrón. Surgió en US-03.

## D-51 Zona horaria inválida en una localidad

- **Decisión:**
  - Si `localities.timezone` trae una zona que no existe, la API responde 500 con el código `INVALID_LOCALITY_TIMEZONE` y el mensaje genérico "Error interno del servidor". No muestra la zona al cliente.
  - `OpeningHoursService` valida la zona antes de calcular el estado (`isOpenNow`) y el horario de la semana (`weeklySchedule`), con `assertValidTimezone`. Así el listado y la ficha fallan igual: ninguno muestra un estado ni un día inventados.
  - El manejador de errores registra en el log todo `AppError` de código 5xx, con la zona dentro del error. Antes solo registraba los errores inesperados.
  - El seed valida la zona con la misma función antes de crear la localidad.
- **Motivo:** una zona inválida es un dato roto del servidor, no un error del cliente. `luxon.ts` ya pide que una zona mal escrita falle y no dé un estado inventado (D-41). Hoy no hay un endpoint que escriba localidades: la zona entra solo por el seed, así que validar ahí y al calcular cubre todos los caminos. La web ya no muestra el texto de estado cuando la API falla.
- **Descartado:**
  - Degradar: responder el negocio con `status` y `schedule` en `null`. El listado seguiría andando, pero el dato roto pasaría inadvertido.
  - Validar solo al escribir. Hoy basta con el seed, pero una zona cargada a mano en la base llegaría igual al cálculo.
- **Nota:** surgió en la PR #19 (US-09). Cuando exista un endpoint para crear o editar localidades, su esquema de Zod tiene que validar la zona con `assertValidTimezone`. Una localidad mal cargada rompe el listado entero mientras no se corrija el dato.

## D-52 Contraseña de 8 a 72 caracteres y costo de bcrypt

- **Decisión:**
  - La contraseña del registro tiene entre 8 y 72 caracteres. El mínimo es el de RF-13; el máximo lo validan el esquema Zod del backend y el del formulario del panel, con el mismo valor.
  - El hash se calcula con bcrypt y un costo de 10 (`BCRYPT_ROUNDS` en `backend/src/modules/auth/services/auth.service.ts`). El costo es la cantidad de rondas: cada punto más duplica el tiempo de cálculo.
  - El email se guarda sin espacios alrededor y en minúsculas, para que `Juan@mail.com` y `juan@mail.com` sean la misma cuenta.
- **Motivo:** bcrypt solo usa los primeros 72 bytes de la contraseña e ignora el resto sin avisar. Con el tope, el dueño no elige una contraseña larga creyendo que cuenta entera.
- **Descartado:**
  - Sin máximo. Dos contraseñas que comparten los primeros 72 bytes quedarían como la misma, sin que nadie lo sepa.
- **Nota:** Zod cuenta caracteres, no bytes. Una letra con tilde o una `ñ` ocupa 2 bytes, así que una contraseña de 72 caracteres con tildes puede pasar los 72 bytes y bcrypt ignora el final. **Pendiente:** decidir si el tope pasa a contarse en bytes. Surgió en US-12.

## D-53 Pruebas de hooks y componentes en la web con jsdom y Testing Library

- **Decisión:**
  - La web prueba sus hooks y componentes con **jsdom** (un navegador simulado que corre en Node) y **Testing Library** (`@testing-library/react` y `@testing-library/dom`), con Vitest.
  - El entorno por defecto de `web/vitest.config.ts` sigue siendo `node`. Cada archivo de pruebas de un hook o un componente pide el navegador simulado con `// @vitest-environment jsdom` en su primera línea.
  - Las esperas (por ejemplo, la pausa de 300 ms antes de buscar) se prueban con temporizadores falsos (`vi.useFakeTimers()`), sin esperar el tiempo real.
  - `next/navigation` se simula con `vi.mock`: `useRouter` devuelve un espía y la prueba revisa adónde navega el hook.
  - Las pruebas van en `web/tests/unit/`, replicando la ruta de `src/`, como las demás: `tests/unit/modules/businesses/hooks/use-search-field.test.ts`.
- **Motivo:** el hook del campo de búsqueda de US-02 (`useSearchField`) tiene lógica que una función pura no cubre: la espera que se reinicia con cada tecla, que se cancela al cambiar de rubro o al desmontar, y que una respuesta vieja no pise lo que el vecino sigue escribiendo.
- **Descartado:**
  - happy-dom, otro navegador simulado. Es menos fiel al navegador real y se usa menos con Testing Library.
  - jsdom para todas las pruebas. Las de lógica (api, domain, schemas) corren más lento sin ganar nada, y se mezclan los entornos.
  - Solo Playwright. D-15 lo deja para los flujos completos en el navegador, no para probar un hook o un componente por separado.
- **Nota:** el panel todavía no lo suma. Cuando lo haga, usa la misma configuración. Surgió en US-02.

## D-54 Listado de la web sin JavaScript

- **Decisión:** opción A. La web pública necesita JavaScript. Cuando el navegador no lo corre, `app/layout.tsx` muestra un aviso con `<noscript>` arriba de todo: "Para ver los negocios, activá JavaScript en tu navegador." No cambia nada más.
- **Motivo:**
  - La web tiene `cacheComponents: true` (D-45). Con esa configuración, lo que lee `searchParams` o `params` tiene que ir dentro de un `<Suspense>`, y Next manda ese contenido por streaming (en partes, dentro de la misma respuesta). El streaming necesita JavaScript para ubicar cada parte en su lugar: sin JavaScript, la página queda con los fallbacks (el esqueleto del listado y el campo de búsqueda vacío).
  - Es como funciona cualquier web hecha con React y streaming. Lo que tiene que andar sin JavaScript sí anda: la vista previa al compartir por WhatsApp sale de la metadata (D-27, D-47), que llega en el HTML, y los buscadores como Google corren JavaScript al indexar.
  - El aviso evita que el vecino vea una página que carga para siempre sin saber por qué.
- **Descartado:** B, armar el inicio sin `<Suspense>` para lo que depende de la URL, para que la página llegue completa también sin JavaScript. La página entera esperaría los datos, se perdería la parte estática (los rubros, que hoy llegan antes) y va contra el motivo de D-45 y D-50, para un caso que casi nadie tiene.
- **Nota:**
  - Surgió al revisar US-02 como pendiente (versión 0.33). Le pasa a toda la página, no solo a US-02: el listado (US-01), el rubro elegido en el filtro (US-03) y la ficha (`/negocios/[slug]`, que lee `params` dentro de un `<Suspense>`) tenían el mismo comportamiento.
  - Los formularios del listado (el buscador y el desplegable de rubros) siguen mandando sus datos con un GET a `/`, así la URL es válida aunque falle el JavaScript de la página.

## D-55 Búsqueda de texto sin mayúsculas ni tildes con `unaccent`

- **Decisión:**
  - `GET /api/businesses?q=` busca el texto en el nombre y en la descripción, sin distinguir mayúsculas ni tildes: "cafe" encuentra "Café del Puerto".
  - Se usa la extensión `unaccent` de PostgreSQL (una extensión que saca las tildes de un texto). La activa una migración (`CREATE EXTENSION IF NOT EXISTS unaccent`).
  - El repositorio (`PrismaBusinessRepository.findIdsMatching`) arma la lista de negocios que coinciden con una consulta SQL propia, porque Prisma no trae `unaccent`. Después la combina con el resto de los filtros (por ejemplo, el rubro) en el `where` de Prisma, así que la página y el total cuentan lo mismo.
  - La comparación es `strpos(lower(unaccent(campo)), lower(unaccent(q))) > 0`: busca el texto escrito tal cual, en cualquier parte del campo (`pan` encuentra "Panadería" y "Empanadas").
  - `q` llega sin espacios en los bordes y de hasta 100 caracteres (`MAX_SEARCH_LENGTH`); uno vacío cuenta como ausente. El repositorio no lo vuelve a validar.
- **Motivo:** no hay nada que mantener: ni columnas extra ni código que normalice el texto en cada alta o edición de un negocio (US-15). Funciona igual con los negocios que ya existen, y los datos guardados quedan como los escribió el dueño. La extensión viene con la imagen `postgres:17` de Docker (D-04) y Supabase la ofrece.
- **Descartado:**
  - Guardar columnas con el texto ya normalizado (sin tildes y en minúsculas), calculadas en la aplicación. Hay que mantenerlas en cada escritura y en el seed, y alcanza con olvidarse una vez para que la búsqueda falle sin avisar.
  - Una columna generada con `unaccent` dentro de la base. `unaccent` no está marcada como inmutable, así que PostgreSQL no la acepta en una columna generada sin una función envoltorio propia.
  - `ILIKE '%texto%'`. Ignora mayúsculas, pero no tildes, y un `q` con `%` o `_` funcionaría como comodín.
- **Nota:**
  - `unaccent` también iguala la `ñ` con la `n`: "nino" encuentra "Niño".
  - Como `unaccent` no es inmutable, la búsqueda no usa índices y recorre todos los negocios. Alcanza para los de una localidad (D-22). Si el catálogo crece mucho, se revisa esta decisión.
  - ~~En Supabase, la extensión se crea en el esquema `extensions`.~~ **Corregido en D-74:** sin indicar esquema, `CREATE EXTENSION` la deja en `public`, y D-74 la mueve a `extensions`. La API la encuentra en los dos, porque la llamada va sin calificar y el `search_path` de Supabase incluye ambos.
  - Surgió en US-02.

## D-56 Pruebas de punta a punta de la web con Playwright

- **Decisión:**
  - La web tiene pruebas de punta a punta (abren la web en un navegador de verdad, contra la API y la base con el seed) con **Playwright** (`@playwright/test`). Completa D-15, que ya elegía Playwright para los flujos completos, y D-53, que cubre los hooks y los componentes por separado.
  - Cubren el humo (lo mínimo para saber que la pantalla anda) de las pantallas públicas: el listado, la búsqueda por texto, la búsqueda dentro de un rubro, el estado vacío de una búsqueda, la ficha abierta desde el listado, la 404 de una ficha que no existe y que a 390 px la página no se desplace de costado.
  - Están en `web/e2e/`, fuera de `tests/`, así Vitest no las toma. La configuración está en `web/playwright.config.ts` y se corren con `npm run test:e2e`.
  - En local corren contra la web y la API que ya están prendidas (`http://localhost:3001` por defecto, o la de `E2E_BASE_URL`). Antes hay que instalar el navegador una vez con `npx playwright install chromium`.
  - En la CI corren en el job `web-e2e` de `.github/workflows/ci.yml`: un service `postgres:17`, las migraciones y el seed, la API compilada y la web compilada, cada una en segundo plano.
  - Una prueba guarda capturas de página completa del inicio y de una ficha a 390 px y a 1440 px en `web/test-results/screenshots/`. La CI sube siempre, aunque fallen las pruebas, el reporte HTML, `test-results/` (con las capturas y las trazas de lo que falló) y los logs de la API y la web como artefacto `web-e2e`. Sirven para las capturas que pide la plantilla del PR.
  - Solo Chromium.
- **Motivo:** el error de US-02 en el que el buscador no mostraba la búsqueda de la URL cuando el rubro cambiaba desde afuera lo encontró una prueba manual en el navegador, no las pruebas unitarias. Las unitarias prueban cada pieza por separado; estas prueban que las piezas juntas (la web, la API y la base) funcionen como las usa el vecino.
- **Descartado:**
  - Cypress. Es más pesado y D-15 ya había elegido Playwright.
  - Correr Chromium, Firefox y WebKit. Triplica el tiempo de la CI y, para el MVP, casi no encuentra errores que Chromium no encuentre.
  - Levantar todo con `docker compose` en la CI. Es más lento (construye las imágenes de cada app) y duplica lo que ya arman los pasos del job.
- **Nota:**
  - El panel no las suma todavía. Cuando lo haga, usa la misma configuración.
  - En local la web corre con `next dev`, que compila cada ruta la primera vez que se abre. Por eso el tiempo máximo por prueba es de 60 segundos, y el buscador se vuelve a escribir si se escribió antes de que la página estuviera lista.
  - El job `web-e2e` no se pudo probar antes de subir la rama: hay que mirarlo en la primera corrida del PR.
  - Junto con estas pruebas, `web/tests/unit/shared/panel-copies.test.ts` compara con el panel las copias de `api-error.ts`, `http-client.ts` y las regex de `no-restricted-imports` (D-30, D-31). La regex de la web no excluía `shared/` como la del panel y se corrigió. El `http-client` solo cambia en la URL base (D-33) y en los comentarios, que explican lo propio de cada app: la prueba compara el código sin esas dos partes. El panel no tiene todavía la prueba espejo.

## D-57 Contrato de la API compartido entre backend, web y panel

- **Decisión:**
  - El backend es la única fuente de verdad del contrato de la API: los esquemas Zod (D-34) y las constantes compartidas (`backend/src/shared/contract/constants.ts`: tamaños de página, longitudes máximas, estados de negocio, medios de pago, patrones y caracteres de control).
  - El comando `npm run contract:export` en `backend/` (script `backend/scripts/export-contract.ts`) genera, sin levantar el servidor ni necesitar la base de datos:
    - `backend/openapi.json` (el documento OpenAPI 3.1 que ya construye `createOpenApiDocument`).
    - `web/src/shared/api/contract/api-types.generated.ts` y `panel/src/shared/api/contract/api-types.generated.ts` (tipos TypeScript generados desde OpenAPI con `openapi-typescript`).
    - `web/src/shared/api/contract/api-constants.generated.ts` y `panel/src/shared/api/contract/api-constants.generated.ts` (constantes generadas desde `constants.ts`).
  - La web y el panel siguen validando en tiempo de ejecución con sus propios esquemas Zod y consumen las constantes generadas. Pruebas de contrato en `web/tests/unit/shared/api/api-contract.test.ts` y `panel/tests/unit/shared/api/api-contract.test.ts` comprueban que los tipos inferidos por Zod coincidan con los tipos generados (`expectTypeOf`) y que los ejemplos de `backend/openapi.json` pasen esos esquemas.
  - Un job `contract` en `.github/workflows/ci.yml` corre `npm run contract:export` y falla si alguno de los archivos generados difiere de lo subido al repositorio.
- **Motivo:** evita que el backend, la web y el panel se desfasen cuando cambia un campo, un estado o un límite (como `MAX_PAGE_SIZE`, `MAX_SEARCH_LENGTH` o `MAX_PASSWORD_LENGTH`), sin romper la independencia de las tres carpetas ni sus `Dockerfile` aislados (D-26, D-31, D-33). Los archivos generados viven dentro de cada app, así `web/` y `panel/` se construyen sin acceder a `backend/`.
- **Descartado:**
  - **Monorepo con `npm workspaces` y un paquete compartido (`packages/shared`).** Contradice D-31 y D-37 (evitar complejidad extra de monorepo) y obliga a cambiar los `Dockerfile` de cada app (D-26, D-33), que hoy copian solo su propia carpeta.
  - **Solo pruebas de contrato sin generar tipos ni constantes.** Detecta desfasajes en las respuestas, pero deja constantes duplicadas a mano entre `backend/`, `web/` y `panel/`.
- **Nota:** cuando cambia un esquema o una constante compartida en `backend/`, hay que correr `npm run contract:export` en `backend/` y subir los archivos actualizados en el mismo PR. Los archivos generados usan saltos de línea LF (`\n`) para que la comprobación de la CI sea idéntica en Windows y Linux.

## D-58 Foto del negocio con `<img>` nativo y marcador por defecto en `BusinessPhoto`

- **Decisión:**
  - El listado y la ficha pública muestran la foto del negocio mediante el componente cliente `BusinessPhoto` (`web/src/modules/businesses/components/BusinessPhoto.tsx`), que usa el elemento `<img>` nativo de HTML en lugar de `next/image`.
  - Cuando `photoUrl` es `null` o falla la carga de la imagen (`onError`, o `img.complete && img.naturalWidth === 0` al montar/hidratar), `BusinessPhoto` cae automáticamente al marcador por defecto (`bg-mint`, inicial del negocio y etiqueta "Sin foto").
  - En el listado (`variant="card"`), la imagen lleva `alt=""` (el enlace ya se anuncia por el nombre del negocio) y `loading="lazy"`; en la ficha (`variant="detail"`), lleva `alt="Foto de <nombre>"` y `loading="eager"`.
  - Se deshabilita localmente `@next/next/no-img-element` en esa única etiqueta `<img>` referenciando esta decisión.
- **Motivo:** en el MVP las URLs de las fotos pueden provenir de hosts dinámicos o locales según el entorno (Docker local en D-33, almacenamiento local o Supabase Storage en US-19 / D-14, y hosting todavía abierto en D-20). `next/image` exige declarar `images.remotePatterns` fijos en `next.config.ts`, rechaza hosts no registrados en tiempo de ejecución y complica SSR, Docker y pruebas unitarias. Encapsular `<img>` en un único componente `BusinessPhoto` evita acoplar la configuración ahora y permite migrar a `next/image` en un solo lugar cuando el hosting y el origen de las fotos queden fijos.
- **Descartado:**
  - **`next/image` con `remotePatterns` fijos o `unoptimized: true`.** Obliga a adivinar hosts que aún no están cerrados (D-20, US-19) o anula la optimización igual que `<img>` agregando indirección innecesaria.
  - **Renderizar `<img>` sin manejo de error.** Una URL rota dejaría el ícono roto del navegador en lugar del marcador por defecto de `docs/diseno.md`.
- **Nota:** surgió en US-11. Cuando se defina el hosting y el dominio definitivo de almacenamiento de imágenes (D-14, D-20, US-19), se puede evaluar pasar `BusinessPhoto` a `next/image` con `remotePatterns` cerrados sin tocar `BusinessCard` ni `BusinessDetail`.

## D-59 Filtro `openNow` calculado con `isOpenNow` y paginado en el servicio

- **Decisión:**
  - `GET /api/businesses?openNow=true` devuelve solo los negocios cuyo `status.state` es `open` en el momento de la consulta. Con `openNow=false` o sin el parámetro no se filtra: `false` no devuelve "solo los cerrados".
  - El repositorio no conoce el estado (D-22). Con `openNow=true`, `BusinessService.list` hace esto:
    1. Pide al repositorio todos los negocios que cumplen `q` y `category`, sin paginar (`findAll`, con el mismo orden por nombre y slug que `findPage`).
    2. Calcula el estado de cada uno con `OpeningHoursService.currentStatus` (el mismo cálculo que usa el listado, RN-01) y se queda con los que están `open`.
    3. Pagina ese resultado en memoria con `page` y `limit`. El `total` es la cantidad de negocios abiertos, no la de la localidad.
  - Sin `openNow=true`, el listado seguía con `findPage` paginando en la base. **Reemplazado por D-61**: el listado pasa siempre por `findAll`.
  - Un negocio en pausa o con "hoy no abro" nunca queda en la lista, porque `isOpenNow` los resuelve antes que el horario semanal.
- **Motivo:** el estado "abierto ahora" depende de la hora, de la zona horaria de la localidad y de la pausa (RN-01 y RN-10), y no se guarda en la base (D-22). Calcularlo en un solo lugar, `isOpenNow`, evita que la lista y la tarjeta digan cosas distintas. Una localidad tiene decenas de negocios, así que traerlos todos para filtrar y paginar en memoria alcanza. El `total` y las páginas salen del mismo resultado y son siempre coherentes.
- **Descartado:**
  - **Repetir la regla en SQL** para filtrar y paginar en la base. Es más rápido, pero duplica RN-01 (turnos que cruzan la medianoche, zona horaria, "hoy no abro") en dos lenguajes, y la copia en SQL se desfasa sin que ninguna prueba del dominio lo note.
  - **Guardar una columna `is_open`** que se actualice con un proceso programado. Es lo que D-22 ya descartó: el dato queda viejo entre una ejecución y otra.
  - **Filtrar solo la página pedida.** Las páginas quedarían con cantidades distintas y el `total` no respetaría el filtro, contra el criterio de aceptación de US-04.
- **Nota:**
  - Con `openNow=true`, el costo crece con la cantidad de negocios de la localidad que cumplen `q` y `category`. Si el catálogo crece mucho, se revisa esta decisión, igual que la de D-55.
  - US-05 (abiertos primero) también necesita el estado de todos los negocios antes de ordenar, así que reutiliza este camino. D-61 lo extiende: ahora el listado pasa **siempre** por `findAll` y pagina en memoria, con o sin `openNow`.
  - Surgió en US-04.

## D-60 Tarjetas, ramas y PR por grupo de funcionalidades y por área

- **Decisión:**
  - **Una tarjeta por grupo de funcionalidades y por área** (`[BE]`, `[WEB]`, `[PANEL]`) para todas las historias pendientes desde el Sprint 2 en adelante. Las tarjetas ya terminadas o en revisión no se reescriben.
  - **Formato del título:** `<emoji de épica> US-XX·YY [ÁREA] Nombre del grupo` (por ejemplo, `🟧 US-13·14 [BE] Sesión y permisos` y `🟧 US-13·14 [PANEL] Sesión y permisos`). Se conservan todos los códigos `US-xx`, sus historias y criterios de aceptación en la descripción para mantener la trazabilidad con el ERS.
  - **Un dueño, una rama y un PR por tarjeta:** desaparece la rama compartida entre backend y frontend. Convención de rama: `feat/us-xx-yy-<area>-<descripcion-en-ingles>`. Se mantienen `develop`, `main`, protecciones, `hotfix/` y merge commit de `develop` a `main` definidos en D-39.
  - **Contrato en `backend/openapi.json` (D-57), no en texto plano:** el `[BE]` mergea primero un PR mínimo de contrato a `develop` con `backend/openapi.json` y los tipos generados (`api-types.generated.ts`). Desde ese momento, `[WEB]` o `[PANEL]` avanzan en paralelo con fixtures tipados contra el contrato real. El frontend puede adelantar componentes o maquetado con datos de ejemplo antes de tener el backend listo, pero **no puede dar por terminada la tarjeta ni pasarla a `Hecho`** sin el contrato oficial en `backend/openapi.json` (con tipos generados en verde) y la tarea `Conectar con la API` contra el endpoint real.
  - **Tope de tamaño por PR:** alrededor de **400 líneas de código de producción** (excluyendo pruebas, fixtures y archivos generados). Si un grupo supera ese tamaño, se divide en dos tarjetas de la misma área en lugar de agrandar el PR.
  - **Sincronización por sprint:** las tarjetas `[BE]` y su `[WEB]` o `[PANEL]` de un mismo grupo se planifican en el mismo sprint para que cada grupo cierre demostrable.
  - **Checklist específico:** las tareas del checklist `"Tareas técnicas"` conservan el detalle técnico de esa área (carpeta/archivo, endpoint o componente, errores esperados y prueba que debe pasar).
- **Motivo:** con historias chicas de 2 a 4 tareas, la ceremonia por historia (rama compartida, rebases, espera entre áreas, PR y movimientos en Trello) frenaba la velocidad de desarrollo frente al plazo de entrega de mediados de diciembre. Agrupar historias cercanas que tocan el mismo módulo o pantalla y separarlas por área elimina los bloqueos y conflictos entre personas, reduce la cantidad de PR en EP-04 y EP-05 y mantiene PRs acotados y revisables.
- **Descartado:**
  - **Mantener ramas compartidas por historia (D-39/D-40 sin cambios):** obligaba al frontend a esperar commits del backend en la misma rama o resolver conflictos de rebase.
  - **Documentar el contrato solo como texto en Trello:** duplica la fuente de verdad y genera desfasajes de tipos al conectar con la API; `backend/openapi.json` (D-57) ya resuelve el contrato tipado y validado por CI.
  - **Unificar solo tareas del checklist dejando una tarjeta por US:** no elimina ramas compartidas ni reduce la cantidad de PR.
- **Nota:** reemplaza parcialmente a D-39 (pasa de rama/PR por historia con rama compartida a rama/PR por grupo × área) y a D-40 (el contrato viaja en `backend/openapi.json` en `develop` en lugar de un primer commit sobre una rama compartida).

## D-61 Orden del listado y distancia calculados en el servicio

- **Decisión:**
  - `GET /api/businesses` ordena siempre igual: **los negocios abiertos primero** y, dentro de cada grupo (abiertos y no abiertos), **los más cercanos al visitante**.
  - La ubicación del visitante llega en `lat` y `lng`, que van juntas: mandar una sola da `400 VALIDATION_ERROR`. Con ellas, cada negocio trae `distanceMeters` (metros enteros, en línea recta, con Haversine) y `distanceFormatted` (`"350 m"` por debajo de 1 km y `"1,2 km"` desde 1 km, con coma y un decimal). Sin ellas, o si el negocio no tiene coordenadas, los dos campos van en `null`.
  - Sin ubicación, los abiertos siguen primero y el resto se ordena por nombre. Dentro de un mismo grupo, los negocios sin distancia van después de los que la tienen, por nombre. Un empate de distancia también se desempata por nombre y, si el nombre es igual, por `slug`.
  - Esto vale con cualquier combinación de `q`, `category` y `openNow`.
  - El repositorio ya no pagina ni ordena: `findPage` se elimina y `findAll(filters)` devuelve todos los negocios que cumplen `q` y `category`, junto con su latitud y longitud. `BusinessService.list` hace siempre esto:
    1. Pide todos los negocios con `findAll`.
    2. Calcula el estado (`isOpenNow`) y la distancia de cada uno.
    3. Si `openNow=true`, se queda con los abiertos (D-59).
    4. Ordena con `openFirstThenDistance` (`domain/business-sorting.ts`). El nombre se compara sin distinguir mayúsculas ni tildes (`byName`).
    5. Pagina el resultado en memoria. El `total` es la cantidad de negocios que cumplen los filtros.
  - El orden y la distancia son parte del contrato (D-57): la web y el panel muestran lo que devuelve la API y no repiten la fórmula.
- **Motivo:** el orden depende del estado, que se calcula con la hora y la zona horaria y no se guarda (D-22 y D-59), y de la distancia, que depende de quien consulta. Ninguno de los dos se puede ordenar en la base sin duplicar RN-01 en SQL, así que se calcula en un solo lugar, el servicio. Ordenar antes de paginar hace que las páginas sean consecutivas del mismo orden, sin huecos ni repetidos. Una localidad tiene decenas de negocios, así que traerlos todos alcanza. Mandar el texto ya formateado evita que cada cliente decida el redondeo y el separador decimal.
- **Descartado:**
  - **Calcular la distancia en SQL** (PostGIS o la fórmula en una consulta). Obliga a duplicar el orden "abiertos primero" en la base o a ordenar en dos lugares, y hoy no hay extensión geográfica instalada.
  - **Que la web calcule la distancia** con la ubicación del navegador. Cada cliente repetiría la fórmula y el redondeo, y el orden de la API no coincidiría con lo que se muestra.
  - **Paginar en la base cuando no hay `openNow` ni ubicación.** Sería un orden distinto según los parámetros, y "abiertos primero" también aplica sin ubicación.
  - **Una jerarquía de clases para los órdenes** (`OpenFirstThenDistance`, `ByName`). Con dos órdenes que se componen, dos funciones comparadoras (`BusinessSortStrategy`) resuelven lo mismo con menos código. Si aparece un tercer orden elegible por la consulta, se revisa.
- **Nota:**
  - Igual que en D-59, el costo crece con la cantidad de negocios de la localidad. Si el catálogo crece mucho, se revisa esta decisión.
  - La distancia es en línea recta: no es el camino a pie ni en auto.
  - Surgió en US-05 y US-06.

## D-62 Geolocalización del visitante en el cliente sin coordenadas en la URL

- **Decisión:**
  - **Hidratación progresiva híbrida:** la primera carga del listado sigue ocurriendo en el servidor (`BusinessListPage`, D-45) sin coordenadas, devolviendo los negocios abiertos primero y luego por nombre. Una vez montado en el navegador, `pages/BusinessListClient.tsx` solicita la geolocalización con `useVisitorLocation` y re-consulta el listado en el cliente con `useLocatedBusinessList`.
  - **Sin coordenadas en la URL ni en cookies:** las coordenadas del visitante (`lat`, `lng`) nunca se agregan a `searchParams` ni se persisten en cookies. Se mantienen en una caché de sesión en memoria de módulo en `use-visitor-location.ts` para sobrevivir al remontaje de `<Suspense key=...>` al cambiar de rubro, búsqueda, filtro o página.
  - **Degradación elegante:** si el permiso ya está denegado (`navigator.permissions.query`), el usuario lo rechaza, el navegador no soporta geolocalización o la re-consulta a la API falla, el listado inicial sigue visible y utilizable. En `denied`, `error` y `unavailable` se muestra `LocationBanner` con opción de reintento cuando aplica.
  - **Presentación de distancia:** la web muestra `distanceFormatted` devuelto por el contrato (D-61), usando `formatDistance(distanceMeters)` como respaldo puro si llegara sin formatear.
- **Motivo:** compartir una URL con filtros (`/?rubro=panaderia&abierto=si`) no debe filtrar la ubicación exacta de quien la copió ni romper el modelo de `cacheComponents: true` (D-45). Mantener la consulta inicial en servidor conserva el primer render inmediato y evita parpadeos cuando el visitante no comparte su ubicación.
- **Descartado:**
  - **Guardar `?lat=&lng=` en la URL:** expone la ubicación privada del visitante al compartir enlaces y contamina el historial del navegador.
  - **Guardar coordenadas en una cookie para leerlas en el servidor:** agrega datos personales persistentes enviados en cada petición HTTP y acopla la renderización SSR a un estado que solo existe en el navegador.
  - **Bloquear el render inicial hasta resolver la geolocalización:** degrada el tiempo de carga y deja la pantalla vacía mientras el usuario decide si concede el permiso.
- **Nota:** surgió en US-05·06 (`[WEB] Orden y distancia`). `BusinessListClient` vive en `pages/` para respetar la regla de capas `pages → hooks → api` (D-31). Se renumeró desde D-61 al integrar D-61 del backend.

## D-63 Sesión con JWT en cookie `session`, `GET /api/auth/me` y `JWT_SECRET`

- **Decisión:** completa D-10 con los valores que dejó abiertos.
  - **Token:** JWT firmado con HS256 que lleva solo el id del usuario (`sub`) y su rol (`role`). Vive **8 horas** (`SESSION_TTL_SECONDS`, `modules/auth/domain/session.ts`) y no se renueva: pasado ese tiempo, el dueño vuelve a iniciar sesión. Al leerlo se fija el algoritmo, así que un token sin firma o firmado con otro algoritmo no pasa.
  - **Cookie:** se llama `session`, es `httpOnly`, con `Path=/` y la misma vida que el token. `Secure` solo en producción. `SameSite` sale de la variable `COOKIE_SAME_SITE` (`lax` por defecto). Con la web, el panel y la API en el mismo sitio alcanza `lax`; si en producción están en dominios distintos hace falta `none`, que obliga a `Secure`.
  - **`JWT_SECRET`:** variable de entorno de al menos 32 caracteres. Fuera de producción tiene un valor por defecto público (solo sirve para desarrollar); en producción es obligatoria y, si falta, la API no arranca, igual que `CORS_ORIGINS` (D-28). Nunca se sube al repositorio.
  - **Puerto `TokenService`** (`shared/ports/token.service.ts`) implementado por `JwtTokenService` (`infrastructure/auth/`): el dominio no importa `jsonwebtoken` (D-06).
  - **Login:** si el email no existe o la contraseña no coincide, responde el mismo `401 INVALID_CREDENTIALS` con el mismo mensaje. Cuando el email no existe, igual se compara contra un hash de relleno para que el tiempo de respuesta no delate qué emails tienen cuenta. La contraseña del login no se valida contra el largo mínimo: una cuenta vieja no tiene por qué cumplir las reglas de hoy.
  - **Logout:** borra la cookie y siempre responde `204`.
  - **`GET /api/auth/me`** (propuesta de `docs/api.md`, confirmada): devuelve `{ id, email, role }` de la sesión. El panel lo usa para saber si hay sesión y proteger sus rutas. Si el token es válido pero la cuenta ya no existe, responde `401`.
- **Motivo:** el panel necesita saber si hay sesión sin poder leer la cookie, porque es `httpOnly`. El token con solo `id` y `role` evita datos desactualizados dentro del token: lo demás se consulta cuando hace falta. Una vida de 8 horas cubre una jornada de trabajo sin pedir la contraseña a cada rato y, a la vez, limita lo que puede hacer un token robado.
- **Descartado:**
  - **Refresh token o renovación automática.** Suma una segunda cookie, una tabla o una lista y rutas nuevas para un panel que usa una persona por negocio. Si las 8 horas se quedan cortas, se revisa.
  - **Lista de tokens revocados para el logout.** Cerrar sesión borra la cookie del navegador, pero un token copiado antes sigue valiendo hasta que vence. Con una vida corta y sin una lista que mantener se acepta ese riesgo.
  - **Guardar el token en `localStorage`.** Cualquier script de la página podría leerlo; con `httpOnly`, no (D-10).
  - **Un error distinto para "email inexistente" y "contraseña incorrecta".** Permite averiguar qué emails tienen cuenta.
- **Nota:** surgió en US-13·14 (`[BE] Sesión y permisos`). Pendiente de confirmar con el equipo antes del despliegue: en qué dominios queda cada pieza (de eso depende `COOKIE_SAME_SITE`) y si el proxy del hosting manda `X-Forwarded-For` (ver D-64).

## D-64 Control de acceso del panel: límite de login, `requireAuth` y `requireBusinessOwner`

- **Decisión:**
  - **Límite de intentos:** `POST /api/auth/login` acepta **10 intentos fallidos por IP cada 15 minutos** (`express-rate-limit`). Solo cuentan los fallidos (`401` y `400`): un login correcto no gasta intentos. Al pasarse responde `429 TOO_MANY_REQUESTS` con el formato de errores común y el encabezado `Retry-After`, y mientras dura el bloqueo ni la contraseña correcta inicia sesión. El contador vive en la memoria del proceso: se reinicia al reiniciar la API.
  - **`requireAuth`** (`shared/middlewares/require-auth.ts`): lee la cookie, verifica el token y deja `{ id, role }` en `req.user`. Sin cookie, o con un token alterado o vencido, responde `401 UNAUTHORIZED` sin distinguir el motivo.
  - **`requireBusinessOwner`** (`shared/middlewares/require-business-owner.ts`) para las rutas `/businesses/:slug/...` del panel, después de `requireAuth`: el negocio tiene que ser del usuario de la sesión. Responde `403 FORBIDDEN` sobre el negocio de otro dueño y `404 BUSINESS_NOT_FOUND` si no existe. El middleware solo conoce el puerto `BusinessOwnership` (`shared/ports/business-ownership.ts`), que implementa `BusinessService.assertOwner` con `BusinessRepository.findOwnerIdBySlug`: así el middleware compartido no entra al módulo de negocios (regla 1).
  - **Solo el dueño del negocio:** el rol `admin` no se salta la comprobación. Si hace falta que un admin edite negocios ajenos, se decide aparte.
  - **Helmet** en `app.ts` para los encabezados de seguridad. La política de contenido (CSP) se desactiva cuando Swagger está activo (D-34), porque Swagger UI carga recursos propios; en producción, sin Swagger, queda activa.
- **Motivo:** el límite por IP frena la fuerza bruta sin bloquear la cuenta de un dueño por culpa de un tercero. Un middleware por responsabilidad (quién eres, de quién es el negocio) permite que cada endpoint del panel pida solo lo que necesita y que 401 y 403 se prueben en un solo lugar.
- **Descartado:**
  - **Bloquear por email.** Cualquiera podría dejar sin acceso a un dueño mandando intentos con su email.
  - **Un contador compartido en la base o en Redis.** Con una sola instancia de la API la memoria alcanza. Si se despliegan varias, hay que moverlo.
  - **Responder `404` para el negocio ajeno.** Esconde que existe, pero los slugs son públicos (`/negocios/[slug]`), así que no hay nada que ocultar y el `403` le dice al panel qué pasó.
  - **Que `requireBusinessOwner` use `BusinessRepository` directamente.** Salteaba la capa de servicio.
- **Nota:**
  - **Pendiente:** detrás de un proxy (el hosting) todas las requests pueden llegar con la IP del proxy, y entonces el límite sería compartido por todos los usuarios. Al desplegar hay que configurar `trust proxy` en Express si corresponde.
  - Surgió en US-13·14 (`[BE] Sesión y permisos`).

## D-65 Ficha del dueño: un negocio por dueño, localidad del servidor, canales y slug

- **Decisión:** completa lo que D-20 y D-22 dejaron abierto para US-15, US-16 y US-17.
  - **Un negocio por dueño.** `POST /api/businesses` responde `409 BUSINESS_ALREADY_EXISTS` si el dueño de la sesión ya tiene uno. Es una regla del servicio: el modelo sigue permitiendo varios (D-22), así que levantarla no necesita migración. `GET /api/me/businesses` devuelve la lista paginada de siempre (D-25) con 0 o 1 elemento, para que el contrato no cambie si algún día son varios.
  - **La localidad la asigna el servidor.** El cuerpo no trae localidad: el servicio usa la más antigua de la tabla `localities`, que en el MVP es la única (Mantilla, D-20). Si la tabla está vacía, responde `500` y el detalle queda en el log, porque falta cargar el seed y no es un error del cliente.
  - **Dirección y teléfono quedan afuera del MVP.** El ERS y las historias (RF-16 a RF-18) no los piden: el contacto es WhatsApp e Instagram (RN-06) y el lugar lo da el pin del mapa (US-18). No hay migración. Si se quieren, se suman con una decisión nueva.
  - **Formato de los canales**, validado con Zod en el borde:
    - **WhatsApp:** formato internacional (E.164): `+` y de 8 a 15 dígitos, el primero distinto de 0. Antes de validar se sacan los espacios, guiones y paréntesis, así `+54 9 379 412-3456` se guarda como `+5493794123456`.
    - **Instagram:** usuario sin `@`, de 1 a 30 caracteres entre letras, números, punto y guion bajo. Si llega con `@` al principio, se saca.
    - **Interruptor obligatorio:** cada canal que se manda lleva `value` e `isPublic` juntos. Un `isPublic` con valor por defecto permitiría que editar el número de un canal oculto lo dejara público sin que el dueño lo note (RN-06).
    - **Alta y borrado:** al editar, un canal sin la clave queda como está y con `null` se borra. Un canal en `null` al crear no se guarda.
  - **Los canales ocultos no salen de la API pública.** `GET /api/businesses/:slug` devuelve `channels` como una lista de `{ type, value }` con solo los visibles, sin el interruptor. Lo filtra `BusinessService.getBySlug`, el único lugar que arma esa respuesta; el repositorio devuelve todos. El dueño los ve todos, con su `isPublic`, en `GET /api/me/businesses` y en las respuestas de `POST` y `PATCH`.
  - **El slug sale del nombre y no cambia.** Se genera con `toUniqueSlug` al crear: `panaderia-la-espiga`, y `panaderia-la-espiga-2` si ya existe (RN-05). Al editar el nombre no se toca: la dirección de la ficha pública no se rompe. Si `PATCH` trae un `slug`, se ignora.
  - **Rubro por slug.** El cuerpo trae `categorySlug` (el de `GET /api/categories`). Un rubro que no existe responde `400 VALIDATION_ERROR` con `body.categorySlug` en `details`, como cualquier dato mal enviado.
  - **Edición parcial.** `PATCH` manda solo lo que cambia y tiene que traer al menos un dato (si no, `400`). `paymentMethods` reemplaza la lista entera; una lista vacía quita todos los medios de pago. `description` en `null` o vacía deja el negocio sin descripción.
  - **Tope del nombre:** 100 caracteres (`MAX_NAME_LENGTH`), el mismo que el texto de búsqueda (D-57). La descripción sigue en 80 (RF-16).
  - **Respuesta del panel:** `POST` (`201`) y `PATCH` (`200`) devuelven la ficha completa tal como la ve el dueño (`OwnerBusiness`), así el panel no necesita pedirla de nuevo. No lleva el estado actual: el estado con su motivo es de US-25.
  - **Puerto aparte.** Las escrituras van por `OwnerBusinessRepository` (`shared/ports/`) y `OwnerBusinessService`, separados de `BusinessRepository` y `BusinessService`, que quedan para la lectura pública.
- **Motivo:** el MVP muestra un negocio por dueño y una localidad (D-20), así que pedirle al panel que elija localidad o negocio sumaría pantallas y un endpoint de localidades que nadie usa. Dejar la regla en el servicio y no en la base permite levantarla sin migrar. Aceptar el formato que escribe el dueño y normalizarlo en el borde evita que el panel tenga que limpiar los textos y deja un valor guardado uniforme, que es el que después usan los enlaces de WhatsApp e Instagram. Filtrar los canales ocultos en el único lugar que arma la ficha pública hace que no haya otra ruta por la que se escapen (RN-06).
- **Descartado:**
  - **Que el cliente mande `localityId`.** Obliga a exponer la lista de localidades y deja que se cree un negocio en una localidad que no existe en la interfaz.
  - **Una variable de entorno con la localidad por defecto.** Suma una variable y su validación para algo que la base ya sabe.
  - **Varios negocios por dueño desde ya.** El modelo lo permite, pero faltaría decidir en el panel cuál se edita; sin esa decisión, solo suma casos sin pantalla.
  - **Agregar `address` o un canal `phone`.** Necesitan migración, seed y cambios de ERS para un dato que ninguna historia pide.
  - **`isPublic` con valor por defecto `true`.** Ver "Interruptor obligatorio".
  - **Rechazar con `400` los formatos con espacios o con `@`.** Obliga al panel a limpiar lo que escribe el dueño antes de mandarlo.
  - **Devolver los canales ocultos en la API pública con un `isPublic` para que la web los ignore.** Un canal oculto no tiene que salir del servidor (RN-06).
- **Nota:**
  - **Condición de carrera conocida:** dos altas simultáneas con el mismo nombre pueden calcular el mismo slug; la restricción única de la base rechaza la segunda y sale como `500`. Con una sola localidad y altas manuales no se espera, y no se agrega un reintento hasta que aparezca. Lo mismo vale para "un negocio por dueño": la comprobación no es atómica porque la base no tiene una restricción única sobre `owner_id` (D-22).
  - `POST /api/businesses` pide sesión pero no revisa el rol: cualquier usuario con sesión puede crear su ficha. El MVP no tiene panel de administración (D-22), así que en la práctica solo la crean dueños.
  - Surgió en US-15·16·17 (`[BE] Ficha del dueño`).

## D-66 Horario semanal, "hoy no abro", pausa y estado con motivo del dueño

- **Decisión:** completa lo que D-22 y `docs/api.md` dejaron como propuesta para US-21, US-23, US-24 y US-25. Todas las rutas piden `requireAuth` y `requireBusinessOwner` (D-64): `401` sin sesión, `403` si el negocio es de otro dueño, `404` si no existe.
  - **Rutas** (las de `docs/api.md`, que dejan de ser propuesta, más una de lectura):

    | Ruta | Qué hace | Respuesta |
    | --- | --- | --- |
    | `PUT /api/businesses/:slug/opening-hours` | Reemplaza el horario semanal completo | `200` con el horario (`WeeklySchedule`) |
    | `GET /api/businesses/:slug/status` | Cómo figura el negocio ahora, con su motivo | `200` con `OwnerBusinessStatus` |
    | `PUT /api/businesses/:slug/closed-today` | Marca "hoy no abro" | `200` con `OwnerBusinessStatus` |
    | `DELETE /api/businesses/:slug/closed-today` | Quita "hoy no abro" | `204` |
    | `PUT /api/businesses/:slug/pause` | Pausa el negocio | `200` con `OwnerBusinessStatus` |
    | `DELETE /api/businesses/:slug/pause` | Reactiva el negocio | `204` |

  - **Horario: siempre los 7 días.** El cuerpo es `{ days: [{ dayOfWeek, shifts }] }` con los 7 días, cada uno una sola vez y en cualquier orden. Es la misma forma que `schedule` en la ficha pública (sin `timezone` ni `today`, que pone el servidor), así el panel manda lo mismo que recibió. Un día con `shifts` vacío es un día cerrado (RN-03). Para cargar el editor, el panel lee `schedule` de `GET /api/businesses/:slug`: no hay un `GET` aparte del horario.
  - **Reglas de los turnos**, validadas con Zod en el borde:
    - Hasta **2 turnos por día** (`MAX_SHIFTS_PER_DAY`, RF-22).
    - Los turnos de **un mismo día no se superponen.** El fin es exclusivo: `08:00–12:00` y `12:00–16:00` valen. Si un turno cruza la medianoche (fin menor o igual al inicio, RN-02), su fin se cuenta al día siguiente al comparar: `19:00–03:00` choca con `22:00–23:00` del mismo día, pero no con `08:00–12:00`.
    - Un fin **igual** al inicio es un turno de 24 horas (RN-02) y no deja lugar a otro turno ese día.
    - **No se compara un día con el siguiente.** Un nocturno del lunes que llega hasta las 03:00 no choca con un turno del martes que empieza a las 01:00: la regla de US-21 habla de turnos del mismo día, y `isOpenNow` ya resuelve ese caso sin error.
    - Las horas son locales de la localidad, en `HH:mm`. Los turnos se guardan y se devuelven ordenados por hora de inicio.
  - **"Hoy no abro":** el servidor guarda la fecha de hoy en la **zona horaria de la localidad** (D-12), nunca la del navegador. Vale solo para esa fecha: al cambiar el día la marca deja de coincidir y el negocio vuelve solo a su horario, sin tarea programada (D-22). `PUT` y `DELETE` son idempotentes: repetirlos deja el mismo resultado, y `DELETE` responde `204` aunque no hubiera marca.
  - **Pausa:** `PUT` pausa y `DELETE` reactiva, siempre explícito (US-24). No vence sola y conserva el horario. La pausa gana sobre "hoy no abro" (RN-01): un negocio pausado con la marca puesta figura `paused`, y reactivarlo lo deja `closed_today` hasta que cambie el día.
  - **Estado con motivo (`OwnerBusinessStatus`):** es el estado público (`state`, `closesAt`, `nextOpeningAt`, calculado con `isOpenNow`) más tres campos:
    - `reason`: por qué figura así. Valores de `STATUS_REASONS`: `within_hours` (abierto, dentro de un turno), `outside_hours` (cerrado, fuera de sus turnos), `no_hours` (cerrado, sin horario cargado), `closed_today` y `paused`. Es un código estable: **los textos para el dueño los escribe el panel.**
    - `isPaused` y `closedToday`: los dos interruptores, informados aunque el otro tape el estado. Así el panel sabe si mostrar "Reactivar" o "Deshacer" sin deducirlo de `state`.
  - **`GET /api/me/businesses` no cambia.** `OwnerBusiness` (D-65) sigue sin estado: el panel lo pide con `GET /api/businesses/:slug/status`. Las acciones `PUT` devuelven ese mismo estado para no hacer otra petición.
  - **Guardar el horario no toca la pausa ni "hoy no abro".**
- **Motivo:** el horario se reemplaza entero porque el editor del panel trabaja con la semana completa y el "copiar a todos" (US-22) también: un solo `PUT` evita estados a medias y no obliga a decidir qué hacer con los días que faltan. Devolver el estado de una acción lo hace testeable de una sola vez y le ahorra una petición al panel. `reason` e `isPaused`/`closedToday` salen del servidor para que el panel no repita las reglas de RN-01 (D-57). Dejar la fecha de "hoy no abro" en manos del servidor evita que un navegador con la hora mal marque otro día.
- **Descartado:**
  - **Aceptar solo los días que cambian.** Obliga a definir qué pasa con los demás y complica el "copiar a todos".
  - **Un `GET /opening-hours` aparte.** La ficha pública ya devuelve el horario en la misma forma, y no hay nada del horario que el dueño vea y el visitante no.
  - **Sumar `status` a `GET /api/me/businesses`.** Cambia un contrato que el panel ya usa y calcula el estado de la ficha en cada carga, aunque la pantalla solo lo necesite en el inicio.
  - **Un solo `PATCH` con `isPaused` y `closedToday`.** "Hoy no abro" necesita que el servidor calcule la fecha, y una acción por botón es más clara que un formulario (`docs/api.md`).
  - **Que `DELETE` devuelva el estado.** `docs/api.md` define `DELETE` como `204` sin cuerpo; el panel lo pide con el `GET`.
  - **Mandar el motivo como texto en español.** Ata la API a un idioma de interfaz y obliga al panel a comparar textos (`convenciones-de-codigo`).
  - **Rechazar el choque entre un nocturno y el turno del día siguiente.** Va más allá de US-21 y haría que el panel reciba `400` en casos que su validación no marca.
- **Nota:**
  - Surgió en US-21·23·24·25 (`[BE] Horarios y estado`). El contrato se publica primero (D-60); la implementación llega en otro PR.
  - `GET /api/businesses/:slug/status` es una propuesta de esta decisión: `docs/api.md` no la tenía. Si el equipo prefiere otra ruta, se cambia antes de que el panel se conecte.

## D-67 Enlaces de contacto de la ficha pública: `url` en cada canal y `directionsUrl`

- **Decisión:** completa lo que D-65 dejó para US-10. `GET /api/businesses/:slug` devuelve los enlaces ya armados, para que la web no repita las reglas de cada canal (D-57).
  - **Cada canal visible suma `url`.** `channels` pasa de `{ type, value }` a `{ type, value, url }`. `value` queda para mostrar el dato (el número o el usuario) y `url` es el enlace del botón, que la web usa tal cual:
    - **WhatsApp:** `https://wa.me/<número sin +>?text=<mensaje>`. Se sacan todos los caracteres que no son dígitos, así que sirve también un número guardado sin `+`. El mensaje inicial es "Hola, vi tu negocio en AcáNomás y quiero hacerte una consulta." (el ERS pide un mensaje inicial): el visitante lo puede editar antes de mandarlo.
    - **Instagram:** `https://www.instagram.com/<usuario>`. El usuario se guarda sin `@` (D-65); si llegara con uno, se saca. Se codifica para que ningún valor guardado cambie la ruta del enlace.
  - **"Cómo llegar" es `directionsUrl`, un campo de la ficha y no un canal.** No lo carga el dueño ni tiene interruptor: sale de la ubicación del negocio (`latitude` y `longitude`, que el repositorio de la ficha ahora también lee). Es `https://www.google.com/maps/dir/?api=1&destination=<lat>,<lng>`, el enlace universal de Google Maps: abre la app en el celular y el sitio en la computadora.
  - **Sin ubicación, `directionsUrl` es `null`.** Hoy es el caso de todo negocio creado desde el panel, porque la ubicación llega con US-18; solo los del seed la tienen. La web no muestra el botón cuando viene `null`. El campo siempre está presente: no se omite.
  - **Los canales ocultos siguen sin salir** (RN-06, D-65): ni el valor ni el enlace. "Cómo llegar" no depende de los canales: sale aunque el dueño los haya ocultado todos.
  - **Dónde se arma.** Una función pura, `buildContactLinks`, en `modules/businesses/domain/contact-links.ts`. Recibe los canales guardados y las coordenadas, deja solo los visibles y arma los enlaces. `BusinessService.getBySlug` la llama: sigue siendo el único lugar que arma la ficha pública, y el filtro de visibilidad pasó de ahí a la función.
  - **`GET /api/me/businesses`, `POST` y `PATCH` no cambian.** El dueño ve sus canales con `value` e `isPublic`, sin enlaces: no los necesita para editar.
- **Motivo:** los enlaces tienen reglas que no son de la pantalla (quitar el `+`, codificar el usuario, qué hacer sin coordenadas) y las necesitan la web y, después, la vista previa del panel (US-20). Armarlas una vez en el backend, con pruebas, evita que cada pantalla las copie (D-57). Poner `url` dentro de cada canal deja un solo lugar donde se decide qué es visible y suma un campo sin romper a quien ya lea `type` y `value`. "Cómo llegar" va aparte porque no es un canal: no tiene valor para mostrar ni interruptor.
- **Descartado:**
  - **Un objeto aparte (`links: { whatsapp, instagram, directions }`).** Repite lo que ya dice `channels` y obliga a mantener dos listas de lo visible.
  - **Que la web arme los enlaces con `value`.** Es lo que D-57 evita: cada pantalla repetiría las reglas, y un cambio obligaría a tocar la web y el panel.
  - **Poner "Cómo llegar" como un tercer tipo de canal.** No es un dato del dueño, y obligaría a inventar un `value` y un `isPublic` que no significan nada.
  - **Omitir `directionsUrl` si no hay ubicación.** El contrato generado lo marcaría como opcional y la web tendría que distinguir "no vino" de "no hay".
  - **Un enlace `geo:` o el de OpenStreetMap.** `geo:` no abre nada en la computadora, y OpenStreetMap abre su sitio en lugar de la app de mapas que el visitante ya tiene en el celular.
  - **WhatsApp sin mensaje inicial.** El ERS lo pide, y es lo único que cuesta cambiar si el equipo prefiere otro texto.
- **Nota:**
  - **A confirmar con el equipo:** el texto del mensaje de WhatsApp (`WHATSAPP_GREETING`) y que el mapa sea Google Maps. Los dos viven en `contact-links.ts`, así que cambiarlos no cambia el contrato.
  - El seed guardaba los WhatsApp sin el `+` que pide D-65 (`5493794000001`). Se corrigió a `+5493794000001`; la función igual funciona con ambos formatos.
  - Surgió en US-10 (`[BE] Contacto del negocio`). Como la ficha pública ya existía, el contrato y su lógica van en el mismo PR: separar el esquema de su lógica dejaría a la API respondiendo distinto de lo que dice Swagger.

## D-68 Subida de la foto del negocio: `StorageService`, validación por contenido y Supabase Storage

- **Decisión:** completa D-14 con lo que faltaba para US-19.
  - **Endpoint:** `PUT /api/businesses/:slug/photo`, `multipart/form-data` con un solo campo, `photo`. Pide sesión del dueño de ese negocio (D-63, D-64). Sube o reemplaza: un negocio tiene una sola foto. Responde `200 { photoUrl }`.
  - **Formatos y tamaño:** JPG, PNG y WebP de hasta 5 MB (`PHOTO_MIME_TYPES` y `MAX_PHOTO_SIZE_BYTES` en `constants.ts`, que llegan a la web y al panel con `contract:export`, D-57). Un archivo de exactamente 5 MB entra.
  - **Errores propios:**

    | HTTP | `code` | Cuándo |
    |---|---|---|
    | 400 | `PHOTO_REQUIRED` | No vino el archivo en el campo `photo`, o el cuerpo no es multipart |
    | 400 | `INVALID_MULTIPART` | El multipart está mal armado (sin *boundary*, cortado) |
    | 413 | `FILE_TOO_LARGE` | Pesa más de 5 MB |
    | 415 | `UNSUPPORTED_MEDIA_TYPE` | No es JPG, PNG ni WebP |

    Los nombres de 413 y 415 son los que el panel ya espera.
  - **El tipo se decide por el contenido, no por lo que dice el cliente.** El nombre del archivo y el `Content-Type` los manda quien sube y se falsean con facilidad. El servidor mira los primeros bytes (la firma de JPEG, PNG o WebP) en `domain/photo-type.ts`. Un `.exe` renombrado a `.jpg` da `415`. SVG no se admite: es texto con posibles scripts.
  - **Puerto `StorageService`** (`shared/ports/storage.service.ts`) con tres operaciones: `upload`, `delete` y `getUrl`. La base guarda solo la clave (`photoKey`, D-14); `getUrl` arma la URL a partir de ella sin consultar el almacenamiento. Dos adaptadores en `infrastructure/storage/`:
    - **`LocalStorageService`** (desarrollo y pruebas): escribe en la carpeta `STORAGE_LOCAL_DIR` (por defecto `backend/uploads/`, ignorada por Git). La API la sirve en `/uploads` con `express.static`, sin listar la carpeta y con `Cross-Origin-Resource-Policy: cross-origin`: sin eso `helmet` haría que el navegador bloquee la imagen cuando la pide la web (3001) o el panel (3002).
    - **`SupabaseStorageService`** (staging y producción): usa la API REST de Supabase Storage con `fetch`, con la clave de servicio, sobre un bucket público. La URL es la pública del bucket.
  - **Clave del archivo:** `businesses/<slug>/<uuid>.<ext>`, con un UUID nuevo en cada subida. Así la URL cambia al reemplazar la foto y el navegador no muestra la vieja guardada en su caché.
  - **Orden al reemplazar:** primero se sube la foto nueva, después se guarda su clave en la base y por último se borra la anterior. Si falla la base, se borra el archivo nuevo para no dejarlo huérfano. Si falla el borrado de la anterior, se registra en el log y la subida igual sale bien: el dueño no puede hacer nada con ese error.
  - **`photoUrl` deja de ser siempre `null`.** `BusinessService` (listado y ficha) y `OwnerBusinessService` (`GET /api/me/businesses`, `POST` y `PATCH`) convierten `photoKey` en URL con el puerto. Un negocio sin foto sigue con `photoUrl: null`.
  - **Variables de entorno** (`config/env.ts`, `.env.example`):
    - `STORAGE_DRIVER`: `local` o `supabase`. Fuera de producción es `local` por defecto. **En producción es obligatoria**: el disco de un contenedor se pierde en cada despliegue y no debe usarse sin elegirlo a propósito.
    - Con `local`: `STORAGE_LOCAL_DIR` y `STORAGE_PUBLIC_URL` (por defecto `http://localhost:<PORT>/uploads`; en producción con `local` es obligatoria).
    - Con `supabase`: `SUPABASE_URL`, `SUPABASE_STORAGE_BUCKET` y `SUPABASE_SERVICE_ROLE_KEY` (secreta, nunca en el repositorio). Si falta alguna, la API no arranca.
  - **Lectura del multipart:** `multer` con almacenamiento en memoria, en `shared/middlewares/upload-file.ts`. Va después de `requireAuth`, `requireBusinessOwner` y `validate`, así que sin sesión o con un negocio ajeno el cuerpo ni se lee. Corta apenas el archivo pasa de 5 MB.
- **Motivo:** el contrato de D-14 ya decía qué se guarda; faltaba decidir cómo se valida, dónde vive cada archivo y qué pasa al reemplazarlo. Validar por contenido evita que entre cualquier cosa con solo cambiar la extensión. Guardar la clave y no la URL permite cambiar de almacenamiento (o de dominio) sin tocar la base. Una clave nueva por subida resuelve la caché sin parámetros en la URL. Usar `fetch` contra Supabase evita sumar una dependencia para tres operaciones.
- **Descartado:**
  - **Confiar en el `Content-Type` o en la extensión.** Los manda el cliente: no prueban nada.
  - **Guardar la URL completa en la base.** Ataría los datos al servidor o al proveedor de hoy; D-14 ya lo descartó.
  - **`@supabase/supabase-js`.** Es mucho código para subir, borrar y armar una URL.
  - **Reemplazar el archivo con la misma clave.** La URL no cambiaría y el navegador o una CDN seguirían mostrando la foto anterior.
  - **Procesar la imagen (achicarla, pasarla a WebP).** Es útil, pero queda fuera de la historia; se puede sumar después sin cambiar el contrato.
  - **Un bucket privado con URLs firmadas.** Las fotos son públicas por diseño (la ficha las muestra a cualquiera) y las URLs firmadas vencen.
- **Nota:**
  - Surgió en US-19 (`[BE] Subida de foto`). No hay `DELETE` de la foto: la tarjeta no lo pide. Si el panel lo necesita, se agrega con el mismo puerto.
  - **A confirmar con el equipo antes del despliegue:** el nombre del bucket de staging y que sea público. Hay que crearlo en Supabase a mano.
  - Con la API en Docker (`--profile api`), las fotos quedan dentro del contenedor y se pierden al recrearlo. Para conservarlas, correr la API con `npm run dev`.
  - **Claves `sb_secret_...` (09/12/2026):** Supabase ahora entrega claves secretas nuevas que no son un JWT. Storage responde `400` si una de ellas viaja en `Authorization: Bearer`. `SupabaseStorageService` manda siempre `apikey` y agrega `Authorization: Bearer` solo si la clave no empieza con `sb_`, así que la `service_role` clásica sigue funcionando. La variable sigue llamándose `SUPABASE_SERVICE_ROLE_KEY` y admite los dos formatos.

## D-69 Ubicación del negocio: `lat` y `lng` en el listado, en la ficha del dueño y al editar

- **Decisión:** completa lo que D-13 (el dueño marca el pin) y D-67 (la ubicación llega con US-18) dejaron pendiente. El pin de US-07 y el selector de US-18 usan las mismas coordenadas.
  - **Forma: `lat` y `lng` planas, `number | null`, siempre presentes.** Rangos: `lat` de -90 a 90 y `lng` de -180 a 180, en número JSON (no se acepta un texto como `"-28.75"`). `0` es un valor válido, no "sin ubicación". Las dos con valor o las dos en `null`: es la misma regla que la base (`businesses_coordinates_check`, D-22). En la base y en el código interno se llaman `latitude` y `longitude`.
  - **Dónde salen:**
    - `GET /api/businesses`: cada negocio suma `lat` y `lng`, para el pin del mapa (US-07). Salen con o sin la ubicación del visitante. Un negocio sin ubicación trae las dos en `null` y la web no le dibuja el pin.
    - `GET /api/me/businesses`, `POST` y `PATCH` (`OwnerBusiness`): suman `lat` y `lng`, para que el selector del panel arranque en el pin actual (US-18).
    - **La ficha pública no cambia.** Ya trae `directionsUrl` (D-67), y el mapa se arma con el listado. Sumarlas después no rompe a nadie.
  - **Edición: `PATCH /api/businesses/:slug` acepta `lat` y `lng`.**
    - Van **juntas**: mandar una sola da `400 VALIDATION_ERROR`, con la que falta en `details`. Sin esa validación la base rechazaría el cambio con un `500`.
    - **Sin las claves, la ubicación no se toca.** Con las dos en `null`, se borra, igual que un canal en D-65. Una con valor y otra en `null` da `400`.
    - Cuenta como "un dato para editar": se puede mandar solo la ubicación.
    - Guardar una ubicación nueva reemplaza la anterior.
  - **`POST /api/businesses` no recibe la ubicación.** El dueño crea la ficha y después marca el pin, como pide la tarjeta ("al editar la ficha"). Si el panel quiere pedirla en el alta, se suma sin romper el contrato.
  - **Capas.** `OwnerBusinessEntry` suma `latitude` y `longitude`, y `BusinessChanges` suma `location` (`{ latitude, longitude }` para guardar, `null` para borrar, `undefined` para no tocar). Así el puerto no puede expresar una sola coordenada. El servicio traduce `lat` y `lng` a `location`. No hay migración: las columnas y el check ya existen.
- **Motivo:** la web y el panel necesitan las coordenadas ya validadas y con una sola forma (D-57). Los nombres `lat` y `lng` son los de la tarjeta y los que ya usa la consulta del listado; no confunden porque la descripción aclara que en la consulta son del visitante y en la respuesta, del negocio. Que vayan juntas evita un estado que la base no admite. Borrar con `null` sigue lo que ya hace el panel con los canales y la descripción (D-65).
- **Descartado:**
  - **Un objeto `location: { lat, lng } | null`.** Expresa "las dos o ninguna" en el tipo, pero la tarjeta ya promete `lat` y `lng` en cada ítem del listado, y la validación de pares es una sola función.
  - **Omitir `lat` y `lng` si no hay ubicación.** El contrato generado los marcaría como opcionales y la web tendría que distinguir "no vino" de "no hay" (mismo motivo que `directionsUrl` en D-67).
  - **Devolverlas también en la ficha pública.** No las necesita nadie todavía: la web usa `directionsUrl` y el listado para el mapa.
  - **Aceptar números como texto (`z.coerce`).** Convertiría un texto vacío en `0`, un punto válido del mapa. El cuerpo es JSON: los números van como números.
  - **Redondear las coordenadas al guardar.** El selector marca un punto en el mapa y el redondeo cambiaría dónde queda el pin sin que el dueño lo note.
  - **Convertir direcciones en coordenadas (geocodificación).** D-13 ya lo descartó: el dueño marca el pin con un clic.
- **Nota:**
  - Surgió en US-07·18 (`[BE] Coordenadas para mapas`). Las consumen `US-07 [WEB] Mapa público` y `US-18 [PANEL] Selector de ubicación`.
  - La ubicación de un negocio es pública (el pin está en el mapa y `directionsUrl` la contiene): el dueño elige el punto sabiendo eso. Es el dato de su local, no el de una persona.

## D-70 Múltiples localidades: `GET /api/localities`, filtro `locality` en `GET /api/businesses` y seed ampliado

- **Decisión:**
  - **Modelo `Locality` ampliado:** la tabla `localities` suma las columnas obligatorias `slug` (único), `province`, `latitude` y `longitude`. La migración completa las filas existentes antes de aplicar `NOT NULL` y agrega las restricciones `CHECK` geográficas `localities_latitude_check` (`-90` a `90`) y `localities_longitude_check` (`-180` a `180`).
  - **`GET /api/localities`:** endpoint público paginado con el envoltorio estándar `{ data, page, limit, total }` (D-25), ordenado por `province` y `name`. Cada localidad devuelve `{ slug, name, province, lat, lng, businessCount }`, donde `businessCount` cuenta únicamente los negocios activos (`isPaused: false`).
  - **`GET /api/businesses`:** suma el parámetro de consulta opcional `locality` (slug de localidad). Es retrocompatible: cuando se omite no filtra por localidad, y cuando el slug no existe devuelve lista vacía (`data: []`, `total: 0`). Cada ítem del listado incorpora el objeto aditivo `locality: { slug, name, province }`.
  - **Seed ampliado:** carga 4 localidades de Corrientes —Mantilla (primera, para conservarla como la más antigua que asigna `POST /api/businesses` según D-65), Corrientes Capital, Goya y Bella Vista— con 20 negocios en total (10 en Mantilla, 4 en Corrientes Capital, 3 en Goya y 3 en Bella Vista) y 20 cuentas de dueño (`owner1` a `owner20`).
- **Motivo:** habilita el filtrado por localidad y el centrado del mapa en múltiples ciudades sin romper clientes existentes ni el alta de negocios del panel (D-65). Excluir los negocios pausados de `businessCount` refleja la cantidad real de comercios activos por localidad. Devolver lista vacía ante un slug inexistente mantiene coherencia con el filtro `category` (US-03).
- **Descartado:**
  - **Hacer obligatorio el parámetro `locality` en `GET /api/businesses`.** Rompería la compatibilidad con los clientes y pruebas actuales.
  - **Responder `404` cuando `locality` no existe.** Contradice el comportamiento de `category` y obliga a manejar un error extra para un filtro sin resultados.
  - **Contar negocios pausados en `businessCount`.** Inflaría el conteo frente a los comercios activos de la localidad.
  - **Devolver `GET /api/localities` sin paginación.** Va contra la regla de listas siempre paginadas de D-25.
- **Nota:**
  - Surgió en `🟪 [BE] Múltiples localidades y seed ampliado` (`feat/be-multiple-localities-and-seed`).
  - `POST /api/businesses` mantiene la asignación automática a la localidad más antigua (Mantilla, D-65) mientras el panel no incorpore selector de localidad.

## D-71 Hosting del primer despliegue: Vercel (web y panel), Render (API) y cookie entre dominios

- **Decisión:**
  - **Web (Next.js) y panel (Vite):** se despliegan en Vercel, en su plan gratuito (Hobby). El panel ya trae `panel/vercel.json` con el rewrite a `index.html` para las rutas de la SPA.
  - **API (Express):** se despliega en Render, como servicio web en su plan gratuito.
  - **Base de datos y fotos:** Supabase (D-68). **Correos:** Resend. Los dos con su plan gratuito.
  - **Dominios:** cada pieza usa el dominio que da el hosting (`*.vercel.app` y `*.onrender.com`). No se compra un dominio propio.
  - **Cookie de sesión:** como la API y el panel quedan en sitios distintos, la API arranca con `COOKIE_SAME_SITE=none` (la cookie sale con `Secure`) y `CORS_ORIGINS` lista los dos dominios de Vercel (D-28). Además lleva `TRUST_PROXY=1`, porque Render pone un proxy delante de la API (D-64).
  - **Duración:** el despliegue es solo para la entrega y la demo: queda en línea una o dos semanas.
- **Motivo:** el equipo pidió que todo fuera gratuito y por poco tiempo. Vercel corre Next.js sin configuración extra y el panel ya estaba preparado para él. Render permite correr una API Node con base externa sin pagar. Con dominios del hosting no hay compra ni configuración de DNS, y `COOKIE_SAME_SITE=none` hace que la cookie viaje entre sitios.
- **Descartado:**
  - **Todo en Render o la API en Railway.** Eran alternativas válidas, pero Vercel ya cubre la web y el panel sin trabajo extra.
  - **Dominio propio con subdominios (`api.`, `panel.`), la idea de D-28.** Deja la cookie en el mismo sitio y es más robusta, pero cuesta dinero y no se justifica para una demo de una o dos semanas.
- **Nota:**
  - **Riesgo de la cookie:** con `SameSite=none` la cookie es de terceros. Safari y los navegadores con bloqueo de cookies de terceros pueden no guardarla, y entonces el login del panel no se mantiene. Se prueba en el navegador de la demo antes de presentar. Si falla, la salida es un dominio propio con subdominios.
  - **Arranque en frío de la API:** el plan gratuito de Render apaga el servicio tras un rato sin tráfico, y la primera request tarda en responder. Conviene abrirla unos minutos antes de la demo.
  - **Pausa de Supabase:** el plan gratuito pausa los proyectos que pasan una semana sin actividad. Se revisa antes de la demo.
  - **Límites de los planes gratuitos:** se confirman al crear cada cuenta, porque pueden cambiar. Si alguno deja de ser gratuito, se reabre esta decisión.
  - La imagen de producción de la API (el `Dockerfile` actual es solo de desarrollo, D-26) se definió en D-75.

## D-72 Seguridad a nivel de fila (RLS) en todas las tablas, con una migración de Prisma

- **Decisión:**
  - **RLS activo en las 9 tablas del esquema `public`:** `localities`, `categories`, `users`, `businesses`, `opening_hours`, `contact_channels`, `favorites`, `business_reviews` y `_prisma_migrations`. No se crea ninguna política: sin políticas, los roles `anon` y `authenticated` de Supabase no ven ni cambian ninguna fila.
  - **Segunda capa:** la misma migración quita todos los permisos de tabla y de secuencia a `anon` y `authenticated`, y los permisos por defecto de las tablas que se creen después. No toca `service_role`, que usa la API para Supabase Storage.
  - **Va en una migración de Prisma** (`20261209120000_enable_row_level_security`), no a mano en el SQL Editor de Supabase. Así queda versionada y se repite igual en producción y en cualquier otro proyecto de Supabase.
  - **Funciona también en Docker y en la CI**, donde no existen `anon` ni `authenticated`: activar RLS no necesita esos roles, y la revocación de permisos corre solo si existen.
  - **Una prueba unitaria estática** (`backend/tests/unit/prisma/migrations-rls.test.ts`) lee los `migration.sql` y falla si una migración crea una tabla sin su línea `ENABLE ROW LEVEL SECURITY`. Cada tabla nueva suma su propia línea.
- **Motivo:** Supabase publica el esquema `public` por una API REST (Data API) que cualquiera puede llamar con la clave `anon`, que es pública por diseño. AcáNomás no usa esa API: la API propia entra con Prisma como `postgres`, el dueño de las tablas, que se salta RLS. Entonces RLS no cambia nada para la aplicación y cierra por completo la puerta que no se usa. El repositorio es público y la base guarda datos de los dueños, así que no se deja a la configuración por defecto.
- **Descartado:**
  - **Ejecutar el SQL a mano en Supabase.** No queda en el repositorio y hay que acordarse en cada proyecto nuevo.
  - **Solo activar RLS, sin quitar permisos.** Es una sola capa: una política agregada por error abriría la tabla.
  - **`FORCE ROW LEVEL SECURITY`.** Haría que RLS también valga para el dueño de la tabla y rompería a Prisma.
  - **Una prueba de integración contra Postgres.** Las pruebas de `backend/` no usan base (usan repositorios en memoria): obligaría a todos a tener Docker levantado para correr `npm test`.
  - **Desactivar la Data API del proyecto.** No alcanza como única defensa: depende de un interruptor del panel y no del repositorio.
- **Nota:**
  - La opción **Enable RLS on new tables automatically** de Supabase activa RLS en las tablas nuevas, pero solo en ese proyecto. La migración y la prueba cubren el resto.
  - Cualquier tabla nueva (en una migración posterior) sigue necesitando su línea `ENABLE ROW LEVEL SECURITY`. La prueba lo exige.
  - La API sigue entrando con el usuario `postgres`. Si algún día se usa otro rol con la API, hay que revisar este cambio (un rol sin `BYPASSRLS` que no sea dueño de las tablas dejaría de ver filas).
  - Esta decisión cumple la tarea asociada de D-04 («Activar RLS en todas las tablas antes del primer despliegue»).

## D-73 Correos del despliegue con el remitente de prueba de Resend

- **Decisión:**
  - **Remitente:** el despliegue envía con `EMAIL_FROM="AcáNomás <onboarding@resend.dev>"`, el remitente de prueba de Resend. No se verifica un dominio.
  - **Alcance:** con ese remitente, Resend solo entrega al email de la cuenta de Resend. La demo se arma para eso: `ADMIN_NOTIFICATION_EMAIL` y el email del dueño de la demo son el de esa cuenta. La cuenta administradora usa otro email, porque no recibe correos.
  - **Clave:** se crea con permiso **Sending access**, que solo permite enviar.
  - **Sin cambios de código:** `ResendEmailService` ya manda `Authorization: Bearer` con la clave `re_...`. Con un dominio propio verificado solo cambiaría `EMAIL_FROM`.
- **Motivo:** D-71 descartó comprar un dominio y los dominios de Vercel y Render no se pueden verificar en Resend. El remitente de prueba es la única opción gratuita sin DNS, y alcanza para mostrar los dos tipos de correo en la demo.
- **Descartado:**
  - **Comprar un dominio solo para los correos.** Cuesta dinero y no se justifica para una demo de una o dos semanas (D-71).
  - **Dejar `EMAIL_DRIVER=console` en el despliegue.** La demo no mostraría los correos reales, y el log de Render no es algo que se presente.
- **Nota:**
  - **Un vecino real no recibe correos.** Resend responde `403` a cualquier otro destinatario. Como el envío es *best-effort* (la decisión de moderación ya se guardó), la API no falla: solo registra el error en el log.
  - **`example.com` no sirve** como destinatario (Resend responde `422`), así que `ADMIN_NOTIFICATION_EMAIL` no puede quedar con el valor de desarrollo.
  - Los correos desde `resend.dev` suelen caer en spam: se revisa esa carpeta antes de la demo.
  - La prueba manual y los pasos de la cuenta están en `docs/guia-de-despliegue.md`.

## D-74 La extensión `unaccent` pasa al esquema `extensions` en Supabase, con una migración de Prisma

- **Decisión:**
  - **Migración nueva** (`20261209140000_move_unaccent_to_extensions`) que ejecuta `ALTER EXTENSION unaccent SET SCHEMA extensions`, y solo si el esquema `extensions` existe y la extensión está en `public`. En Supabase la mueve; en el PostgreSQL local de Docker y en la CI no hace nada.
  - **Sin cambios de código.** `PrismaBusinessRepository.findIdsMatching` sigue llamando a `unaccent(...)` sin calificar. `PrismaPg` no fija un `search_path` propio y el de Supabase es `"$user", public, extensions`, así que la función se encuentra en cualquiera de los dos esquemas.
  - **La migración de D-55 no se toca** (D-39): sigue creando la extensión sin indicar esquema.
- **Motivo:** al verificar el despliegue en Supabase se vio que `unaccent` quedó en `public`, no en `extensions` como decía D-55. El Security Advisor lo marca como «Extension in Public», porque lo que vive en `public` queda expuesto por la Data API (D-72). `unaccent` solo transforma texto y no da acceso a datos, pero conviene que `public` quede solo con las tablas del modelo. Con la migración, el cambio queda versionado y se repite igual en cualquier proyecto de Supabase.
- **Descartado:**
  - **Aceptar el aviso.** Es inocuo, pero deja una advertencia permanente en el panel que hay que explicar cada vez.
  - **Moverla a mano desde el SQL Editor.** No queda en el repositorio y un proyecto nuevo repetiría el problema (el mismo motivo de D-72).
  - **Llamar a `extensions.unaccent` en el código.** Rompería el PostgreSQL local de Docker y la CI, donde ese esquema no existe.
  - **Editar la migración de D-55.** Ya está en `develop` y en Supabase (D-39).
- **Nota:**
  - Se revierte con `ALTER EXTENSION unaccent SET SCHEMA public;`.
  - Si algún día la API usa un rol o una conexión con otro `search_path` que no incluya `extensions`, la búsqueda de texto falla. Hay que revisar esta decisión.
  - Completa D-55.

## D-75 Imagen de producción de la API: `backend/Dockerfile.prod` en dos etapas, que construye Render

- **Decisión:**
  - **Archivo nuevo `backend/Dockerfile.prod`.** Render lo construye con su runtime de Docker (Dockerfile Path `backend/Dockerfile.prod`, contexto `backend`). El `Dockerfile` de desarrollo (D-26) no cambia: `docker-compose.yml` sigue usándolo.
  - **Dos etapas.** La primera instala todo y compila (`npm ci`, `npm run build`). La final parte de `node:24-bookworm-slim` (la misma base que desarrollo, por el binario de `bcrypt`), instala solo las dependencias de producción (`npm ci --omit=dev --ignore-scripts`) y copia `dist/`. Sin `tsx`, `eslint` ni `vitest`.
  - **Arranque:** `node dist/server.js`, con `NODE_ENV=production` y el usuario `node` (sin root). El puerto lo define Render con `PORT`.
  - **Sin migraciones al arrancar.** A diferencia de la imagen de desarrollo, esta no corre `prisma migrate deploy`: el pooler de Supabase (puerto 6543) no sirve para migrar. Las migraciones se siguen aplicando a mano desde una computadora con la URL directa (`docs/guia-de-despliegue.md`).
  - **Render:** health check `/api/health`; auto-deploy en cada commit de `develop`, solo cuando cambia `backend/**`. _(La rama de despliegue pasó a `main` en D-76; el health check y el filtro `backend/**` siguen igual.)_
- **Motivo:** el equipo pidió una imagen para el despliegue. Fija la versión de Node dentro de la imagen y no depende de cómo el hosting instale las dependencias o interprete `NODE_VERSION`. Es portable: cambiar de hosting no obliga a rehacer el build. La imagen final no lleva las herramientas de desarrollo. Se construyó y se probó en local antes de desplegar: valida las variables al arrancar, responde `/api/health`, la búsqueda `?q=` con `unaccent`, la preflight de CORS, y cierra con `SIGTERM`.
- **Descartado:**
  - **Runtime nativo de Node de Render** (`npm ci --include=dev && npm run build` y `npm start`). Funcionaba y es lo que ya prueba la CI, pero depende del Node y de las devDependencies que ponga el hosting. Se descartó a pedido del equipo, y no es un error: se puede volver a él sin tocar código.
  - **Una sola imagen para desarrollo y producción, con un `target`.** Obligaba a cambiar el `Dockerfile` de desarrollo, que hoy funciona, para sumarle una responsabilidad.
  - **Aplicar las migraciones en el `CMD`.** Falla con el pooler y, si falla, la API no arranca.
  - **Alpine.** `bcrypt` trae binarios para glibc (D-26).
- **Nota:**
  - **`tsconfig.json` se copia antes de `npm ci`.** Prisma lo lee para elegir la extensión de los imports del cliente que genera. Sin él escribe `./enums.ts` en lugar de `./enums.js` y el JavaScript compilado no arranca.
  - **`--ignore-scripts` en la etapa final:** sin él falla el `postinstall` (`prisma generate`), porque `prisma` es una devDependency. El cliente ya viene compilado dentro de `dist/`.
  - **Swagger queda apagado** en esta imagen (D-34): `/api/docs` responde 404 con `NODE_ENV=production`.
  - Los builds de Render con Docker son más lentos que con el runtime nativo. El arranque en frío del plan gratuito sigue como dice D-71.
  - Completa D-71 y D-26.

## D-76 `main` es la rama de producción: Render y Vercel despliegan desde `main`

- **Decisión:**
  - **`main` es la rama de producción.** Render (API) y Vercel (web y panel) despliegan desde `main`.
  - **Render:** la rama del servicio es `main`. Se mantienen el auto-deploy y el filtro de D-75: solo se redespliega cuando cambia `backend/**`. Health check `/api/health`, sin cambios.
  - **Vercel:** la _Production Branch_ de los dos proyectos (web y panel) es `main`. Las demás ramas, incluida `develop`, generan solo despliegues de _preview_, que no son producción.
  - **Cuándo se publica:** un despliegue ocurre al mergear a `main`. Eso pasa al cerrar el sprint, con el PR de `develop` a `main` y _merge commit_ (D-39), o con un `hotfix/` (D-39). Mergear a `develop` ya no despliega.
  - **Migraciones:** se siguen aplicando a mano en Supabase (D-75). Se aplican **antes** de mergear a `main` la versión del código que las necesita. Así la API nueva no arranca contra una base sin la migración.
- **Motivo:** D-39 definió `main` como lo entregado y `develop` como el trabajo del sprint, y lo hizo para que `main` fuera siempre una versión que pasó por la demo. D-75 dejó el auto-deploy en `develop` para poder probar el despliegue mientras se armaba, y eso hace que cada merge de una tarjeta llegue a la URL pública sin revisión de cierre. Con `main` como producción, lo que ve el público es lo entregado, y el despliegue es una decisión del equipo.
- **Descartado:**
  - **Seguir desplegando desde `develop`.** Es lo más cómodo mientras se trabaja, pero publica trabajo a medias y contradice D-39. Si se necesita ver algo de `develop` en línea, sirven los despliegues de _preview_ de Vercel.
  - **Una rama `production` aparte de `main`.** Suma una rama y un PR más sin ganar nada, siendo un equipo de cinco.
  - **Un servicio de staging en Render para `develop`.** El plan gratuito y la demo de una o dos semanas (D-71) no lo justifican.
- **Nota:**
  - **Cambio fuera del repo:** la rama de despliegue se configura en los paneles de Render y de Vercel, no en un archivo versionado. Hasta que alguien del equipo lo cambie ahí, el despliegue sigue saliendo de `develop`.
  - **Las migraciones adelantadas son seguras si son aditivas.** Una migración ya aplicada en Supabase mientras `main` todavía no tiene el código nuevo debe poder convivir con el código anterior (agregar columnas o tablas, no quitarlas ni renombrarlas). Si una migración rompe el código de `main`, se mergea a `main` justo después de aplicarla.
  - **Los despliegues de preview de Vercel** no están en `CORS_ORIGINS` (`docs/guia-de-despliegue.md`): solo los dominios de producción pueden hablar con la API.
  - Reemplaza parcialmente a D-75 (rama del auto-deploy) y completa D-39 (staging y producción).

## D-77 Roles `owner`, `customer` y `admin`, moderación de fichas y baja lógica

- **Decisión:**
  - **Tres roles** en `users.role`: `owner` (dueño), `customer` (vecino) y `admin`. El registro público (`POST /api/auth/register`) acepta `owner` (por defecto) o `customer`; pedir `admin` responde `400`. El administrador inicial se carga con `npm run db:bootstrap` (`ADMIN_EMAIL` y `ADMIN_PASSWORD`) o, en desarrollo, con el seed (`admin@example.com`).
  - **Acceso por rol** con el middleware `requireRole`, sobre `requireAuth` (D-64). El panel del dueño exige `owner` o `admin`; `/api/admin/*` exige `admin`; favoritos y reseñas exigen sesión.
  - **Moderación:** cada negocio tiene `approvalStatus` (`pending`, `approved` o `rejected`) y `rejectionReason` (hasta 200 caracteres). Una ficha nueva nace `pending` y solo se ve en el directorio público cuando está `approved`. Si el dueño edita una ficha `rejected`, vuelve a `pending` y se limpia el motivo. Las fichas aprobadas se pueden editar sin volver a moderar.
  - **Endpoints de moderación:** `GET /api/admin/businesses?status=`, `POST /api/admin/businesses/:slug/approve` y `POST /api/admin/businesses/:slug/reject` (motivo opcional). El panel los usa en la pantalla `/admin/solicitudes`.
  - **Correos** por el puerto `EmailService` (`shared/ports/`), con un adaptador de consola para desarrollo y pruebas y otro de Resend para producción (`EMAIL_DRIVER`, D-73). Se avisa al administrador cuando entra una ficha nueva o una rechazada que se volvió a enviar (`ADMIN_NOTIFICATION_EMAIL`), y al dueño cuando se aprueba, se rechaza o se da de baja una ficha que estaba publicada. El envío es *best-effort*: si el proveedor falla, se registra el error y la operación sigue.
  - **Baja lógica:** `DELETE /api/businesses/:slug` marca `deletedAt` y no borra la fila. Un negocio dado de baja desaparece del directorio, de la moderación y de `GET /api/me/businesses`. Un índice único parcial (`businesses_owner_id_active_key`, solo sobre los negocios sin `deletedAt`) mantiene un negocio activo por dueño (D-65) y permite crear otro tras la baja.
- **Motivo:** el directorio es público y las fichas las escriben los dueños: sin revisión, cualquiera publica cualquier cosa. La moderación la hace una persona del equipo antes de que se vea. La baja lógica conserva las reseñas y los favoritos asociados y evita pérdidas por un clic equivocado. Los correos van detrás de un puerto por la regla 2 del proyecto, para no atar el dominio a Resend.
- **Descartado:**
  - **Publicar de inmediato y moderar después.** Era el MVP original (RN-08 del ERS 0.x). Deja visible contenido sin revisar.
  - **Borrado físico de negocios.** Se perdería la ficha con sus reseñas y favoritos, y no se podría deshacer.
  - **Permitir `admin` en el registro público.** Cualquiera se daría ese rol. El administrador se crea con el script de datos iniciales.
- **Nota:**
  - Decisión registrada el 11/12/2026, después de implementarse en el Sprint 5. Las alternativas descartadas son las que se pueden reconstruir del ERS y del código.
  - Reemplaza la regla del MVP de que las fichas nuevas se publican de inmediato (RN-08) y resuelve el tema "Aprobación de fichas nuevas" de D-20.
  - Completa D-64 (control de acceso del panel) y D-65 (un negocio por dueño).
  - El rechazo de una ficha ya publicada se avisa al dueño con otro texto ("dado de baja"), porque deja de verse.

## D-78 Favoritos, reseñas y orden del listado por puntaje ponderado

- **Decisión:**
  - **Favoritos:** tabla `favorites` con clave `(userId, businessId)`. `GET /api/favorites` (paginado, del más reciente al más antiguo), `POST /api/favorites` con `{ businessSlug }` y `DELETE /api/favorites/:slug`. Guardar y quitar son idempotentes. La web los muestra en `/guardados` (D-29).
  - **Reseñas:** tabla `business_reviews`, una por usuario y negocio (`@@unique([businessId, userId])`). `rating` entero de 1 a 5 (con una restricción `CHECK` en la migración) y `comment` opcional de hasta 500 caracteres. Rutas: `GET` y `PUT /api/businesses/:slug/reviews` (listar y crear o reemplazar la propia) y `GET` y `DELETE /api/businesses/:slug/reviews/me`. El dueño no puede calificar su propio negocio (`403 CANNOT_REVIEW_OWN_BUSINESS`). El autor se publica en `authorLabel`: su nombre visible, nunca su email, y `Vecino` si no cargó nombre.
  - **Promedio y cantidad:** `ratingAverage` y `ratingCount` salen en el listado, en la ficha y en `GET /api/me/businesses`.
  - **Orden del listado:** abierto primero, luego distancia (si hay ubicación del visitante), luego **puntaje ponderado** y por último nombre. El puntaje es un promedio bayesiano: `(n · promedio + m · C) / (n + m)` con `m = 5` y `C = 3,5`, y un negocio sin reseñas vale `C`. Está en `backend/src/modules/businesses/domain/business-sorting.ts`.
- **Motivo:** guardar y opinar son lo que hace volver a un vecino. El promedio simple pone arriba a un negocio con un solo voto de 5 estrellas; el ponderado exige varias reseñas para superar a uno consolidado, y deja a los negocios nuevos en un valor neutro en lugar de castigarlos. La reseña única por usuario evita inflar el puntaje con votos repetidos.
- **Descartado:**
  - **Ordenar por promedio simple.** Se manipula con un voto y favorece a lo nuevo sin respaldo.
  - **Varias reseñas por usuario y negocio.** Un mismo usuario podría inflar el puntaje con votos repetidos.
  - **Mostrar el email del autor.** Es un dato privado: `authorLabel` usa solo el nombre visible.
- **Nota:**
  - Decisión registrada el 11/12/2026, después de implementarse en el Sprint 5.
  - Amplía el orden de D-61 (que ordenaba por estado y distancia): D-61 sigue vigente y esta decisión suma el puntaje antes del desempate por nombre.
  - `m` y `C` están como constantes en el código. Si el equipo quiere ajustarlos, se cambian ahí.
  - Las tablas nuevas llevan RLS como pide D-72.
