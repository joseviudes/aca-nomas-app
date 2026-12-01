---
name: historias-en-trello
description: Cómo se trabaja el tablero de Trello de AcáNomás (épicas, historias de usuario, tareas técnicas y sprints). Usar al escribir una historia, tomar o mover una tarjeta, armar un checklist o planificar un sprint.
---

# Trabajo en Trello

## Cómo está organizado

| Concepto | En Trello | Qué es |
|---|---|---|
| **Épica** | Color + código en el título (🟩 EP-01) | Un área de la app, como la ve el usuario. Sirve para planificar y para la demo |
| **Área del código** | Línea "Área del código" en la descripción | Las carpetas que toca la historia: `businesses`, `auth`, `opening-hours`, `web`, `panel`. Dice quién la toma |
| **Historia o grupo** | Una tarjeta por grupo × área (D-60) | Agrupa historias cercanas de una sola área (`[BE]`, `[WEB]`, `[PANEL]`), conservando todos los códigos `US-xx`, descripciones y criterios de aceptación |
| **Tarea técnica** | Un ítem del checklist "Tareas técnicas" | Un trabajo de 1 a 2 días dentro de la historia |
| **Sprint** | Las columnas | Una semana de trabajo |

El avance de una historia se ve como `3/5` en el checklist. Los PR se revisan entre compañeros.

La épica y el área del código no coinciden: una épica puede tocar varias carpetas (EP-01, EP-02 y EP-04 usan `businesses`). Por eso el trabajo se reparte por **área**: cada persona es dueña de un área y toma las historias que la tocan. Quien termina lo suyo toma lo que haga falta de otra área, avisando al dueño.

## Columnas y sprint

`Backlog → Sprint actual → En curso → En revisión → Hecho`

- **Planning (lunes):** el equipo elige qué historias pasan de Backlog a "Sprint actual". Solo las que se pueden terminar en la semana.
- **Durante la semana:** quien toma una historia se la asigna y la pasa a "En curso". Máximo **2 historias en curso por persona**.
- **PR abierto:** la tarjeta pasa a "En revisión".
- **Hecho:** todas las tareas tildadas, criterios cumplidos, con prueba, PR revisado y mergeado.
- **Review (viernes):** se muestra lo terminado. **Retro:** qué salió bien y qué se cambia.
- Lo que no se terminó se decide en el siguiente planning. No se arrastra en silencio.

Si algo te bloquea, avisalo en un comentario de la tarjeta.

## Cómo se escribe una tarjeta (D-60)

Título: `🟧 US-13·14 [BE] Sesión y permisos` (o `🟩 US-05·06 [WEB] Orden y distancia`). Se conservan todos los códigos `US-xx` para el ERS y la rama (`feat/us-13-14-be-owner-session`).

```markdown
**Historias incluidas**
- **US-13:** **Como** dueño **quiero** entrar y salir de mi cuenta **para** acceder a mi panel de forma segura.
- **US-14:** **Como** dueño **quiero** que nadie más pueda modificar mi negocio **para** proteger mi información.

**Épica:** EP-03 Cuentas de dueños · **Depende de:** US-12
**Área del código:** `backend/src/modules/auth`
**Rama sugerida:** `feat/us-13-14-be-owner-session`
**Contrato:** `backend/openapi.json` (`POST /api/auth/login`, `POST /api/auth/logout`, respuestas `401` y `403`).

**Criterios de aceptación**
- **US-13:** Credenciales inválidas devuelven un error genérico; hay límite de intentos; cookie `httpOnly`.
- **US-14:** Sin sesión responde `401`; sobre negocio ajeno responde `403`.

**Tareas:** en el checklist "Tareas técnicas".
```

Un buen criterio de aceptación:
- Se puede comprobar con sí o no.
- Habla de lo que ve o hace el usuario, no de cómo se programa.
- Incluye los casos de error y los bordes, no solo el camino feliz.

Si un grupo supera ~400 líneas de código de producción (sin contar pruebas, fixtures ni archivos generados), se divide en dos tarjetas de la misma área.

## Cómo se escribe una tarea técnica

Un ítem del checklist "Tareas técnicas" de la historia, con el formato `[ÁREA] Título: descripción corta.`

| Área | Es |
|---|---|
| `[BE]` | backend |
| `[DB]` | base de datos |
| `[WEB]` | web pública |
| `[PANEL]` | panel del dueño |
| `[INFRA]` | infraestructura |
| `[QA]` | pruebas |
| `[DOC]` | documentación |

Ejemplo: `[BE] Login que valida las credenciales y emite un JWT en cookie httpOnly.`

La tarea debe dejar claro **qué se entrega**. Si tarda más de 2 días, partirla en dos ítems.

## Orden de trabajo (D-60)

Cada tarjeta pertenece a **una sola área**, con un dueño, una rama y un PR propio (sin ramas compartidas). El `[BE]` y su `[WEB]` o `[PANEL]` se planifican en el **mismo sprint**:

1. `[BE] Contrato`: el dueño de `[BE]` mergea primero un PR mínimo a `develop` con `backend/openapi.json` y los tipos generados (`api-types.generated.ts`, D-57).
2. En paralelo, el `[BE]` implementa endpoints, validaciones y pruebas en su rama; el `[WEB]` o `[PANEL]` puede adelantar UI/componentes en su propia rama usando datos de ejemplo / fixtures tipados contra el contrato.
3. `[WEB]` o `[PANEL] Conectar con la API`: última tarea de la tarjeta de frontend, que conecta contra el endpoint real cuando el `[BE]` está mergeado. **Una tarjeta de frontend no se da por terminada ni pasa a `Hecho` sin el contrato oficial en `backend/openapi.json` (tipos generados en verde) y la conexión real a la API.**

Cada tarjeta tiene **su propio PR** (tope ~400 líneas de código de producción, sin contar pruebas ni archivos generados).

## Reglas

- Las tareas viven **solo en el checklist**. No repetirlas en la descripción de la historia.
- El estado de las tareas se ve **solo en Trello** (D-36). `docs/epicas-e-historias.md` es el plan: cuando la tarjeta ya existe, una tarea nueva o cambiada se edita en Trello y no se copia al documento. El documento se toca solo si cambian la historia o sus criterios.
- Si cambia un criterio de aceptación, avisar al equipo y editar la tarjeta; no cambiarlo en silencio.
- Cada historia lleva la línea **Área del código** (D-40). Al pasarla a "Sprint actual", se asigna a los dueños de esas áreas.
- Historias opcionales (US-07 y US-20): se recortan primero si el plazo se complica.
