# Mockup — Web pública

Qué muestra cada pantalla de la web pública en el mockup, con el detalle del listado (US-01). Las reglas de uso están en [`docs/diseno.md`](../diseno.md) y el índice de capturas en [`README.md`](README.md).

## Historial de versiones

| Versión | Fecha | Autor | Cambios |
|---|---|---|---|
| 0.1 | 17/11/2026 | Tobias | Versión inicial: pantallas de la web y detalle del listado |
| 0.2 | 17/11/2026 | Tobias | Actualiza los enlaces a las capturas renombradas del listado y de los filtros en celular |
| 0.3 | 21/11/2026 | Tobias | Sección 5: qué arma US-08 en la ficha, qué queda para otras historias y cómo es la página 404 |
| 0.4 | 22/11/2026 | Tobias | US-09 define el texto de estado de la ficha (D-49). Sección 5: qué arma US-09 y en qué se aparta del mockup, incluida la distribución del horario en escritorio |
| 0.5 | 22/11/2026 | Tobias | Sección 1: qué arma US-03 en el filtro por rubro y en qué se aparta del mockup. Sección 4: el panel de filtros no entra en US-03 |
| 0.6 | 22/11/2026 | Tobias | Sección 1: las pestañas de rubros pasan a una segunda fila en lugar de desplazarse de costado; un rubro que no existe se marca como "Todo"; qué pasa si la API no devuelve los rubros |
| 0.7 | 23/11/2026 | Tobias | Sección 1: las pestañas de rubros usan una letra más chica que el mockup, para que desde 640 px siempre entren en dos filas |
| 0.8 | 30/11/2026 | Tobias | Sección 1: qué arma US-02 en el buscador del listado y en qué se aparta del mockup |
| 0.9 | 30/11/2026 | Tobias | Sección 1: cuándo se ve la carga al buscar y qué pasa sin JavaScript (D-54) |
| 0.10 | 30/11/2026 | Tobias | Sección 1: `?rubro=` ya no dice que D-44 está pendiente, porque se aceptó |
| 0.11 | 30/11/2026 | Tobias | Sección 1: sin JavaScript se muestra el aviso de D-54, que se aceptó |
| 0.12 | 30/11/2026 | Tobias | Secciones 1 y 5: qué arma US-11 para la foto del negocio y el marcador por defecto (D-58) |
| 0.13 | 01/12/2026 | Tobias | Sección 1: qué arma US-04 para el filtro "Abierto ahora" y el estado vacío contextual |
| 0.14 | 01/12/2026 | Tobias | Secciones 1 y 2: qué arman US-05 y US-06 para el orden, la distancia y la versión celular del aviso de ubicación (D-61 y D-62) |
| 0.15 | 03/12/2026 | Tobias | Sección 5: qué arman US-10 y US-17 para el bloque de contacto, pagos y entregas en la ficha |
| 0.16 | 05/12/2026 | Equipo | Rediseño visual de inicio y ficha: portada compacta `brand`, barra cohesiva de filtros, tarjetas con elevación/animación sutil, ficha unificada en dos columnas con panel lateral sticky y mini-mapa, y acceso discreto al panel en el pie |
| 0.17 | 05/12/2026 | Equipo | Sección 1 (Variante A): encabezado con `AcáNomás` y acceso al panel, portada centrada con barra doble `Qué buscás \| Dónde` (`HeroSearchBar` + `LocalitySelector`), encabezado único del listado, modal `Filtros` (`BusinessFiltersModal`) en modo borrador, toggle «Cerca mío» con aviso de cobertura (`NearbyCoverageBanner`) y localidad visible en tarjetas |

## Índice

1. Inicio y listado (escritorio y celular)
2. Listado sin ubicación
3. Nada abierto ahora
4. Panel de filtros
5. Ficha del negocio (escritorio y celular)
6. Explorar — Oficios y Eventos (fase 2)

---

## 1. Inicio y listado

![Inicio y listado en escritorio](capturas/inicio-y-listado.jpg)

![Listado en celular](capturas/inicio-y-listado-movil.jpg)

**Partes legibles:** escritorio [1](capturas/inicio-y-listado-1.jpg) (encabezado y portada), [2](capturas/inicio-y-listado-2.jpg) (rubros y primeras tarjetas), [3](capturas/inicio-y-listado-3.jpg) (tarjetas), [4](capturas/inicio-y-listado-4.jpg) (últimas tarjetas, banda para dueños y pie). Celular [1](capturas/inicio-y-listado-movil-1.jpg) (encabezado, buscador y rubros), [2](capturas/inicio-y-listado-movil-2.jpg) (filas), [3](capturas/inicio-y-listado-movil-3.jpg) (última fila y pie).

### Estructura, de arriba hacia abajo

| Bloque | Escritorio | Celular |
|---|---|---|
| Encabezado | "Negocios" y "Mantilla" a la izquierda, logo al centro, "Soy dueño" a la derecha | Logo y "Soy dueño" |
| Portada | Bloque `brand` con "Negocios de tu barrio", el título "¿Qué está abierto ahora, acá nomás?", un texto y el buscador; a la derecha, el carrusel "Abiertos ahora cerca tuyo" con flechas y puntos | "Mantilla", el título "¿Qué está abierto ahora?", el campo de búsqueda y el botón "Buscar" debajo. Sin carrusel |
| Rubros y filtros | Pestañas de rubros (Todo, Panadería, Almacén, Kiosco, Ferretería, Farmacia) con un punto bajo la elegida; a la derecha, "Abierto ahora" y "Filtros". Línea `line` debajo | Pestañas que se desplazan de costado y "Abierto ahora" a todo el ancho. Sin "Filtros" |
| Encabezado del listado | "6 negocios" y "Abiertos primero, después los más cercanos" | "5 negocios" y "Abiertos primero", con una línea `line` debajo |
| Listado | Grilla de tarjetas | Filas |
| Para dueños | Banda `sand` con "Para dueños", "¿Tenés un negocio? Cargá tu ficha." y "Registrar mi negocio" | Dentro del pie `brand` |
| Pie | Bloque `brand` con el logo y "Mantilla, Corrientes" | — |

### Estados que muestra

Los cuatro estados de un negocio (sección 7 de `diseno.md`): **Abierto** (Panadería, Kiosco, Ferretería), **Hoy no abre** (Peluquería), **Pausado** (Verdulería) y **Cerrado** (Heladería). Un negocio sin foto (Ferretería) muestra la inicial sobre `mint` y, en escritorio, "Sin foto". El texto de estado va en negrita cuando el cambio es cercano ("Cierra en 40 min · 21:30", "Abre en 20 min · 15:00").

### La tarjeta y la fila

**Escritorio (tarjeta):**
1. Foto cuadrada con esquinas redondeadas. Sin foto: fondo `mint`, la inicial grande en `brand` y "Sin foto" abajo a la izquierda.
2. Etiqueta de estado arriba a la izquierda, sobre la foto.
3. Nombre (18 px, negrita).
4. Rubro y distancia en `muted` ("Panadería · 350 m").
5. Texto de estado ("Cierra a las 02:00").
6. "Ver ficha →".

**Celular (fila):**
1. Miniatura cuadrada de 92 px a la izquierda (sin foto: la inicial sobre `mint`).
2. A la derecha: nombre (16 px, negrita), rubro y distancia en `muted`, y la etiqueta de estado con un texto corto al lado ("Cierra 02:00", "Vacaciones").
3. Toda la fila es el enlace a la ficha. No hay "Ver ficha".
4. Las filas se separan con una línea `mint`.

### Medidas por ancho

Se arma primero para 390 px y se agranda con los prefijos de Tailwind (sección 9 de `diseno.md`). El mockup usa una grilla automática (`minmax(240px, 1fr)`); la web fija las columnas por ancho:

| Ancho | Prefijo | Distribución |
|---|---|---|
| Desde 0 (se diseña a 390) | sin prefijo | Una columna de filas. Miniatura `size-23` (92 px), separación `gap-3.5` y `py-3.5`, línea `border-mint` debajo |
| 640 px (tablet) | `sm:` | Dos columnas de tarjetas con la foto cuadrada arriba y la etiqueta sobre la foto. Separación `gap-x-6 gap-y-10` (24 y 40 px, como el mockup) |
| 1024 px (escritorio) | `lg:` | Tres columnas |
| 1280 px | `xl:` | Cuatro columnas, hasta `max-w-page` (1120 px) |

### Colores y formas: del mockup a los tokens

| Valor del mockup | Token | Clase | Dónde |
|---|---|---|---|
| `#F4F3E7` | `paper` | `bg-paper` | Fondo de la página |
| `#0E150E` | `ink` | `text-ink` | Texto principal y borde de las etiquetas |
| `#00473C` | `brand` | `text-brand`, `bg-brand` | Inicial y "Sin foto"; botón "Abierto ahora"; portada y pie |
| `#E6FF55` | `accent` | `bg-accent` | Etiqueta "Abierto", botón "Buscar" |
| `#F2B8A0` | `alert` | `bg-alert` | Etiquetas "Hoy no abre" y "Pausado" |
| `#D8E5D6` | `mint` | `bg-mint`, `border-mint` | Fondo de la foto que falta; línea entre filas en celular |
| `#555555` | `muted` | `text-muted` | Rubro y distancia |
| `#8C8C82` | `line` | `border-line` | Línea bajo los rubros y bajo el encabezado del listado en celular |
| Esquina de 20 px (tarjeta) | `rounded-card` (24 px) | `rounded-card` | Foto de la tarjeta. La sección 6 de `diseno.md` admite de 20 a 28 px |
| Esquina de 16 px (miniatura del celular) | sin token propio | `rounded-card` | Miniatura de la fila. No se agrega un token solo para esto |
| Esquina de 20 px (etiqueta) | píldora | `rounded-full` | Etiquetas de estado (sección 6) |

### Qué hace US-01 y qué queda para otras historias

US-01 arma el listado: encabezado del listado con la cantidad, la grilla o las filas, y cada negocio con la inicial, el nombre, el rubro y la etiqueta de estado que devuelve la API.

| Parte del mockup | Historia |
|---|---|
| Buscador de la portada | US-02 |
| Pestañas de rubros y "Filtros" | US-03 |
| "Abierto ahora" | US-04 |
| "Abiertos primero, después los más cercanos" | US-05 |
| Distancia ("· 350 m") | US-06 |
| Mapa (no está en el mockup) | US-07 |
| "Ver ficha" y el enlace de la fila | US-08 |
| Foto del negocio | US-11 (implementada; la subida por el dueño entra en US-19) |
| Texto de estado ("Cierra a las…", "Vuelve mañana…") | Fuera de US-01. HT-01 calcula la hora de cierre o la próxima apertura. US-09 define el texto de la ficha (D-49); el del listado, con el texto corto de la fila, queda para una historia propia |
| Carrusel "Abiertos ahora cerca tuyo" | Sin historia propia: muestra los primeros resultados del listado (sección 2 de `diseno.md`) |

**Paginación:** el mockup no la muestra, pero la API devuelve de a 20 negocios (D-25). Por eso el listado suma "Anterior" y "Siguiente" debajo de la grilla.

### Qué hace US-03

US-03 suma el filtro por rubro arriba del listado: "Todo" y los rubros que devuelve la API (`GET /api/categories`), ordenados por nombre. Elegir uno muestra solo sus negocios y vuelve a la primera página; "Todo" vuelve a `/`.

El rubro va en la URL como `?rubro=` (`/?rubro=panaderia&pagina=2`), en español, como `?pagina=`. Es la opción A de D-44. La web lo traduce a `category` al pedir los datos, y la paginación, "Reintentar" y los estados vacíos lo conservan.

Diferencias con el mockup:

| Mockup | Listado | Por qué |
|---|---|---|
| Celular: pestañas que se desplazan de costado | Desplegable con la etiqueta "Rubro" y las opciones "Todo" y los rubros | Decisión del equipo: a 390 px solo entran tres pestañas y el resto queda escondido. Al elegir una opción, el listado cambia sin otro botón. Sin JavaScript aparece el botón "Ver" |
| Escritorio: cinco rubros en las pestañas | "Todo" y los diez rubros del seed | Se muestran todos los que devuelve la API. No entran en una fila y pasan a la de abajo: con el seed ocupan dos filas desde 640 px. No hay barra de desplazamiento ni rubros escondidos |
| Pestañas con letra de unos 26 px | 18 px desde 640 px, 20 px desde 768 px y 24 px desde 1024 px (`text-lg`, `text-xl` y `text-2xl`) | Con la letra del mockup, a 640 px las pestañas ocuparían tres filas. La letra sigue siendo `font-display` |
| "Filtros" a la derecha de las pestañas | No está | Abre el panel de filtros de la sección 4, que no entra en US-03 |
| Estado vacío de un rubro: no lo muestra | Bloque `mint` con "No hay negocios de este rubro todavía." y el botón "Ver todos", que lleva a `/` | Un rubro puede no tener negocios. Lo mismo se muestra si el enlace trae un rubro que no existe. En ese caso las pestañas y el desplegable marcan "Todo" |

Un `?rubro=` mal escrito (con espacios en el medio, tildes o símbolos) se trata como "Todo", igual que un `?pagina=` inválido vuelve a la primera página: es un enlace mal copiado, no un error para mostrar. Las mayúsculas se pasan a minúsculas, como hace la API.

Si la API no devuelve los rubros, o no hay ninguno cargado, el filtro no se muestra y el listado sigue funcionando. El listado sube y ocupa el lugar del filtro: es un salto que se acepta porque es un caso raro. En la próxima visita se vuelven a pedir.

Un rubro bien escrito que no existe (`/?rubro=heladeria`) se marca como "Todo" en las pestañas y en el desplegable, así las dos vistas dicen lo mismo. En el celular, "Todo" ya está elegido y elegirlo de nuevo no cambia nada: para volver al listado completo está el botón "Ver todos" del estado vacío.

### Qué hace US-02

US-02 suma el buscador arriba del filtro por rubro: un campo con la lupa, el texto de ayuda "Buscá por nombre o lo que vende" y el botón "Buscar". La API busca el texto en el nombre y en la descripción de cada negocio, sin distinguir mayúsculas ni tildes (D-55): "cafe" encuentra "Café del Puerto".

El texto va en la URL como `?q=` (`/?q=pan&rubro=panaderia&pagina=2`), así una búsqueda se puede compartir. Buscar vuelve a la primera página y conserva el rubro; cambiar de rubro o de página conserva la búsqueda. Un `?q=` vacío o de más de 100 caracteres se ignora, igual que un `?rubro=` mal escrito (D-44).

Al buscar desde la primera página, la lista anterior sigue a la vista mientras llega la nueva, sin el esqueleto de carga: el botón "Buscar" se atenúa y el lector de pantalla anuncia "Buscando…". Desde otra página, buscar vuelve a la primera y se ve la carga, igual que al cambiar de página o de rubro. Si se entra directo con `?q=` en la URL, también se ve la carga de siempre.

Sin JavaScript, el listado no se muestra y el campo no conserva el texto ni el rubro de la URL. No es de US-02: le pasa a toda la página desde US-01 y US-03, y D-54 lo resuelve: la web necesita JavaScript y, sin él, muestra arriba de todo el aviso "Para ver los negocios, activá JavaScript en tu navegador."

Diferencias con el mockup:

| Mockup | Listado | Por qué |
|---|---|---|
| El buscador va en la portada `brand`, con "¿Qué está abierto ahora, acá nomás?" | Va bajo el título "Negocios de Mantilla" y arriba de los rubros, sin portada | La portada no entra en US-02: el buscador se suma a la pantalla que ya existe |
| El botón "Buscar" | Busca también al dejar de escribir, después de una pausa de 300 ms | El vecino ve los resultados sin otro paso. "Buscar" busca enseguida, sin esperar la pausa |
| Otro texto de ayuda en el campo | "Buscá por nombre o lo que vende" | La búsqueda mira el nombre y la descripción, no el rubro (RF-02, D-55). El rubro se elige con las pestañas o el desplegable |
| Estado vacío de una búsqueda: no lo muestra | Bloque `mint` con "No encontramos negocios para «…»." y "Borrar la búsqueda". Con rubro, "No encontramos «…» en este rubro." con "Buscar en todos los rubros" y "Borrar la búsqueda" | Una búsqueda puede no tener resultados. Mismo estilo que el estado vacío de un rubro |
| La URL de una búsqueda: no la muestra | `?q=` | Es el nombre que se usa en casi todos los sitios para la búsqueda (D-44) |

### Qué hace US-11

US-11 muestra la foto del negocio (`photoUrl`) en la miniatura de celular y en la tarjeta de escritorio usando `BusinessPhoto` (D-58), recortada con `object-cover` dentro del contenedor redondeado (`rounded-card`). La carga es diferida (`loading="lazy"`) y la imagen lleva `alt=""` porque el enlace de la tarjeta ya se anuncia por el nombre del negocio. Si `photoUrl` es `null` o la imagen falla al cargar, cae al marcador por defecto (`bg-mint`, inicial en `brand` y "Sin foto" desde `sm`).

### Qué hace US-04

US-04 suma el interruptor "Abierto ahora" (`OpenNowToggle`, con `role="switch"` y `aria-checked`) debajo del filtro por rubro: ocupa todo el ancho en celular (`390 px`) y ancho automático desde `sm`, con alto mínimo de 48 px (`h-12 min-h-11`), forma de píldora (`rounded-full`) y sin sombras. El estado abierto proviene siempre de la API (`openNow=true`, D-59); la web nunca recalcula horarios.

El filtro va en la URL como `?abierto=si` (D-44) y se combina con `?q=` y `?rubro=`. Activar o desactivar el interruptor vuelve a la primera página y conserva la búsqueda y el rubro activos; la paginación, los enlaces de rubro, el buscador y "Reintentar" conservan `?abierto=si`. Un valor distinto de `si` (o `sí`) se ignora sin error y cuando está desactivado el parámetro se omite de la URL.

Diferencias con el mockup:

| Mockup | Listado | Por qué |
|---|---|---|
| "Abierto ahora" en la misma fila a la derecha de las pestañas en escritorio | Debajo del filtro por rubro, alineado a la izquierda en escritorio y a todo el ancho en celular | Con los diez rubros del seed en dos filas, ubicarlo debajo evita saltos de altura y mantiene un orden consistente en todos los anchos |
| Sección 3: "Son las 15:40" sobre el estado vacío | No muestra la hora | El estado se calcula en la API según la zona horaria de la localidad; no se lee el reloj del navegador |
| Estado vacío único para "Abierto ahora" | Cuatro variantes contextuales según si se combina con búsqueda y/o rubro, siempre con "Ver todos, aunque estén cerrados" y acciones para limpiar cada filtro | Permite quitar solo "Abierto ahora", solo la búsqueda o solo el rubro sin perder el resto del contexto |

### Qué hace US-05 y US-06

US-05 y US-06 suman el orden por cercanía, la visualización de distancia junto al rubro (`"Panadería · 350 m"`, `"Almacén · 1,2 km"`) y el aviso de ubicación (`LocationBanner`) sobre el listado.

El orden y las distancias se calculan siempre en la API (`GET /api/businesses` con `lat` y `lng`); la web no recalcula distancias. La geolocalización se solicita y recuerda solo en el navegador (`useVisitorLocation`, D-62): las coordenadas nunca se guardan en la URL. El servidor entrega primero el listado ordenado por estado y nombre (`"Abiertos primero, después por nombre"` en escritorio; `"Abiertos primero"` en celular), y cuando el navegador devuelve coordenadas, el cliente vuelve a consultar `GET /api/businesses` enviando `lat` y `lng` junto con la página y los filtros activos (`?rubro=`, `?q=`, `?abierto=si`). Al llegar la respuesta, el encabezado en escritorio cambia a `"Abiertos primero, después los más cercanos"` y cada negocio con distancia muestra `distanceFormatted` (con respaldo de `formatDistance(distanceMeters)`).

Si el visitante niega el permiso, ocurre un error al ubicar o el navegador no soporta geolocalización, se muestra `LocationBanner` sobre el listado y todos los negocios siguen visibles sin distancia. Cuando el permiso fue denegado y el visitante vuelve a presionar `"Usar mi ubicación"`, se muestra una ayuda para habilitarlo desde el ícono junto a la barra de direcciones si el navegador no vuelve a preguntar. Si un negocio no tiene coordenadas cargadas (`distanceMeters` y `distanceFormatted` en `null`), muestra solo su rubro. Si la re-consulta con coordenadas falla, se conserva el listado inicial del servidor sin interrumpir la vista.

### Rediseño visual y acceso de dueños (05/12/2026)

- **Encabezado y pie:** `SiteHeader` queda fijo arriba (`sticky top-0`) con la marca `acánomás` y la píldora discreta `"Mantilla"`. `SiteFooter` suma a la derecha un acceso compacto y discreto para dueños (`"¿Tenés un negocio?"` con los enlaces `"Ingresá al panel"` hacia `${NEXT_PUBLIC_PANEL_URL}/ingresar` y `"Registrate"` hacia `${NEXT_PUBLIC_PANEL_URL}/registro`).
- **Inicio (`/`):** portada compacta `bg-brand text-paper` con el título `"Negocios de Mantilla"`, bajada breve y `BusinessSearch` integrado; debajo, barra de filtros en una sola fila con el desplegable `"Rubro: Todo ▾"` en escritorio (`CategoryTabs`, desplegable nativo en celular), el interruptor `"Abierto ahora"` y `"Limpiar filtros"` cuando hay algún filtro activo. Las tarjetas de escritorio (`BusinessCard`) muestran superficie limpia (`bg-surface`), elevación cálida sutil al pasar el puntero, zoom suave en la foto, flecha animada en `"Ver ficha →"` y entrada escalonada (`motion-safe:animate-fade-up`).

### Portada centrada, selector de localidades y modal `Filtros` (05/12/2026)

- **Encabezado y pie (`SiteHeader` y `SiteFooter`):** el encabezado muestra el wordmark unificado `AcáNomás` y el botón directo `Sumá tu negocio` hacia `${NEXT_PUBLIC_PANEL_URL}/registro`, sin duplicar la localidad. El pie se organiza en tres columnas (marca con propuesta y `Corrientes, Argentina`, sección `Explorar` con `Todos los comercios` y `Abiertos ahora`, y `Para comercios` con `Sumá tu negocio` y acceso discreto `Acceso al panel` hacia `/ingresar`).
- **Portada centrada y barra doble (`HeroSearchBar` + `LocalitySelector`):** presenta una trama SVG sutil de mapa de barrio con pines en `accent`, el indicador `"Horarios en vivo · Contacto directo por WhatsApp"`, el titular centrado `"Encontrá comercios abiertos cerca tuyo"` y una barra doble `Qué buscás | Dónde`. La búsqueda no usa debounce automático, oculta la equis nativa del navegador para mostrar un único botón de borrado y se dispara al presionar `Enter` o el botón lupa `Buscar`. El combobox `Dónde` sincroniza `?locality=`, preselecciona automáticamente la primera coincidencia, admite navegación con `↑`, `↓` y `Enter`, agrupa localidades por provincia e incluye `"Todas las localidades"`, sin chips de localidades sueltos.
- **Encabezado único del listado y modal `Filtros` (`BusinessFiltersModal`):** reúne un título corto (`{N} comercios` o `{N} comercios en {localidad}`) apilado sobre los controles en celular y en fila desde `sm:`, junto a `Filtros` (con contador de filtros activos) y `Lista / Mapa`. El modal trabaja en modo borrador con una grilla de dos columnas de rubros con íconos SVG (`CategoryIcon`), los interruptores `"Solo abiertos ahora"` y `"Ordenar por Cerca mío"` y `Limpiar todo`; aplica los cambios recién al tocar `Ver resultados` con transición suave de carga.
- **Tarjetas, ficha móvil y convivencia con «Cerca mío»:** las tarjetas (`BusinessCard`) usan una superficie blanca unificada en celular y escritorio, y los comercios sin foto (`BusinessPhoto`) muestran el ícono SVG del rubro en lugar del texto `"Sin foto"`. En la ficha (`/negocios/[slug]`), la localidad se muestra junto al rubro (`RUBRO · LOCALIDAD`) y en el pie del mini-mapa, y en celular el bloque de contacto se prioriza antes de pagos y horarios mediante CSS Grid sin duplicar enlaces. «Cerca mío» funciona como toggle ON/OFF real y se apaga automáticamente al elegir una localidad manual; a más de 25 km muestra `NearbyCoverageBanner` con accesos rápidos a las localidades activas.

### Qué no entra en el MVP

Los enlaces del encabezado a Oficios y Eventos ya no están en esta pantalla. El resto de la pantalla entra.

## 2. Listado sin ubicación

![Listado sin ubicación](capturas/sin-ubicacion.jpg)

**Partes legibles:** [1](capturas/sin-ubicacion-1.jpg), [2](capturas/sin-ubicacion-2.jpg), [3](capturas/sin-ubicacion-3.jpg), [4](capturas/sin-ubicacion-4.jpg), [5](capturas/sin-ubicacion-5.jpg).

Es la misma pantalla de inicio cuando el visitante no comparte su ubicación (US-05 y US-06). Cambia:
- El carrusel dice "Abiertos ahora" y las tarjetas del carrusel no llevan distancia.
- Entre los rubros y el listado aparece un aviso `sand` con un ícono de ubicación: "**Activá tu ubicación para ver qué te queda cerca.** Mientras tanto, ves todos los negocios de Mantilla, con los abiertos primero." y el botón "Usar mi ubicación".
- El encabezado del listado dice "Abiertos primero, después por nombre" y las tarjetas cambian de orden.

**Versión celular (390 px):** el aviso `LocationBanner` mantiene el fondo `sand` y el ícono de ubicación junto al texto, apilando el contenido en columna (`flex-col gap-3`) con el botón `"Usar mi ubicación"` debajo a todo el ancho (`w-full`, alto mínimo táctil). Desde `sm` (640 px), el contenido y el botón pasan a una fila alineada (`sm:flex-row sm:items-center sm:justify-between`) con el botón en ancho automático (`sm:w-auto`). Si el navegador no soporta geolocalización, se muestra el texto informativo sin botón de reintento.

## 3. Nada abierto ahora

![Nada abierto ahora](capturas/vacio.jpg)

**Partes legibles:** [1](capturas/vacio-1.jpg), [2](capturas/vacio-2.jpg).

Estado vacío del filtro "Abierto ahora" (US-04).

1. Encabezado.
2. Campo de búsqueda (con "ferretería" escrito) y "Abierto ahora" activo.
3. "Son las 15:40", el título "Nada abierto por ahora." y un texto que invita a probar más tarde o ver todos.
4. Banda `mint` con el botón secundario "Ver todos, aunque estén cerrados".
5. Pie.

"Estos abren en la próxima hora" no entra (sección 2 de `diseno.md`) y ya no está en la pantalla.

## 4. Panel de filtros

![Panel de filtros](capturas/filtros-movil.jpg)

**Partes legibles:** [1](capturas/filtros-movil-1.jpg), [2](capturas/filtros-movil-2.jpg).

Panel con ancho de celular que se abre desde "Filtros" (US-03 y US-04).

1. Título "Filtros" y botón para cerrar.
2. "Estado": casilla "Solo los abiertos ahora" sobre `mint`.
3. "Rubro": píldoras de opción única (Todo, Panadería, Almacén, Farmacia, Rotisería, Kiosco, Ferretería, Verdulería, Peluquería, Cafetería, Bicicletería). La elegida va en `brand`.
4. Abajo, fijos: "Limpiar filtros" y el botón "Ver 4 negocios".

Los filtros de entregas y medios de pago y la elección del orden no entran (sección 2 de `diseno.md`) y ya no están.

**No entra en US-03.** El botón "Ver 4 negocios" necesita contar los resultados antes de aplicar los filtros, y el panel junta el rubro con "Solo los abiertos ahora" de US-04. Mientras tanto, en el celular el rubro se elige con el desplegable de la sección 1.

## 5. Ficha del negocio

![Ficha del negocio en escritorio](capturas/ficha.jpg)

![Ficha en celular](capturas/ficha-movil.jpg)

**Partes legibles:** escritorio [1](capturas/ficha-1.jpg), [2](capturas/ficha-2.jpg), [3](capturas/ficha-3.jpg); celular [1](capturas/ficha-movil-1.jpg), [2](capturas/ficha-movil-2.jpg), [3](capturas/ficha-movil-3.jpg), [4](capturas/ficha-movil-4.jpg).

Historias: US-08 a US-11 y US-17.

| Bloque | Escritorio | Celular |
|---|---|---|
| Encabezado y "Volver al listado" | Igual que el listado | Igual |
| Datos | Bloque `sand` con la foto y la etiqueta de estado, rubro y distancia, nombre, texto de estado y descripción | Igual, a todo el ancho |
| Contacto | Bloque `brand` a la derecha: "Hablá directo con el local", con "Escribir por WhatsApp" (`accent`), "Ver Instagram", "Cómo llegar" y "Copiar el enlace" | "Escribir por WhatsApp" a todo el ancho y debajo tres botones en grilla: Instagram, Cómo llegar y Copiar enlace |
| Horario | Banda `mint` con la semana completa; el día de hoy resaltado en `brand` con "Hoy" | La semana en filas, hoy resaltado |
| Pagos y entregas | Etiquetas (Efectivo, Transferencia, Mercado Pago) y "Hace entregas" resaltada | Igual |
| Pie | Logo y "Mantilla, Corrientes" | Igual |

**Lo que el MVP pide y el mockup no muestra:** la página 404 de una ficha que no existe (US-08). Las partes de la ficha que no entran ("Compartir por WhatsApp", el mapa, "Reclamá la ficha", "Horario confirmado") ya no están.

### Qué hace US-08 y qué queda para otras historias

US-08 arma la ficha en `/negocios/[slug]`: "Volver al listado" y el bloque `sand` con el lugar de la foto, el rubro, el nombre y la descripción. Si el negocio no tiene descripción, no se muestra nada en su lugar.

| Parte del mockup | Historia |
|---|---|
| "Volver al listado", rubro, nombre y descripción | US-08 |
| "Copiar el enlace" | US-08. Mientras no exista el bloque de contacto, va en el bloque de datos, debajo de la descripción |
| Etiqueta de estado, texto de estado y horario de la semana | US-09. Ver abajo |
| Bloque de contacto: WhatsApp, Instagram y "Cómo llegar" | US-10. Al armarlo, "Copiar el enlace" pasa a ese bloque, como en el mockup |
| Foto del negocio | US-11 (implementada; la subida por el dueño entra en US-19). Ver abajo |
| Pagos y entregas | US-17 |
| Distancia | Sin historia: US-06 la pide solo para el listado |

**Página 404:** el mockup no la muestra. Es un bloque `mint` con "Error 404", el título "No encontramos este negocio", un texto corto y el botón "Ver todos los negocios", que lleva al listado. Ver D-46 en `docs/decisiones.md` sobre el código HTTP que devuelve.

### Qué hace US-09

US-09 suma a la ficha la etiqueta de estado, el texto de estado y el horario de la semana. Las reglas del texto y del horario están en D-49 de `docs/decisiones.md`; de dónde salen la zona horaria y la hora, en D-48.

Diferencias con el mockup:

| Mockup | Ficha | Por qué |
|---|---|---|
| Turnos "08–13 y 16:30–21:30" | "08:00 – 13:00 · 17:00 – 21:30" | Todas las horas con minutos, iguales en todos los días |
| "Cierra a las 02:00" pasada la medianoche | "Cierra mañana a las 02:00" | Sin "mañana" se leería como de hoy (D-49) |
| Horario en escritorio: banda `mint` de borde a borde | Bloque `mint` con esquinas redondeadas, dentro del ancho del contenido | Sigue el resto de los bloques de la ficha, que son tarjetas dentro de `max-w-page` |
| "HOY" al final de la fila en escritorio | "HOY" al lado del nombre del día en todos los anchos | Igual que el celular del mockup: una sola distribución para todos los anchos |
| Turnos en columna, alineados a la izquierda, en escritorio | Turnos alineados a la derecha en todos los anchos | Igual que el celular del mockup. Si no entran al lado del día, pasan al renglón de abajo sin desplazarse de costado |

### Qué hace US-11

US-11 muestra la foto del negocio (`photoUrl`) en el bloque principal de la ficha mediante `BusinessPhoto` (D-58), con relación `aspect-4/3`, `object-cover`, `loading="eager"` y `alt="Foto de <nombre>"`. La etiqueta de estado se mantiene superpuesta arriba a la izquierda en todos los anchos. Si `photoUrl` es `null` o falla al cargar, cae al marcador por defecto (`bg-mint`, inicial en `brand` y "Sin foto"). Además, `businessDetailMetadata` incluye la foto en `openGraph.images` cuando existe (D-27).

### Qué hacen US-10 y US-17

US-10 incorpora el bloque de contacto (`BusinessContactCard`, tarjeta `brand`) junto al bloque principal de datos: en celular (`390 px`) se apila debajo en una sola columna y desde `lg:` pasa a dos columnas (`2fr` datos y `1fr` contacto). Reúne el título `"Hablá directo con el local"`, el botón principal `"Escribir por WhatsApp"` (`accent` sobre `brand`) y las acciones secundarias `"Ver Instagram"`, `"Cómo llegar"` y `"Copiar el enlace"` (`border-paper text-paper`). Los enlaces externos se validan por protocolo `https:` y solo se muestran los canales habilitados; `"Copiar el enlace"` permanece siempre visible y traslada aquí el botón que antes vivía en el bloque de datos.

US-17 incorpora la sección `"Pagos y entregas"` (`BusinessPaymentTags`, tarjeta `mint`) debajo del horario, con píldoras para cada medio de pago cargado (`Efectivo`, `Transferencia`, `Tarjeta`, `Mercado Pago`) y la etiqueta destacada `"Hace entregas"` (`bg-brand text-paper`) cuando corresponde. Si el negocio no tiene medios de pago ni ofrece entregas, la sección no se renderiza.

Diferencias con el mockup:

| Mockup | Ficha | Por qué |
|---|---|---|
| Celular: tres botones secundarios en una grilla horizontal (Instagram, Cómo llegar y Copiar enlace) | Acciones secundarias apiladas a todo el ancho (`flex-col gap-2.5`) en todos los anchos | Garantiza etiquetas completas legibles y alto táctil mínimo de 44 px a 390 px y 320 px sin truncar texto ni desplazar de costado |
| Cuatro bloques separados (datos `sand`, contacto `brand`, horario `mint` y pagos `mint`) | Layout de dos columnas desde `lg:` (`minmax(0,1fr)_340px`): a la izquierda una sola superficie cohesiva (`bg-surface`) con foto protagonista, estado en vivo, datos, **Pagos y entregas** y **Horario** separados por divisores internos; a la derecha un panel lateral sticky con `BusinessContactCard` (`tone="sand"`, con íconos) y un mini-mapa de solo lectura (`BusinessLocationMap`) cuando el negocio tiene ubicación cargada | Reduce el ruido visual de cajas sueltas apiladas, mantiene siempre visibles los canales de contacto en escritorio y muestra la ubicación exacta sin agregar campos nuevos a la API |

## 6. Explorar — Oficios y Eventos (fase 2)

**No entran en el MVP** (sección 2 de `diseno.md`). Se describen solo para reconocerlas.

![Explorar — Oficios](capturas/oficios.jpg)

**Oficios** ([1](capturas/oficios-1.jpg), [2](capturas/oficios-2.jpg), [3](capturas/oficios-3.jpg)): portada `mint` "¿Se rompió algo? Alguien del barrio lo arregla." con buscador, pestañas de oficios y "Atiende hoy", y una grilla de tarjetas de personas (iniciales, oficio, zonas, horario de hoy, "WhatsApp" y "Ver perfil").

![Explorar — Eventos](capturas/eventos.jpg)

**Eventos** ([1](capturas/eventos-1.jpg), [2](capturas/eventos-2.jpg), [3](capturas/eventos-3.jpg)): "Qué pasa en el barrio" con selector de fecha (Hoy, Este finde, Este mes), un evento destacado en `brand`, pestañas por tipo y una lista de eventos con la fecha a la izquierda y "Ver más".

Las dos llevan en el encabezado los enlaces a Oficios y Eventos, que la web del MVP no tiene.
