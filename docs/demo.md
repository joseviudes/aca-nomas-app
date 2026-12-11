# AcáNomás — Presentación final y guion de la demo

Guion para presentar AcáNomás y mostrarlo en vivo: un recorrido del visitante y otro del dueño, con un plan B si algo falla. Sirve también como lista de verificación para el ensayo del equipo.

## Historial de versiones

| Versión | Fecha | Autor | Cambios |
|---|---|---|---|
| 1.0 | 11/12/2026 | Equipo AcáNomás | Versión inicial: estructura de la presentación, preparación, guion del visitante y del dueño, plan B y lista de ensayo |

## Índice

1. Cómo usar este documento
2. Estructura de la presentación
3. Preparación antes de la demo
4. Guion: el visitante
5. Guion: el dueño y el administrador
6. Si algo falla (plan B)
7. Ensayo con el equipo
8. Pendientes del equipo

---

## 1. Cómo usar este documento

La presentación tiene dos partes: unas diapositivas cortas que cuentan qué es el proyecto, y una **demo en vivo** que lo muestra funcionando. El guion de la demo sigue los mismos pasos que las pruebas de punta a punta (Playwright, D-56), así que cada paso ya está probado.

Los tiempos son una guía. Ajustarlos al tiempo que haya el día de la entrega.

---

## 2. Estructura de la presentación

| # | Diapositiva | Qué decir | Tiempo |
|---|---|---|---|
| 1 | Portada | Nombre, equipo y bootcamp | 0:30 |
| 2 | El problema | Los emprendimientos locales no aparecen en los mapas o figuran con datos viejos, y casi nunca se sabe si están abiertos ahora (ERS 1.3) | 1:00 |
| 3 | La solución | Un directorio de negocios de la localidad: se encuentran, se ve si están **abiertos ahora**, se contactan por WhatsApp o Instagram | 1:00 |
| 4 | Quién lo usa | Visitante y vecino (web pública), dueño (panel) y administrador (moderación) | 0:45 |
| 5 | **Demo en vivo** | Secciones 4 y 5 de este documento | 6:00 a 8:00 |
| 6 | Cómo está hecho | Tres apps (API, web, panel) y una base PostgreSQL. Capas con puertos para lo externo. Contrato OpenAPI generado desde Zod (D-06, D-34, D-57) | 1:30 |
| 7 | Calidad | Pruebas unitarias y de integración (Vitest, Supertest), de punta a punta (Playwright) y CI en cada PR. Una persona revisa cada PR (D-39) | 1:00 |
| 8 | Despliegue | Supabase (base y fotos), Render (API) y Vercel (web y panel), desde `main` (D-71, D-76) | 1:00 |
| 9 | Qué aprendimos y qué sigue | Lo que cada integrante cuente, y las ideas de la sección 9 del ERS (QR, métricas, ferias y eventos) | 1:30 |
| 10 | Preguntas | — | — |

Las diapositivas las arma el equipo con la herramienta que prefiera. Las capturas se pueden sacar de la app corriendo (sección 3) o de [`docs/mockup/capturas/`](mockup/capturas/), que muestran el diseño.

---

## 3. Preparación antes de la demo

Hacerla el día anterior y repetirla una hora antes.

### Datos y cuentas

Con la base local, cargar los datos ficticios (el seed borra y vuelve a cargar todo):

```
docker compose up -d
cd backend
npm run db:seed
npm run dev
```

Y en otras dos terminales, `npm run dev` en `web/` y en `panel/` (ver el [README](../README.md)).

| Para qué | Cuenta | Contraseña |
|---|---|---|
| Administrador | `admin@example.com` | `acanomas123` |
| Dueño con ficha cargada | `owner1@example.com` | `acanomas123` |
| Vecino | `customer1@example.com` | `acanomas123` |

Son datos ficticios del seed. En producción **no** existen: el administrador de producción se crea con `npm run db:bootstrap` (ver [`docs/guia-de-despliegue.md`](guia-de-despliegue.md)).

### Qué dejar abierto

| Pestaña | Dirección en local |
|---|---|
| Web pública | `http://localhost:3001` |
| Panel | `http://localhost:3002` |
| Swagger (opcional, para la parte técnica) | `http://localhost:3000/api/docs` |

Usar una ventana de incógnito para el recorrido del visitante, así no hay sesión de antes.

### Lista de comprobación

- [ ] `http://localhost:3000/api/health` responde `{"status":"ok"}`.
- [ ] El listado de la web muestra negocios y varios figuran como abiertos. **Ojo:** "abierto ahora" depende de la hora real; probar a la hora de la demo. Si es de noche o domingo, ver el plan B.
- [ ] El navegador tiene la ubicación en "preguntar" para poder mostrar "Cerca mío".
- [ ] Las cuentas de la tabla anterior inician sesión.
- [ ] Wi-Fi o datos móviles probados; el mapa de OpenStreetMap necesita internet.
- [ ] Zoom del navegador al 125 % para que se lea desde el fondo.

---

## 4. Guion: el visitante

Duración: unos 3 a 4 minutos. Sin cuenta, en la web (`http://localhost:3001`).

| Paso | Qué hacer | Qué decir |
|---|---|---|
| 1 | Abrir la web. Mostrar el listado | "Un vecino entra y ve los negocios de su localidad. Los abiertos aparecen primero." |
| 2 | Señalar el estado de una tarjeta (abierto o cerrado y hasta qué hora) | "El estado se calcula con el horario del negocio y la hora local. Si está cerrado, dice cuándo abre." |
| 3 | Escribir `pan` en "Qué buscás" | "La búsqueda ignora mayúsculas y tildes (D-55). Queda en la URL, así que se puede compartir." |
| 4 | Borrar la búsqueda y elegir un rubro | "También se filtra por rubro." |
| 5 | Abrir **Filtros** y activar **Solo abiertos ahora** | "Solo lo que puedo visitar ahora mismo." |
| 6 | En **Filtros**, activar **Cerca mío** y aceptar el permiso de ubicación | "Con su permiso, ordena por cercanía y muestra la distancia. La ubicación no sale de su navegador (D-62)." |
| 7 | En **Dónde**, elegir otra localidad | "El directorio ya soporta varias localidades de Corrientes (D-70)." |
| 8 | Abrir el mapa | "Cada pin dice si el negocio está abierto o cerrado." |
| 9 | Abrir la ficha de **Café de la Estación** | "Cada negocio tiene su propia página con enlace compartible." |
| 10 | Mostrar el horario semanal, la foto, los medios de pago y los botones de WhatsApp, Instagram y **Cómo llegar** | "Solo aparecen los canales que el dueño decidió mostrar (RN-06)." |
| 11 | (Opcional) Reducir la ventana a ancho de celular | "Está pensado primero para el celular." |

### Extensión: el vecino con cuenta

Duración: 1 minuto. Se hace después del paso 10.

| Paso | Qué hacer | Qué decir |
|---|---|---|
| 1 | Menú de cuenta → **Iniciar sesión**. En el modal, **Crear cuenta** (o entrar con `customer1@example.com`) | "Registrarse es opcional: solo hace falta para guardar y opinar." |
| 2 | Tocar el corazón de un negocio. Abrir `/guardados` | "Los favoritos quedan guardados en su cuenta." |
| 3 | En una ficha, dejar una reseña de 1 a 5 estrellas con un comentario | "Una reseña por persona y negocio. El promedio influye en el orden del listado, con un puntaje ponderado para que un solo voto no alcance (D-78)." |

---

## 5. Guion: el dueño y el administrador

Duración: unos 4 minutos. En el panel (`http://localhost:3002`).

### El dueño crea su negocio

| Paso | Qué hacer | Qué decir |
|---|---|---|
| 1 | Ir a **/registro** y crear una cuenta nueva de dueño | "Un emprendedor se registra con su correo." |
| 2 | Iniciar sesión. Tocar **Crear mi ficha** | "No necesita saber de tecnología: carga un formulario." |
| 3 | Completar nombre, rubro, localidad, descripción corta (hasta 80 caracteres), WhatsApp, medios de pago. Poner el pin en el mapa | "Elige qué datos de contacto son públicos y marca su ubicación." |
| 4 | Subir una foto | "Acepta JPG, PNG o WebP de hasta 5 MB. Se guarda en Supabase Storage y el tipo se valida por el contenido del archivo (D-68)." |
| 5 | Guardar. Mostrar el aviso **Tu negocio está en revisión** | "La ficha no se publica sola: la revisa un administrador (D-77)." |
| 6 | Ir a **Horarios**. Activar el lunes, cargar los turnos y **Guardar horario** | "Hasta dos turnos por día, sin superposición." |
| 7 | (Opcional) Usar **Copiar a todos los días** | "Cargar la semana toma segundos." |

### El administrador revisa

| Paso | Qué hacer | Qué decir |
|---|---|---|
| 8 | Cerrar sesión. Entrar con `admin@example.com` | "El administrador tiene su propia pantalla en el panel." |
| 9 | En **/admin/solicitudes**, mostrar la ficha pendiente y tocar **Aprobar** | "Al aprobar, el dueño recibe un correo y la ficha se publica." |
| 10 | (Opcional) Mostrar **Rechazar** con un motivo | "Si la rechaza, el dueño ve el motivo y puede corregir la ficha." |

### El dueño ve el resultado

| Paso | Qué hacer | Qué decir |
|---|---|---|
| 11 | Entrar de nuevo como el dueño. Mostrar la tarjeta de estado | "El dueño ve cómo lo ven ahora, con el motivo: abierto, cerrado, no abre hoy o pausado." |
| 12 | Tocar **Hoy no abro** y mostrar el cambio de estado | "Solo vale para hoy: mañana vuelve el horario normal." |
| 13 | Activar **Pausar mi negocio** y mostrar que figura pausado | "Para vacaciones. Un negocio pausado nunca figura abierto." |
| 14 | En otra pestaña, abrir la ficha pública del negocio | "El cambio ya se ve en la web, sin pasos intermedios." |
| 15 | Desactivar **Pausar mi negocio** para reactivarlo | — |

Dar de baja el negocio (baja lógica, D-77) no hace falta mostrarlo: se cuenta si preguntan.

---

## 6. Si algo falla (plan B)

| Problema | Qué hacer |
|---|---|
| La API no responde | Revisar que Docker y `npm run dev` del backend sigan corriendo. Si no se arregla en un minuto, mostrar la ficha y el listado en producción (si ya está desplegado) o pasar al video |
| No hay negocios "abiertos ahora" (es de noche o domingo) | Mostrar la ficha de un negocio cerrado: dice cuándo abre. Cargar un horario del día actual desde el panel y mostrar cómo cambia el estado |
| El navegador no deja usar la ubicación | Mostrar el aviso y el orden por nombre, y contar que con ubicación ordena por cercanía |
| El mapa no carga | Contar que usa OpenStreetMap y necesita internet. Seguir con la ficha |
| Falla el correo en producción | Con el remitente de prueba de Resend solo llega al correo de la cuenta (D-73). Mostrar el aviso en la pantalla y seguir. En local, los correos se imprimen en la consola del backend |
| Falla el registro (límite de intentos) | Entrar con las cuentas del seed |
| Se pierde la conexión | Pasar a un video grabado de la demo |

**Grabar un video de respaldo** de la demo completa (4 a 6 minutos) la víspera, y guardarlo en el celular y en la computadora.

---

## 7. Ensayo con el equipo

Hacer **dos ensayos completos** antes de la entrega, con cronómetro.

- [ ] Primer ensayo: leer el guion paso a paso y marcar lo que no sale.
- [ ] Segundo ensayo: sin leer, con el reparto definido y los tiempos de la sección 2.
- [ ] Cada integrante sabe responder una pregunta sobre su parte (backend, web, panel, base, despliegue o pruebas).
- [ ] Alguien graba el video de respaldo.
- [ ] Se prueba el proyector, el sonido y el cambio de quién presenta.

Preguntas que pueden hacer, con la respuesta:

| Pregunta | Respuesta corta |
|---|---|
| ¿Cómo sabe si está abierto? | `isOpenNow` es una función pura que mira pausa, "hoy no abro" y el horario semanal, en la hora local de la localidad (RN-01, D-12) |
| ¿Y si el negocio cierra después de medianoche? | Un turno cuyo fin es menor o igual al inicio cruza la medianoche (RN-02) |
| ¿Cómo evitan reseñas falsas o manipuladas? | Una reseña por usuario y negocio, el dueño no puede calificar el suyo y el orden usa un puntaje ponderado (D-78) |
| ¿Qué pasa con una ficha inapropiada? | Un administrador la revisa antes de publicarla y puede darla de baja (D-77) |
| ¿Cómo protegen las cuentas? | Contraseñas con bcrypt, cookie `httpOnly`, límite de intentos de login y registro, CORS restringido y RLS en la base (D-10, D-64, D-72) |
| ¿Cómo se prueba? | Vitest, Supertest y Playwright, y la CI corre todo en cada PR (D-56) |
| ¿Dónde está desplegado? | Supabase, Render y Vercel, desde `main` (D-71, D-76) |

---

## 8. Pendientes del equipo

Esto no lo puede completar este documento: lo define el equipo.

| Tema | Quién lo define |
|---|---|
| Quién presenta cada diapositiva y cada tramo de la demo | El equipo |
| Duración real de la presentación | El equipo, según lo que indique la organización |
| URLs de producción de la web, el panel y la API, para mostrarlas en la diapositiva 8 | Quien administra Render y Vercel |
| Capturas de la app para las diapositivas | Cualquiera, con la app corriendo |
| Fecha y hora de los dos ensayos | El equipo |
