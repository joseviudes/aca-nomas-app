# AcáNomás — Diseño de la API

Las reglas comunes a todos los endpoints y la lista completa de endpoints de la versión 1.0. El detalle de cada endpoint (campos exactos, ejemplos y errores propios) está en Swagger, en `http://localhost:3000/api/docs`, generado desde el código (D-34).

## Historial de versiones

| Versión | Fecha | Autor | Cambios |
|---|---|---|---|
| 0.1 | 05/11/2026 | Tobias | Versión inicial: convenciones, lista de endpoints y errores comunes |
| 0.2 | 06/11/2026 | Tobias | Agrega CORS (D-28) y el `http-client` del frontend (D-30) a la autenticación |
| 0.3 | 06/11/2026 | Tobias | El detalle de cada endpoint pasa a Swagger, generado desde los esquemas Zod (D-34) |
| 0.4 | 06/11/2026 | Tobias | Postman queda para escenarios de varios pasos (D-35) |
| 0.5 | 10/11/2026 | José | `errorResponse` acepta un ejemplo del error (sección 5) |
| 0.6 | 10/11/2026 | José | Los mensajes de `details` salen en español (sección 3) |
| 0.7 | 01/12/2026 | José | El listado de negocios suma `lat`, `lng` y la distancia, y se ordena con los abiertos primero (D-61) |
| 0.8 | 01/12/2026 | José | Implementa `GET /api/me/businesses`, `POST /api/businesses` y `PATCH /api/businesses/:slug` (D-65). La ficha pública suma canales visibles, medios de pago y entregas |
| 0.9 | 03/12/2026 | José | Define el contrato del horario semanal, "hoy no abro", la pausa y el estado con motivo del dueño (D-66). Suma `GET /api/businesses/:slug/status` |
| 0.10 | 03/12/2026 | José | La ficha pública suma `url` en cada canal y `directionsUrl` para "Cómo llegar" (D-67) |
| 0.11 | 03/12/2026 | José | Define `PUT /api/businesses/:slug/photo` (D-68) y suma los errores `PHOTO_REQUIRED`, `FILE_TOO_LARGE` y `UNSUPPORTED_MEDIA_TYPE`. `photoUrl` ya trae la URL de la foto |
| 0.12 | 03/12/2026 | José | El listado de negocios y la ficha del dueño suman `lat` y `lng` (el pin del mapa). `PATCH /api/businesses/:slug` guarda la ubicación (D-69) |
| 0.13 | 05/12/2026 | Equipo AcáNomás | Agrega `GET /api/localities` y suma el filtro opcional `locality` más el campo `locality` en `GET /api/businesses` (D-70) |
| 0.14 | 08/12/2026 | Equipo AcáNomás | Sincroniza roles (`owner`, `customer`, `admin`), favoritos, reseñas, moderación admin, `lat`/`lng` en el alta y baja lógica con `backend/openapi.json` |
| 1.0 | 11/12/2026 | Equipo AcáNomás | Versión final: los 31 endpoints coinciden con `backend/openapi.json`. Suma `GET /api/businesses/:slug/opening-hours`, el error `RATE_LIMITED` del registro y el orden por puntaje ponderado del listado |

## Índice

1. Cómo se usa este documento
2. Convenciones
3. Errores
4. Lista de endpoints
5. Detalle de los endpoints

---

## 1. Cómo se usa este documento

La API se diseña en dos niveles (D-25):

| Nivel | Qué tiene | Cuándo se escribe |
|---|---|---|
| **Reglas comunes** (secciones 2 y 3) | Forma de las respuestas, paginación, errores, nombres, fechas y códigos HTTP | Ya está. Vale para todos los módulos |
| **Detalle de cada endpoint** (Swagger, ver sección 5) | Campos de la petición y la respuesta, un ejemplo y los errores propios | Lo declara quien implementa la historia, en el mismo PR, en `routes/<módulo>.openapi.ts` (D-34) |

Así, cada integrante diseña los endpoints de su historia sin coordinar cada campo con el resto: si respeta las reglas comunes, todos los módulos quedan iguales. En la revisión del PR se verifica que las respete.

La lista de la sección 4 es una guía sacada de las historias. Si al implementar hace falta otro endpoint o cambiar una ruta, se actualiza la lista en el mismo PR.

---

## 2. Convenciones

### Rutas

- Prefijo `/api`, sin número de versión (D-11).
- Sustantivos en plural y en `kebab-case`: `/api/businesses`, `/api/businesses/:slug/opening-hours`.
- Un negocio se identifica siempre por su `slug`, en la API pública y en el panel. El slug nunca cambia (RN-05), así que sirve como identificador estable.

### Métodos y códigos HTTP

| Método | Uso | Respuesta correcta |
|---|---|---|
| `GET` | Leer | `200` con el recurso o la lista |
| `POST` | Crear | `201` con el recurso creado |
| `PATCH` | Modificar algunos campos | `200` con el recurso actualizado |
| `PUT` | Reemplazar un recurso completo o activar un estado | `200` con el recurso actualizado |
| `DELETE` | Borrar o desactivar un estado | `204`, sin cuerpo |

### Forma de las respuestas

- **Un recurso:** el objeto directo, sin envoltorio.
  ```json
  { "slug": "panaderia-la-espiga", "name": "Panadería La Espiga" }
  ```
- **Una lista:** siempre paginada, con este envoltorio (D-25):
  ```json
  { "data": [ ... ], "page": 1, "limit": 20, "total": 57 }
  ```
  - `page` empieza en 1. `limit` es 20 por defecto y 100 como máximo.
  - `total` es la cantidad de elementos que cumplen los filtros, no la cantidad de la página.
  - Una página fuera de rango devuelve `data: []`, no un error.
  - Los helpers están en `backend/src/shared/pagination/`.
- **Un error:** el formato de la sección 3.

### Campos

- Nombres en inglés y en `camelCase`: `isPaused`, `paymentMethods`.
- Un campo opcional sin valor se devuelve como `null`, no se omite. Así el frontend siempre recibe la misma forma.
- Nunca salen en una respuesta: `passwordHash`, tokens ni datos internos. En la API pública tampoco salen los canales que el dueño ocultó (RN-06).

### Fechas y horas

| Dato | Formato | Ejemplo |
|---|---|---|
| Momento exacto (`createdAt`) | ISO 8601 en UTC (D-11) | `"2026-11-05T14:30:00.000Z"` |
| Fecha local (`closedTodayDate`) | `AAAA-MM-DD` | `"2026-11-05"` |
| Hora de un turno (`opensAt`, `closesAt`) | `HH:mm`, hora local de la localidad | `"19:00"` |
| Día de la semana (`dayOfWeek`) | Número de 1 (lunes) a 7 (domingo) | `1` |

### Autenticación y roles

- Sesión con un JWT en una cookie `httpOnly` llamada `session` (D-10, D-63). El frontend no lee el token: el navegador lo manda solo. La sesión dura 8 horas y no se renueva: pasado ese tiempo, el usuario vuelve a iniciar sesión.
- El frontend tiene que hacer las peticiones con `credentials: 'include'` para que viaje la cookie. El `http-client` de cada app ya lo hace (D-30).
- La API solo acepta llamadas del navegador desde los orígenes de `CORS_ORIGINS` (D-28). En desarrollo, la web (`localhost:3001`) y el panel (`localhost:3002`).
- Existen tres roles: `owner` (dueño de un comercio), `customer` (vecino/cliente que guarda favoritos y deja reseñas) y `admin` (administrador que modera comercios). El registro público (`POST /api/auth/register`) solo admite `owner` (por defecto) o `customer`; pedir `admin` responde `400`.
- Reglas de acceso por middleware:
  - `requireAuth`: exige sesión válida (`401 UNAUTHORIZED` si falta o venció). Aplica a favoritos, reseñas propias, panel del dueño y administración.
  - `requireRole`: restringe por rol (`403 FORBIDDEN` si el rol no tiene permiso). El panel del dueño exige `owner` o `admin`; las rutas `/api/admin/*` exigen `admin`.
  - `requireBusinessOwner`: en las rutas del panel con `:slug`, verifica que el comercio pertenezca al dueño de la sesión (`403 FORBIDDEN` si es ajeno, `404 BUSINESS_NOT_FOUND` si no existe; US-14, D-64).
- `POST /api/auth/login` responde el mismo `401 INVALID_CREDENTIALS` si el email no existe o si la contraseña no coincide, así nadie averigua qué emails tienen cuenta. Después de 10 intentos fallidos desde la misma IP en 15 minutos responde `429` (D-64).

---

## 3. Errores

Formato único (D-11):

```json
{ "error": { "code": "BUSINESS_NOT_FOUND", "message": "No existe el negocio", "details": [] } }
```

- `code`: en inglés y `UPPER_SNAKE_CASE`. Es estable: el frontend decide qué hacer según el código, nunca según el mensaje.
- `message`: en español, para mostrar o para depurar.
- `details`: la lista de campos con error. Solo la completa `VALIDATION_ERROR`; en el resto queda vacía. Sus mensajes salen en español porque el backend configura el idioma de Zod en `backend/src/config/zod.ts` (D-43). Si el mensaje del idioma de Zod no se entiende bien, el esquema puede traer uno propio.

### Errores comunes

Los usa cualquier endpoint. Ya existen en `backend/src/shared/errors/`.

| HTTP | `code` | Cuándo |
|---|---|---|
| 400 | `VALIDATION_ERROR` | El cuerpo, los parámetros o la consulta no pasan el esquema Zod. `details` dice qué campo falló |
| 400 | `INVALID_JSON` | El cuerpo no es un JSON válido |
| 400 | `PHOTO_REQUIRED` / `INVALID_MULTIPART` | En una subida de archivo: no vino el archivo en el campo esperado, o el multipart está mal armado (D-68) |
| 401 | `UNAUTHORIZED` | Falta la sesión o venció |
| 403 | `FORBIDDEN` | Hay sesión, pero la cuenta no tiene el rol requerido o el recurso es de otro dueño. En reseñas propias sobre un comercio propio usa `CANNOT_REVIEW_OWN_BUSINESS` |
| 404 | `NOT_FOUND` | El recurso no existe. Cada módulo usa uno más específico, por ejemplo `BUSINESS_NOT_FOUND` |
| 404 | `ROUTE_NOT_FOUND` | La ruta no existe |
| 409 | `CONFLICT` | Choca con algo existente. Cada módulo usa uno más específico, por ejemplo `EMAIL_TAKEN` |
| 413 | `FILE_TOO_LARGE` | El archivo subido pesa más que el tope (5 MB para la foto, D-68) |
| 415 | `UNSUPPORTED_MEDIA_TYPE` | El archivo subido no es de un formato admitido (D-68) |
| 429 | `TOO_MANY_REQUESTS` | Demasiados intentos de login: 10 fallidos por IP en 15 minutos (D-10, D-64) |
| 429 | `RATE_LIMITED` | Demasiadas solicitudes de registro: más de 10 por IP en 15 minutos, cuenten o no como exitosas |
| 500 | `INTERNAL_ERROR` | Error inesperado. El detalle va al log, nunca a la respuesta |

Ejemplo de `VALIDATION_ERROR`:

```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Los datos enviados no son válidos",
    "details": [{ "path": "body.description", "message": "Debe tener como máximo 80 caracteres" }]
  }
}
```

---

## 4. Lista de endpoints

Todos los endpoints listados abajo están implementados y documentados en `backend/openapi.json` y en Swagger (`http://localhost:3000/api/docs`).

### Públicos (sin sesión)

| Método y ruta | Qué hace | Historias |
|---|---|---|
| `GET /api/health` | Comprueba que la API responde (`200`) | — |
| `GET /api/businesses` | Listado paginado de negocios aprobados y activos. Filtros: `q` (texto), `category` (slug del rubro), `locality` (slug de la localidad, opcional; D-70), `openNow`, `lat` y `lng` (ubicación del visitante, van juntas). Orden: abiertos primero, luego los más cercanos, luego el puntaje ponderado de las reseñas (promedio bayesiano con peso 5 y media 3,5) y por último el nombre (D-61). Incluye estado, distancia, ubicación (`lat` y `lng`; D-69), `locality`, `ratingAverage` y `ratingCount` | US-01 a US-07 |
| `GET /api/businesses/:slug` | Ficha pública: datos, estado actual, hora de cierre o próxima apertura, horario semanal, canales visibles con su enlace (`url`; los ocultos no salen, RN-06), enlace de "Cómo llegar" (`directionsUrl`, `null` sin ubicación; D-67), medios de pago, entregas, foto, `ratingAverage` y `ratingCount` | US-08 a US-11, US-16, US-17 |
| `GET /api/businesses/:slug/reviews` | Listado paginado de reseñas públicas de un negocio, ordenadas de la más reciente a la más antigua. Incluye `ratingAverage`, `ratingCount` y `authorLabel` (el nombre visible del autor, nunca su email; `Vecino` si no cargó nombre). `404 BUSINESS_NOT_FOUND` si el negocio no existe | — |
| `GET /api/categories` | Lista paginada de rubros para el filtro | US-03 |
| `GET /api/localities` | Listado paginado de localidades, ordenado por provincia y nombre. Incluye `slug`, `name`, `province`, coordenadas de referencia (`lat`, `lng`) y `businessCount` solo de negocios activos (D-70) | — |

### Cuenta y sesión

| Método y ruta | Qué hace | Historias |
|---|---|---|
| `POST /api/auth/register` | Crea una cuenta con `email`, `password`, `name` opcional (hasta 80 caracteres) y `role` (`owner` por defecto o `customer`; `admin` responde `400`). Devuelve `201` con `id`, `email`, `name` y `role`. `409 EMAIL_TAKEN` si el email ya existe | US-12 |
| `POST /api/auth/login` | Inicia sesión y deja la cookie `session`. Devuelve `200` con `id`, `email`, `name` y `role`. `401 INVALID_CREDENTIALS` genérico si las credenciales no son válidas; `429` después de demasiados intentos | US-13 |
| `POST /api/auth/logout` | Cierra la sesión y borra la cookie. Responde `204` aunque no hubiera sesión | US-13 |
| `GET /api/auth/me` | Datos de la sesión actual (`id`, `email`, `name` y `role`). Responde `401` sin sesión (D-63) | US-14 |

### Favoritos y reseñas (con sesión)

Requieren sesión válida (`401` si falta o venció). Están disponibles para vecinos (`customer`) y cualquier cuenta autenticada.

| Método y ruta | Qué hace | Historias |
|---|---|---|
| `GET /api/favorites` | Lista paginada de los negocios guardados en favoritos por el usuario, ordenados del más reciente al más antiguo (`page`, `limit`) | — |
| `POST /api/favorites` | Guarda un negocio en favoritos (`{ businessSlug }`). Es idempotente: responde `201` con `{ businessSlug, createdAt }` sin duplicar si ya existía. `404 BUSINESS_NOT_FOUND` si el negocio no existe | — |
| `DELETE /api/favorites/:slug` | Quita un negocio de favoritos. Es idempotente: responde `204` aunque no estuviera guardado. `404 BUSINESS_NOT_FOUND` si el negocio no existe | — |
| `PUT /api/businesses/:slug/reviews` | Crea o actualiza la reseña única del usuario para un negocio (`rating` entero de 1 a 5 y `comment` opcional de hasta 500 caracteres). Responde `200` con la reseña. `403 CANNOT_REVIEW_OWN_BUSINESS` si el dueño intenta calificar su propio comercio; `404 BUSINESS_NOT_FOUND` si no existe | — |
| `GET /api/businesses/:slug/reviews/me` | Devuelve `{ review }` con la reseña propia del usuario en ese negocio, o `{ review: null }` si todavía no calificó. `404 BUSINESS_NOT_FOUND` si no existe | — |
| `DELETE /api/businesses/:slug/reviews/me` | Elimina la reseña propia del usuario en ese negocio. Es idempotente: responde `204` aunque no tuviera reseña. `404 BUSINESS_NOT_FOUND` si no existe | — |

### Panel del dueño (con sesión de `owner` o `admin`)

Todos responden `401` sin sesión y `403` si la cuenta no tiene rol `owner` ni `admin`. Los que llevan `:slug` responden además `403` si el negocio es de otro dueño y `404 BUSINESS_NOT_FOUND` si no existe.

| Método y ruta | Qué hace | Historias |
|---|---|---|
| `GET /api/me/businesses` | Los negocios activos del dueño con todos sus datos, incluidos los canales ocultos, `approvalStatus`, `rejectionReason`, `lat`, `lng`, `ratingAverage` y `ratingCount`. Paginada; con un negocio por dueño (D-65) trae 0 o 1. El estado actual con su motivo se pide con `GET /api/businesses/:slug/status` (D-66) | US-15, US-25 |
| `POST /api/businesses` | Crea la ficha del dueño. Genera el slug a partir del nombre y asigna la localidad por defecto (D-65). Acepta `lat` y `lng` opcionales (van juntas) para la ubicación inicial en el mapa. La ficha nace en estado `pending` hasta ser aprobada por un administrador. `409 BUSINESS_ALREADY_EXISTS` si el dueño ya tiene un negocio activo | US-15 a US-18 |
| `PATCH /api/businesses/:slug` | Edita la ficha: nombre, rubro, descripción, canales y su visibilidad, medios de pago, entregas y ubicación (`lat` y `lng`, van juntas; las dos en `null` la borran; D-69). El slug no cambia (RN-05) | US-15 a US-18 |
| `DELETE /api/businesses/:slug` | Baja lógica (*soft delete* mediante `deletedAt`) del negocio del dueño. Responde `204`. Deja de aparecer en el directorio público, en moderación y en `/api/me/businesses`, y permite al dueño crear un negocio nuevo | — |
| `PUT /api/businesses/:slug/photo` | Sube o reemplaza la foto (`multipart/form-data`, campo `photo`, JPG, PNG o WebP de hasta 5 MB). El tipo se decide por el contenido del archivo, no por su nombre. Devuelve `{ photoUrl }`. `400 PHOTO_REQUIRED`, `413 FILE_TOO_LARGE`, `415 UNSUPPORTED_MEDIA_TYPE` (D-68) | US-19 |
| `GET /api/businesses/:slug/opening-hours` | Devuelve el horario semanal (los 7 días con sus turnos) para el editor del panel, con la misma forma que `schedule` de la ficha pública. Funciona con cualquier estado de moderación, para que el dueño cargue sus horarios antes de publicarse | US-21 |
| `PUT /api/businesses/:slug/opening-hours` | Reemplaza el horario semanal completo: siempre los 7 días. Valida hasta dos turnos por día y sin superposición (los nocturnos cuentan hasta el día siguiente). Devuelve el horario, igual que `schedule` de la ficha pública (D-66) | US-21, US-22 |
| `GET /api/businesses/:slug/status` | Cómo figura el negocio ahora, visto por el dueño: `state`, hora de cierre o próxima apertura, `reason` (el motivo), `isPaused` y `closedToday` (D-66) | US-25 |
| `PUT /api/businesses/:slug/closed-today` | Marca "hoy no abro" con la fecha local de hoy en la localidad. Devuelve el estado nuevo (D-66) | US-23 |
| `DELETE /api/businesses/:slug/closed-today` | Quita "hoy no abro". Responde `204` | US-23 |
| `PUT /api/businesses/:slug/pause` | Pausa el negocio hasta que se reactive. Devuelve el estado nuevo (D-66) | US-24 |
| `DELETE /api/businesses/:slug/pause` | Reactiva el negocio. Responde `204` | US-24 |

### Administración y moderación (con sesión de `admin`)

Todos responden `401` sin sesión y `403 FORBIDDEN` si la cuenta no tiene rol `admin`.

| Método y ruta | Qué hace | Historias |
|---|---|---|
| `GET /api/admin/businesses` | Lista comercios según el filtro de consulta `status` (`pending` por defecto, `approved` o `rejected`), ordenados del más reciente al más antiguo. Devuelve `{ data: [...] }`. `400 VALIDATION_ERROR` si `status` no es válido | — |
| `POST /api/admin/businesses/:slug/approve` | Aprueba el comercio (`approvalStatus` pasa a `approved`), limpia `rejectionReason` y envía correo de confirmación al dueño. Devuelve `200` con `{ business }`. `404 BUSINESS_NOT_FOUND` si no existe | — |
| `POST /api/admin/businesses/:slug/reject` | Rechaza el comercio (`approvalStatus` pasa a `rejected`), guarda el motivo opcional (`{ reason }`) y envía correo de aviso al dueño. Devuelve `200` con `{ business }`. `400 VALIDATION_ERROR` si el motivo es inválido; `404 BUSINESS_NOT_FOUND` si no existe | — |

**Por qué "hoy no abro" y la pausa tienen su propia ruta:** son acciones de un botón, no campos de un formulario. `PUT` los activa y `DELETE` los desactiva, y repetir la misma petición deja el mismo resultado. "Hoy no abro" además necesita que el servidor calcule la fecha local de la localidad, y eso no lo manda el frontend.

**Qué no tiene endpoint:** "Copiar un horario al resto de los días" (US-22) se resuelve en el panel y se guarda con `PUT /opening-hours`. La vista previa de la ficha (US-20) también es solo del panel.

---

## 5. Detalle de los endpoints

Está en **Swagger** (D-34), generado desde los mismos esquemas Zod que validan cada ruta. Por eso no se desactualiza: si cambia el esquema, cambia la documentación.

| Qué | Dónde |
|---|---|
| Ver y probar los endpoints | `http://localhost:3000/api/docs` (con la API levantada) |
| La especificación OpenAPI en JSON | `http://localhost:3000/api/openapi.json` |
| Dónde se declara cada endpoint | `backend/src/modules/<módulo>/routes/<módulo>.openapi.ts`, registrado en `backend/src/openapi.ts` |

Cada endpoint declara:

- **Qué hace** (`summary`) y su grupo (`tags`, uno por módulo).
- **Petición:** parámetros, consulta y cuerpo, con los esquemas Zod de `schemas/`.
- **Respuesta correcta:** código HTTP y esquema. Un ejemplo con `.meta({ example })`.
- **Errores propios:** con `errorResponse('...')` de `shared/openapi/`, que usa el formato de la sección 3. Un segundo parámetro opcional agrega un ejemplo del error, copiado de una respuesta real de la API.

**Swagger o Postman (D-35):** Swagger es el catálogo: sirve para ver y probar un endpoint mientras se programa. La colección de Postman en `docs/postman/` guarda **escenarios**, flujos de varios pasos con sesión (iniciar sesión → editar la ficha). Para probar un endpoint suelto en Postman, se importa `/api/openapi.json` en lugar de escribir la request. Las pruebas automáticas de la API son con Supertest y corren en la CI.
