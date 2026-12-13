# AcáNomás — Especificación de Requisitos de Software (ERS)

## Historial de versiones

| Versión | Fecha | Autor | Cambios |
|---|---|---|---|
| 0.1 | 30/10/2026 | Equipo AcáNomás | Borrador inicial |
| 0.2 | 03/11/2026 | Equipo AcáNomás | Se actualiza el estado del modelo de datos en la sección 10 |
| 0.3 | 06/11/2026 | Tobias | La localidad inicial pasa a ser Mantilla, Corrientes. La sección 10 remite a D-20 y marca el modelo de datos como resuelto (D-22) |
| 0.4 | 06/11/2026 | Tobias | RNF-09: las pruebas de la API son de integración (Supertest); Postman queda para escenarios (D-35) |
| 0.5 | 06/11/2026 | Tobias | El equipo pasa a ser de cinco personas |
| 0.6 | 06/11/2026 | Tobias | RF-08: la ficha pública está en `/negocios/[slug]` y la API en `/api/businesses/:slug` (D-29) |
| 0.7 | 05/12/2026 | Equipo AcáNomás | Sección 9: aclara que el soporte de múltiples localidades ya fue incorporado en el backend (D-70) |
| 1.0 | 11/12/2026 | Equipo AcáNomás | Versión final con lo realmente construido. Suma al alcance las cuentas de vecinos, favoritos, reseñas, moderación por administradores, baja lógica, varias localidades y avisos por correo (RF-27 a RF-36, RN-11 a RN-14, RNF-13). Actualiza RF-05, RF-13, RF-14, RF-15, RN-07, RN-08, el glosario, los usuarios, las interfaces externas, el stack y los diagramas. Reordena la sección 9 y cierra las decisiones pendientes de la sección 10 |

---

## 1. Introducción

### 1.1 Propósito
Este documento describe qué es AcáNomás, para quién es y qué debe hacer el sistema en su primera versión (MVP). Sirve de referencia común para el equipo y como documentación del proyecto.

### 1.2 Alcance
AcáNomás es un directorio web de los negocios y emprendimientos de una localidad (inicialmente Mantilla, Corrientes). Permite a los vecinos encontrar lo que necesitan cerca, saber si está **abierto ahora** y contactar al negocio por WhatsApp o Instagram. Permite a los dueños cargar y mantener su propia ficha y sus horarios.

**Incluye (versión 1.0):** exploración y búsqueda por localidad, ficha de negocio, mapa, cuentas de dueños y de vecinos, gestión de ficha y fotos, gestión de horarios, favoritos, reseñas con puntaje, moderación de fichas por administradores y avisos por correo.
**No incluye:** ver sección 9.

### 1.3 Problema que resuelve
- Los emprendimientos locales no aparecen en los mapas, o aparecen con datos viejos.
- Viven en redes sociales de contenido efímero y se encuentran por boca en boca.
- Casi nunca se sabe si están abiertos en este momento.
- Los emprendedores no tienen sitio web ni presupuesto para publicidad.

### 1.4 Glosario

| Término | Definición |
|---|---|
| Negocio (`business`) | Comercio o emprendimiento publicado en el directorio |
| Ficha (`listing`) | Página pública con la información de un negocio |
| Dueño (`owner`) | Usuario que administra un negocio activo (D-65) |
| Vecino (`customer`) | Usuario con cuenta que guarda favoritos y deja reseñas |
| Administrador (`admin`) | Usuario que modera las fichas nuevas y las que se editan después de un rechazo |
| Favorito (`favorite`) | Negocio que un vecino guarda para encontrarlo después |
| Reseña (`review`) | Puntaje de 1 a 5 estrellas con un comentario opcional que un usuario deja sobre un negocio |
| Moderación | Revisión de una ficha por un administrador antes de publicarla. Estado de aprobación (`approvalStatus`): `pending`, `approved` o `rejected` |
| Baja lógica (*soft delete*) | Borrado que conserva el registro y lo marca con `deletedAt`, sin mostrarlo |
| Visitante | Persona que navega el directorio sin cuenta |
| Rubro (`category`) | Categoría del negocio (comida, indumentaria, etc.) |
| Localidad (`locality`) | Ciudad o pueblo al que pertenece un negocio |
| Abierto ahora (`isOpenNow`) | Estado calculado a partir de los horarios y la hora local |
| Turno | Rango horario de atención dentro de un día |
| Slug | Identificador legible del negocio usado en la URL |
| MVP | Primera versión entregable del producto. La versión 1.0 de este documento lo amplía con lo construido en el Sprint 5 |

---

## 2. Descripción general

### 2.1 Perspectiva del producto
Tres componentes: una **web pública** para visitantes y vecinos, un **panel** para dueños y administradores, y una **API REST** que sirve a ambos y accede a la base de datos, a las fotos y al envío de correos (ver diagrama de contexto, sección 8).

### 2.2 Usuarios

| Usuario | Descripción | Necesidad principal |
|---|---|---|
| **Visitante** | Vecino que busca algo cerca. No necesita cuenta | Encontrar rápido y saber si puede ir ya |
| **Vecino** | Visitante con cuenta (`customer`). Se registra en la web | Guardar sus negocios favoritos y opinar sobre ellos |
| **Dueño** | Emprendedor o comerciante con cuenta (`owner`) | Aparecer cuando lo buscan, sin saber de tecnología |
| **Administrador** | Cuenta de equipo (`admin`), creada con el script de datos iniciales | Revisar las fichas nuevas antes de que se publiquen |

### 2.3 Restricciones
- Plazo: entrega a mediados de diciembre de 2026.
- Equipo de cinco personas.
- Stack: Node.js, Express 5, TypeScript, Zod, Prisma, PostgreSQL.
- Repositorio público: se usan solo datos ficticios.
- Código, base de datos y API en inglés; interfaz y documentación en español.

### 2.4 Suposiciones y dependencias
- Los dueños cargan y mantienen sus propios horarios.
- Los visitantes usan navegadores con soporte de geolocalización (pueden negarla).
- Los enlaces a WhatsApp, Instagram y mapas dependen de servicios externos.

### 2.5 Prioridad de los requisitos
Todos los requisitos listados están construidos. La prioridad (Alta, Media) indica **el orden de construcción y qué se recorta último** si el plazo se complica; no divide el MVP en dos.

---

## 3. Requisitos funcionales

### EP-01 Exploración

| ID | Requisito | Prioridad | Criterio de aceptación |
|---|---|---|---|
| RF-01 | El sistema mostrará un listado paginado de los negocios de la localidad | Alta | Devuelve `page`, `limit` y `total`; 20 por página por defecto |
| RF-02 | El visitante podrá buscar por texto | Alta | Busca en nombre y descripción sin distinguir mayúsculas ni tildes |
| RF-03 | El visitante podrá filtrar por rubro | Alta | Solo se listan negocios del rubro elegido |
| RF-04 | El visitante podrá filtrar por "abierto ahora" | Alta | Solo se listan negocios cuyo estado calculado es abierto |
| RF-05 | El listado se ordenará con los abiertos primero, luego por cercanía y luego por puntaje de las reseñas | Alta | Orden: abierto, distancia (si hay ubicación), puntaje ponderado y nombre. El puntaje ponderado usa un promedio bayesiano (peso 5, media 3,5): un negocio sin reseñas queda en el valor neutro y uno con un solo voto perfecto no supera a uno consolidado |
| RF-06 | El sistema mostrará la distancia al visitante si este concede su ubicación | Media | Menos de 1 km se muestra en metros; si no, en km con un decimal |
| RF-07 | El sistema mostrará los negocios en un mapa | Media | Cada negocio es un pin que indica abierto o cerrado; al tocarlo se abre su ficha |

### EP-02 Ficha de negocio

| ID | Requisito | Prioridad | Criterio de aceptación |
|---|---|---|---|
| RF-08 | Cada negocio tendrá una página propia accesible por su slug | Alta | `/negocios/[slug]` muestra la ficha; la API (`/api/businesses/:slug`) devuelve la ficha o error 404 |
| RF-09 | La ficha mostrará el estado actual, el horario de hoy y el horario semanal | Alta | Coincide con el resultado de la regla RN-01 |
| RF-10 | La ficha ofrecerá botones de WhatsApp, Instagram y "Cómo llegar" | Alta | Solo aparecen los canales que el dueño activó (RN-06) |
| RF-11 | La ficha mostrará la foto del negocio si existe | Media | Sin foto se muestra un marcador por defecto |
| RF-12 | La ficha tendrá un enlace compartible | Alta | La URL funciona en una pestaña nueva sin sesión |

### EP-03 Cuentas de dueños

| ID | Requisito | Prioridad | Criterio de aceptación |
|---|---|---|---|
| RF-13 | El dueño podrá registrarse con email y contraseña | Alta | Email único; contraseña de 8 a 72 caracteres, guardada con hash; el registro público admite los roles `owner` y `customer`, nunca `admin`; hay un límite de 10 registros por IP cada 15 minutos |
| RF-14 | El dueño podrá iniciar y cerrar sesión | Alta | Credenciales inválidas devuelven error genérico; hay un límite de 10 intentos fallidos por IP cada 15 minutos |
| RF-15 | Las operaciones del panel requerirán sesión válida | Alta | Sin sesión: 401. Con un rol que no corresponde o sobre una ficha ajena: 403 |

### EP-04 Gestión de la ficha

| ID | Requisito | Prioridad | Criterio de aceptación |
|---|---|---|---|
| RF-16 | El dueño podrá crear y editar su ficha: nombre, rubro y descripción corta | Alta | Nombre obligatorio; descripción de hasta 80 caracteres |
| RF-17 | El dueño cargará sus datos de contacto y elegirá cuáles son públicos | Alta | Cada canal (WhatsApp, Instagram) es opcional y tiene un interruptor de visibilidad |
| RF-18 | El dueño podrá indicar medios de pago y si hace entregas | Media | Se muestran como etiquetas en la ficha |
| RF-19 | El dueño marcará la ubicación de su negocio en un mapa | Media | Guarda latitud y longitud; el pin se ve en el mapa público |
| RF-20 | El dueño podrá subir una foto de su local | Media | JPG, PNG o WebP de hasta 5 MB; otros formatos se rechazan |
| RF-21 | El dueño verá una vista previa de cómo se ve su ficha | Media | La vista previa refleja los cambios sin guardar |

### EP-05 Horarios y estado

| ID | Requisito | Prioridad | Criterio de aceptación |
|---|---|---|---|
| RF-22 | El dueño cargará un horario semanal con hasta dos turnos por día | Alta | Los turnos de un mismo día no pueden superponerse |
| RF-23 | El dueño podrá copiar el horario de un día al resto | Media | Reemplaza los demás días tras confirmar |
| RF-24 | El dueño podrá marcar "hoy no abro" | Alta | Solo afecta a la fecha local actual |
| RF-25 | El dueño podrá pausar el negocio (vacaciones) hasta reactivarlo | Alta | Un negocio pausado aparece como pausado y nunca como abierto |
| RF-26 | El panel mostrará el estado actual del negocio | Media | Indica abierto, cerrado, no abre hoy o pausado, con el motivo |

### Ampliaciones del Sprint 5 (posteriores al MVP)

| ID | Requisito | Prioridad | Criterio de aceptación |
|---|---|---|---|
| RF-27 | El vecino podrá registrarse e iniciar sesión desde la web | Alta | Un modal de acceso crea una cuenta con rol `customer`. El mismo inicio de sesión sirve para los tres roles |
| RF-28 | El vecino podrá guardar y quitar negocios de sus favoritos | Media | Guardar dos veces no duplica; quitar un negocio que no estaba guardado no da error |
| RF-29 | El vecino verá sus favoritos en una pantalla propia | Media | `/guardados` lista los negocios guardados, del más reciente al más antiguo, con paginación |
| RF-30 | El usuario con sesión podrá dejar, cambiar y borrar su reseña de un negocio | Media | Una reseña por usuario y negocio; puntaje entero de 1 a 5; comentario opcional de hasta 500 caracteres |
| RF-31 | La ficha mostrará el promedio y la cantidad de reseñas, y la lista de reseñas | Media | Las reseñas se ordenan de la más reciente a la más antigua; el autor se muestra con su nombre visible (`authorLabel`), nunca con su email, y como `Vecino` si no cargó nombre; el listado también trae el promedio y la cantidad |
| RF-32 | El administrador podrá revisar las fichas de comercios | Alta | `/admin/solicitudes` lista por estado (pendientes por defecto, aprobadas o rechazadas) |
| RF-33 | El administrador podrá aprobar o rechazar una ficha | Alta | Aprobar la publica y borra el motivo previo; rechazar guarda un motivo opcional. Solo los administradores acceden (403 para el resto) |
| RF-34 | El sistema avisará por correo los pasos de la moderación | Media | Al administrador, cuando llega una ficha nueva o una rechazada editada de nuevo; al dueño, cuando la ficha se aprueba, se rechaza o se da de baja tras estar publicada. Si el proveedor de correo falla, la operación no se revierte |
| RF-35 | El dueño podrá dar de baja su negocio | Media | Es una baja lógica (`deletedAt`): deja de verse en el directorio, en la moderación y en el panel, y el dueño puede crear otro negocio |
| RF-36 | El visitante podrá elegir la localidad | Media | `GET /api/localities` lista las localidades con su cantidad de negocios activos; el listado filtra por `locality`. El seed trae 10 localidades de Corrientes (D-70) |

---

## 4. Reglas de negocio

| ID | Regla |
|---|---|
| **RN-01** | **Abierto ahora.** El estado se calcula en la hora local de la localidad (`America/Argentina/Buenos_Aires`). Precedencia: (1) pausado, (2) "hoy no abro" para la fecha actual, (3) horario semanal. Un negocio está abierto si la hora cae dentro de algún turno, con inicio **inclusive** y fin **exclusivo** |
| **RN-02** | Un turno cuyo fin es menor o igual a su inicio cruza la medianoche. Un turno de lunes 19:00–03:00 mantiene abierto el negocio el martes hasta las 03:00 |
| **RN-03** | Un día sin turnos cargados se considera cerrado |
| **RN-04** | Si el negocio está cerrado, el sistema informa la próxima apertura; si está abierto, la hora de cierre |
| **RN-05** | El slug se genera a partir del nombre, es único y no cambia aunque se edite el nombre |
| **RN-06** | Los canales de contacto son opcionales y el dueño decide cuáles son públicos |
| **RN-07** | Un dueño solo puede modificar sus propios negocios |
| **RN-08** | Las fichas nuevas nacen en estado `pending` y solo se publican cuando un administrador las aprueba. Una ficha rechazada vuelve a `pending` cuando el dueño la edita. *(Reemplaza la regla del MVP, que las publicaba de inmediato)* |
| **RN-09** | La distancia se calcula entre la ubicación del visitante y la del negocio (fórmula de Haversine) |
| **RN-10** | `isOpenNow` es una función pura: recibe horarios, fecha/hora actual y zona horaria, y no lee el reloj del sistema |
| **RN-11** | Un usuario deja una sola reseña por negocio: volver a calificar la reemplaza. El dueño no puede calificar su propio negocio |
| **RN-12** | El directorio público solo muestra negocios aprobados y no dados de baja |
| **RN-13** | Un dueño tiene un solo negocio activo a la vez (D-65). Al darlo de baja puede crear otro |
| **RN-14** | El registro público no crea administradores: la cuenta de administrador inicial se carga con el script de datos iniciales (`db:bootstrap`) |

---

## 5. Requisitos no funcionales

| ID | Categoría | Requisito |
|---|---|---|
| RNF-01 | Usabilidad | Diseño responsive, pensado primero para celular, con poco texto en pantalla |
| RNF-02 | Accesibilidad | Contraste suficiente, navegación por teclado y etiquetas en los controles (objetivo WCAG AA básico) |
| RNF-03 | Rendimiento | El listado responde en menos de 500 ms con 500 negocios (valor a validar) |
| RNF-04 | Seguridad | Contraseñas con bcrypt; JWT en cookie `httpOnly`; límite de intentos de login y de registro; `helmet`; CORS restringido; validación de toda entrada con Zod; seguridad a nivel de fila (RLS) en todas las tablas (D-72) |
| RNF-05 | Seguridad | Sin secretos en el repositorio; `.env` ignorado y `.env.example` de muestra |
| RNF-06 | Datos | Solo datos ficticios en el repositorio y el seed |
| RNF-07 | Mantenibilidad | Arquitectura por capas, organizada en módulos, con puertos y adaptadores en los bordes |
| RNF-08 | Mantenibilidad | ESLint, Prettier, commits convencionales y revisión de PR obligatoria |
| RNF-09 | Calidad | Pruebas unitarias de las reglas de negocio (Vitest), pruebas de integración de la API (Supertest), escenarios de la API en Postman y flujos principales end-to-end (Playwright) en la web y en el panel. La CI las corre en cada PR (D-56) |
| RNF-13 | Despliegue | Staging y producción en Supabase (base y fotos), Render (API) y Vercel (web y panel), desplegados desde `main` (D-71, D-76). Guía en `docs/guia-de-despliegue.md` |
| RNF-10 | Portabilidad | Entorno de desarrollo reproducible con Docker |
| RNF-11 | Interoperabilidad | Errores con formato `{ error: { code, message, details } }`; paginación con `page` y `limit`; fechas en ISO 8601 UTC |
| RNF-12 | Idioma | Interfaz solo en español |

---

## 6. Interfaces externas

| Interfaz | Uso |
|---|---|
| WhatsApp (`wa.me`) | Botón de contacto con un mensaje inicial |
| Instagram | Enlace al perfil del negocio |
| Enlace de mapas | "Cómo llegar" con las coordenadas del negocio |
| OpenStreetMap + Leaflet | Mapa público y selector de ubicación del dueño |
| API de geolocalización del navegador | Ubicación del visitante, con su permiso |
| Supabase (PostgreSQL y Storage) | Base de datos y fotos en staging y producción |
| Resend | Correos de moderación en producción; en desarrollo se imprimen en la consola (D-73) |
| Render y Vercel | Hosting de la API y de las dos apps web (D-71) |

---

## 7. Stack y arquitectura (resumen)

- **Backend:** Node.js, Express 5, TypeScript, Zod, Prisma.
- **Frontend:** web pública con Next.js (D-27) y panel con Vite, React y React Router (D-32), con Tailwind CSS y Leaflet.
- **Base de datos:** PostgreSQL. Local con Docker en desarrollo y pruebas; Supabase en staging y producción, como base de datos y para las fotos (D-04, D-68).
- **Calidad:** Vitest, Supertest, Postman, Playwright, ESLint, Prettier, GitHub Actions.
- **Contrato:** la API se documenta con OpenAPI y Swagger generados desde los esquemas Zod (`backend/openapi.json`, D-34 y D-57). El detalle de los endpoints está en `docs/api.md`.
- **Arquitectura:** monolito modular con arquitectura en capas (controllers → services → repositories), con inversión de dependencias en los bordes mediante puertos (`shared/ports`) y adaptadores (`infrastructure`).
- Detalle y motivos: ver `docs/decisiones.md`.

---

## 8. Diagramas

### 8.1 Contexto del sistema

```mermaid
flowchart LR
  V([Visitante]) --> W[Web pública]
  C([Vecino]) --> W
  O([Dueño]) --> P[Panel del dueño]
  AD([Administrador]) --> P
  W --> A[API REST]
  P --> A
  A --> DB[(PostgreSQL)]
  A --> S[Almacenamiento de fotos]
  A -.-> E[Correo con Resend]
  W -.-> G[Geolocalización del navegador]
  W -.-> M[Mapa OpenStreetMap]
  W -.-> L[Enlaces a WhatsApp, Instagram y mapas]
```

### 8.2 Casos de uso

```mermaid
flowchart LR
  V([Visitante])
  C([Vecino])
  O([Dueño])
  AD([Administrador])
  subgraph sistema["AcáNomás"]
    UC1("Buscar y filtrar negocios")
    UC2("Ver mapa")
    UC3("Ver ficha")
    UC4("Contactar por WhatsApp o Instagram")
    UC5("Registrarse")
    UC6("Iniciar sesión")
    UC7("Editar ficha")
    UC8("Subir foto")
    UC9("Ubicar negocio en el mapa")
    UC10("Gestionar horarios")
    UC11("Marcar hoy no abro o pausar")
    UC12("Guardar favoritos")
    UC13("Dejar una reseña")
    UC14("Aprobar o rechazar fichas")
  end
  V --> UC1 & UC2 & UC3
  C --> UC1 & UC3 & UC12 & UC13
  AD --> UC14
  UC3 -. incluye .-> UC4
  O --> UC5 & UC6 & UC7 & UC10 & UC11
  UC7 -. incluye .-> UC8 & UC9
```

### 8.3 Actividad: cálculo de "abierto ahora" (RN-01 a RN-04)

```mermaid
flowchart TD
  A([Inicio: negocio, fecha y hora actuales]) --> B[Convertir a la hora local de la localidad]
  B --> C{Está pausado?}
  C -- Sí --> R1([Estado: pausado])
  C -- No --> D{Marcó hoy no abro para la fecha actual?}
  D -- Sí --> R2([Estado: no abre hoy])
  D -- No --> E[Reunir turnos de hoy y turnos de ayer que cruzan la medianoche]
  E --> F{La hora está dentro de algún turno?}
  F -- Sí --> R3([Estado: abierto, informar hora de cierre])
  F -- No --> R4([Estado: cerrado, informar próxima apertura])
```

---

## 9. Fuera de la versión 1.0

Cartel con QR para compartir, métricas para el dueño, ferias y eventos, enlace mágico por email, administración de rubros desde un panel (los rubros se cargan por seed y por el script de datos iniciales), días especiales y feriados en los horarios, changas y oficios, varios negocios por dueño, bot de WhatsApp y búsqueda con IA.

Quedaron dentro de la versión 1.0, aunque el MVP las dejaba afuera: cuentas de vecinos, favoritos, reseñas, varias localidades (D-70), administración con aprobación de fichas y avisos por correo (secciones 3 y 4).

---

## 10. Decisiones pendientes de confirmar

La lista al día, con el valor por defecto y el estado de cada tema, está en **D-20** de [`docs/decisiones.md`](decisiones.md#d-20-decisiones-diferidas). Se mantiene en un solo lugar para que no haya dos versiones distintas.

Estado de los temas que afectaban a este documento:

| Tema | Resultado | Estado |
|---|---|---|
| Aprobación de fichas nuevas | Las fichas nacen `pending` y las aprueba un administrador (RN-08, RF-32 y RF-33) | Resuelta |
| Un dueño con varios negocios | Un negocio activo por dueño (D-65, RN-13) | Resuelta |
| Rubros disponibles | Lista fija cargada por seed y por `db:bootstrap`, sin pantalla de administración | Resuelta para la versión 1.0 |

Ya resueltas: la localidad inicial (Mantilla, Corrientes) y el modelo de datos (D-22). El resto de los temas diferidos, como el logger y TanStack Query, no cambian los requisitos.
