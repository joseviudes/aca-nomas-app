# Guía de despliegue

Pasos para poner AcáNomás en línea con el hosting elegido en D-71: Supabase para la base de datos y las fotos, Render para la API y Vercel para la web y el panel. Esta guía crece a medida que se hace cada paso.

## Historial de versiones

| Versión | Fecha | Autor | Cambios |
|---|---|---|---|
| 0.1 | 09/12/2026 | José | Versión inicial: proyecto de Supabase y migraciones de Prisma |
| 0.2 | 09/12/2026 | José | Suma la sección de RLS (D-72): cómo aplicar la migración y cómo verificar que `anon` y `authenticated` no acceden |
| 0.3 | 09/12/2026 | José | Suma la sección de Supabase Storage (D-68): bucket público, clave secreta y prueba manual de subida, lectura y borrado |
| 0.4 | 09/12/2026 | José | Suma la sección de Resend (D-73): alcance del remitente de prueba, clave con permiso de envío, variables y prueba manual |

## Índice

- [Antes de empezar](#antes-de-empezar)
- [Supabase: la base de datos](#supabase-la-base-de-datos)
  - [Crear el proyecto](#crear-el-proyecto)
  - [Copiar las dos URLs de conexión](#copiar-las-dos-urls-de-conexión)
  - [Aplicar las migraciones](#aplicar-las-migraciones)
  - [Cargar los datos iniciales](#cargar-los-datos-iniciales)
  - [Comprobar que quedó bien](#comprobar-que-quedó-bien)
  - [Activar RLS](#activar-rls)
- [Supabase: las fotos (Storage)](#supabase-las-fotos-storage)
  - [Crear el bucket](#crear-el-bucket)
  - [Copiar la URL y la clave](#copiar-la-url-y-la-clave)
  - [Probar a mano](#probar-a-mano)
- [Resend: los correos](#resend-los-correos)
  - [Qué se puede hacer sin dominio propio](#qué-se-puede-hacer-sin-dominio-propio)
  - [Crear la cuenta y la clave](#crear-la-cuenta-y-la-clave)
  - [Probar a mano](#probar-a-mano-1)
- [Problemas comunes](#problemas-comunes)

## Antes de empezar

El repositorio es público. **Ninguna contraseña, clave o URL de conexión se escribe en un archivo del repositorio**, ni en un commit, un PR o una captura. Los valores reales viven solo en un administrador de contraseñas y en las variables del hosting.

Las variables que usa la API están explicadas en `backend/.env.example`.

## Supabase: la base de datos

Supabase ofrece dos formas de conectarse a la misma base. Cada una sirve para una cosa:

| URL | Para qué se usa | Por qué |
|---|---|---|
| **Pooler** (intermediario de conexiones) | La API en funcionamiento (`DATABASE_URL` en el hosting) | Una API en la nube abre muchas conexiones cortas. El pooler las comparte y evita llenar el límite de la base |
| **Directa** | Aplicar las migraciones desde tu computadora | Las migraciones de Prisma necesitan una conexión completa, y el pooler en modo transacción no la da |

### Crear el proyecto

1. Entrar a [supabase.com](https://supabase.com) y crear una cuenta (o iniciar sesión).
2. Crear una organización si no hay una, en el plan **Free**.
3. **New project** y completar:
   - **Name:** `acanomas-staging`.
   - **Database password:** generar una con el botón del formulario y guardarla en el administrador de contraseñas. Después no se puede volver a ver (solo se puede cambiar).
   - **Region:** una cercana a la región donde vas a crear la API en Render. Conviene que las dos estén en la misma zona (por ejemplo, las dos en Estados Unidos este) para que las consultas sean rápidas.
   - **Postgres version:** **17**, la misma que usa el `docker-compose.yml` (D-04). Si el formulario no deja elegir, usar la versión por defecto y anotar cuál es.
4. Si el formulario muestra opciones de seguridad (por ejemplo, la **Data API**), dejá las que vienen por defecto. La seguridad de las tablas se resuelve en la tarea siguiente (RLS).
5. Esperar a que el proyecto termine de crearse (uno o dos minutos).

### Copiar las dos URLs de conexión

1. En el proyecto, apretar el botón **Connect** de la parte superior.
2. Copiar y guardar en el administrador de contraseñas estas dos cadenas, con `[YOUR-PASSWORD]` reemplazado por la contraseña real:
   - **Transaction pooler** (puerto `6543`): será `DATABASE_URL` de la API.
   - **Direct connection** (puerto `5432`, host `db.<proyecto>.supabase.co`): se usa solo para migrar.
3. Si la contraseña tiene caracteres especiales (`@`, `:`, `/`, `#`, `?`), hay que codificarlos en la URL (`@` pasa a `%40`, por ejemplo). Lo más simple es generar una contraseña solo con letras y números.

**Si la conexión directa no funciona desde tu computadora:** la conexión directa de Supabase usa IPv6, y no todas las redes lo soportan. En ese caso usá el **Session pooler** (puerto `5432`, mismo host que el pooler) para migrar. También acepta migraciones.

### Aplicar las migraciones

Las migraciones se aplican desde tu computadora, apuntando temporalmente a la URL directa. `backend/prisma.config.ts` lee `DATABASE_URL` del entorno y una variable ya definida en la terminal tiene prioridad sobre `backend/.env`, así que **no hace falta tocar `.env`** ni el código.

En PowerShell, desde `backend/`:

```powershell
# Pegar la URL directa (o la del Session pooler) entre las comillas.
$env:DATABASE_URL = "<URL directa>"
npm run db:migrate:deploy
Remove-Item Env:DATABASE_URL
```

La última línea borra la variable de esa terminal para que, por error, no apunte a Supabase la próxima vez que desarrolles.

Debería listar las migraciones de `backend/prisma/migrations/` y terminar con `All migrations have been successfully applied`.

Dos advertencias:

- Usá `db:migrate:deploy`, **nunca** `db:migrate` ni `prisma migrate reset`. Los dos últimos pueden borrar o resetear la base.
- Si el comando falla a la mitad, no edites una migración que ya está en `develop` (D-39). Mirá el error y pedí ayuda al equipo.

### Cargar los datos iniciales

`npm run db:bootstrap` carga las localidades, los rubros y la cuenta administradora. Es seguro de repetir: no borra nada (README, sección de scripts). Hace falta para que la API tenga localidades y para entrar al panel como administrador.

```powershell
$env:DATABASE_URL = "<URL del pooler (puerto 6543) o la directa>"
$env:ADMIN_EMAIL = "<correo del administrador>"
$env:ADMIN_PASSWORD = "<contraseña de al menos 8 caracteres>"
npm run db:bootstrap
Remove-Item Env:DATABASE_URL, Env:ADMIN_EMAIL, Env:ADMIN_PASSWORD
```

El seed con negocios ficticios (`npm run db:seed`) **no** se corre aquí: borra los datos existentes antes de cargar los de ejemplo. Si el equipo quiere negocios ficticios para la demo, se decide aparte.

### Comprobar que quedó bien

En el panel de Supabase, **Table Editor** (o **Database > Tables**):

- Aparecen las tablas del modelo de datos (`users`, `businesses`, `localities`, `categories`, etc.) y la tabla `_prisma_migrations`.
- `_prisma_migrations` tiene una fila por cada carpeta de `backend/prisma/migrations/`, todas con `finished_at` completo.
- Si corriste `db:bootstrap`, `localities` y `categories` tienen filas.

En **SQL Editor** se puede comprobar `unaccent` (la búsqueda de texto la necesita, D-51):

```sql
SELECT unaccent('Café');
```

Debe devolver `Cafe`.

### Activar RLS

**RLS** (Row Level Security, seguridad a nivel de fila) es una función de PostgreSQL que decide qué filas puede ver cada rol. Supabase publica el esquema `public` por una API REST (la **Data API**) que se llama con la clave `anon`, que es pública por diseño. AcáNomás no usa esa API, pero sin RLS cualquiera podría leer o cambiar las tablas con ella. La decisión está en D-72.

Con RLS activo y sin políticas, los roles `anon` y `authenticated` no ven ni cambian ninguna fila. La API de AcáNomás no se afecta: Prisma entra como `postgres`, el dueño de las tablas, y el dueño se salta RLS.

**Qué hace la migración** `backend/prisma/migrations/20261209120000_enable_row_level_security/`:

- Activa RLS en las 9 tablas de `public`, incluida `_prisma_migrations`.
- Quita todos los permisos de tabla y de secuencia a `anon` y `authenticated`, y también los permisos por defecto de las tablas futuras. Es una segunda capa por si alguien agrega una política por error.
- No crea políticas ni toca `service_role` (la API lo usa para las fotos).
- En el PostgreSQL local de Docker no existen `anon` ni `authenticated`: la parte de permisos se salta sola. Se puede correr las veces que haga falta.

**Cómo aplicarla en Supabase.** Con la migración ya en `develop` y tu copia actualizada (`git pull`), el mismo procedimiento de [Aplicar las migraciones](#aplicar-las-migraciones), desde `backend/`:

```powershell
$env:DATABASE_URL = "<URL directa>"
npm run db:migrate:deploy
Remove-Item Env:DATABASE_URL
```

Solo aplica la migración que falta. Debe terminar con `All migrations have been successfully applied`.

**Cómo verificar.** En **SQL Editor** de Supabase, correr cada consulta por separado:

1. RLS activo en todas las tablas. Debe devolver 9 filas, todas con `rls_activo = true`:

   ```sql
   SELECT c.relname AS tabla, c.relrowsecurity AS rls_activo
   FROM pg_class c
   JOIN pg_namespace n ON n.oid = c.relnamespace
   WHERE n.nspname = 'public' AND c.relkind IN ('r', 'p')
   ORDER BY c.relname;
   ```

2. `anon` y `authenticated` sin acceso. Debe devolver las mismas 9 filas, todas con `false` en las cuatro columnas:

   ```sql
   SELECT c.relname AS tabla,
          has_table_privilege('anon', c.oid, 'SELECT') AS anon_lee,
          has_table_privilege('anon', c.oid, 'INSERT') AS anon_escribe,
          has_table_privilege('authenticated', c.oid, 'SELECT') AS auth_lee,
          has_table_privilege('authenticated', c.oid, 'INSERT') AS auth_escribe
   FROM pg_class c
   JOIN pg_namespace n ON n.oid = c.relnamespace
   WHERE n.nspname = 'public' AND c.relkind IN ('r', 'p')
   ORDER BY c.relname;
   ```

3. Sin políticas. Debe devolver 0 filas:

   ```sql
   SELECT tablename, policyname FROM pg_policies WHERE schemaname = 'public';
   ```

Además, en el panel de Supabase, **Advisors > Security Advisor** no debería marcar tablas con RLS desactivado. Puede mostrar avisos informativos de «RLS activo sin políticas»: son intencionales (D-72). Si muestra un aviso por la extensión `unaccent` en el esquema `public`, no afecta a esta tarea; se revisa al verificar la extensión (variables de producción de la API).

**Si desmarcaste «Grant API access to new tables automatically» al crear el proyecto, o no:** no importa para la seguridad. La migración ya quita esos permisos, y la consulta 2 lo comprueba. Si algún día se crean tablas desde el SQL Editor de Supabase, recordá activar RLS en cada una.

**Tablas nuevas en el futuro:** cada migración que cree una tabla debe sumar su línea `ALTER TABLE "<tabla>" ENABLE ROW LEVEL SECURITY;`. La prueba `backend/tests/unit/prisma/migrations-rls.test.ts` falla si falta.

## Supabase: las fotos (Storage)

Las fotos de los negocios se guardan en un bucket de Supabase Storage (D-68). La API sube y borra con una clave secreta; el navegador las lee por la URL pública del bucket, sin clave.

### Crear el bucket

1. En el panel de Supabase, abrí **Storage > New bucket**.
2. Nombre: `business-photos`.
3. Activá **Public bucket**. Las fotos son públicas por diseño (la ficha las muestra a cualquiera).
4. Guardá. No hace falta crear políticas: la API usa la clave secreta y se salta RLS; la lectura pública la da el propio bucket.

### Copiar la URL y la clave

1. **Project URL**: en **Project Settings > Data API** (o en **Connect**). Tiene la forma `https://<proyecto>.supabase.co`.
2. **Clave secreta**: en **Project Settings > API Keys**. Hay dos formatos y la API acepta los dos:
   - **Nueva:** empieza con `sb_secret_`. Es la que Supabase muestra hoy.
   - **Clásica:** la `service_role`, un JWT que empieza con `eyJ`. Puede aparecer en la pestaña de claves legacy.
3. Guardalas en el administrador de contraseñas. La clave es secreta: **nunca** va al repositorio, a un PR, a una captura ni al navegador.

Las variables se cargan en Render al desplegar la API:

| Variable | Valor |
|---|---|
| `STORAGE_DRIVER` | `supabase` |
| `SUPABASE_URL` | La Project URL, sin `/` final |
| `SUPABASE_STORAGE_BUCKET` | `business-photos` |
| `SUPABASE_SERVICE_ROLE_KEY` | La clave secreta (`sb_secret_...` o `eyJ...`) |

### Probar a mano

Esta prueba comprueba el bucket y la clave antes de desplegar. Corré los comandos en PowerShell, sin escribir la clave en ningún archivo. Copiala al portapapeles y leela de ahí:

```powershell
$key = (Get-Clipboard).Trim()
$url = "https://<proyecto>.supabase.co"   # tu Project URL
$key.Length; $key.Substring(0,3)           # verificá solo el largo y el comienzo
```

1. **Subir** un PNG de 1x1 (`x-upsert` permite repetir la prueba):

   ```powershell
   $png = [Convert]::FromBase64String("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==")
   $h = @{ apikey = $key; "x-upsert" = "true" }
   if (-not $key.StartsWith("sb_")) { $h["Authorization"] = "Bearer $key" }
   Invoke-RestMethod "$url/storage/v1/object/business-photos/prueba/prueba.png" -Method Post -Headers $h -ContentType "image/png" -Body $png
   ```

   Devuelve `Key: business-photos/prueba/prueba.png`.
2. **Leer** sin clave. Debe dar `200`:

   ```powershell
   (Invoke-WebRequest "$url/storage/v1/object/public/business-photos/prueba/prueba.png" -Method Head).StatusCode
   ```

3. **Borrar** el archivo de prueba (con los mismos headers del paso 1, sin `x-upsert`) o desde **Storage** en el panel:

   ```powershell
   $h.Remove("x-upsert")
   Invoke-RestMethod "$url/storage/v1/object/business-photos/prueba/prueba.png" -Method Delete -Headers $h
   ```

Al terminar, `Remove-Variable key`.

## Resend: los correos

La API manda dos tipos de correo (D-71 y D-73): un aviso al administrador cuando un dueño envía su negocio a revisión, y un mensaje al dueño cuando el administrador lo aprueba, lo rechaza o lo desactiva. En desarrollo salen por consola; en el despliegue salen por Resend, con su plan gratuito.

### Qué se puede hacer sin dominio propio

El despliegue usa los dominios gratuitos del hosting (`*.vercel.app` y `*.onrender.com`), que no se pueden verificar en Resend porque no controlamos su DNS. Entonces el único remitente posible es el de prueba, `onboarding@resend.dev`, con estas reglas:

- Solo envía al **email con el que se creó la cuenta de Resend**. A cualquier otro destinatario responde `403`.
- Rechaza dominios de ejemplo como `example.com` con un `422`. Por eso `ADMIN_NOTIFICATION_EMAIL` no puede ser el `admin@example.com` de desarrollo.
- Los correos desde `resend.dev` suelen caer en la carpeta de spam.
- El plan gratuito permite 100 correos por día y 3.000 por mes (se confirma en el panel, porque puede cambiar).

Para la demo, esto se resuelve así:

| Cuenta | Email | Recibe |
|---|---|---|
| Administrador (`ADMIN_EMAIL` de `db:bootstrap`) | Cualquiera, no necesita recibir nada | Nada: el aviso lo recibe `ADMIN_NOTIFICATION_EMAIL`, que es independiente |
| Dueño de la demo | El mismo email de la cuenta de Resend | Los correos de aprobación, rechazo y desactivación |
| `ADMIN_NOTIFICATION_EMAIL` | El mismo email de la cuenta de Resend | El aviso de «negocio para revisar» |

Un vecino real que se registre como dueño **no recibe** correos. Para eso haría falta un dominio propio verificado: solo cambiaría `EMAIL_FROM`, sin tocar código.

### Crear la cuenta y la clave

1. Creá la cuenta en [resend.com](https://resend.com). El email de la cuenta es el único destinatario permitido, así que usá el mismo que va a tener el dueño de la demo.
2. Abrí **API Keys > Create API Key**.
3. Nombre: `acanomas-staging`. Permiso: **Sending access** (alcanza para enviar y no permite administrar la cuenta). Dominio: **All domains**.
4. Resend muestra la clave (empieza con `re_`) **una sola vez**. Copiala y guardala en el administrador de contraseñas. **Nunca** va al repositorio, a un PR, a una captura ni al chat.

Las variables se cargan en Render al desplegar la API:

| Variable | Valor |
|---|---|
| `EMAIL_DRIVER` | `resend` |
| `RESEND_API_KEY` | La clave (`re_...`) |
| `EMAIL_FROM` | `AcáNomás <onboarding@resend.dev>` |
| `ADMIN_NOTIFICATION_EMAIL` | El email de la cuenta de Resend |
| `PANEL_URL` | La URL del panel en Vercel, sin `/` final |

Con `EMAIL_DRIVER=resend`, la API no arranca si falta `RESEND_API_KEY` o `EMAIL_FROM`. En producción, `ADMIN_NOTIFICATION_EMAIL` no tiene valor por defecto: si no se define, el aviso al administrador no se envía.

### Probar a mano

Esta prueba comprueba la clave y el remitente antes de desplegar. Corré los comandos en PowerShell, sin escribir la clave en ningún archivo. Copiala al portapapeles y leela de ahí:

```powershell
$key = (Get-Clipboard).Trim()
$key.Length; $key.Substring(0,3)   # verificá solo el largo y el comienzo (debe ser "re_")
```

1. **Enviar a tu propio email.** Debe devolver un `id` y llegar el correo (revisá también spam):

   ```powershell
   $to = Read-Host "Email de tu cuenta de Resend"
   $body = @{
     from    = "AcáNomás <onboarding@resend.dev>"
     to      = @($to)
     subject = "Prueba de Resend"
     text    = "Si lees esto, Resend funciona."
   } | ConvertTo-Json

   try {
     Invoke-RestMethod -Uri "https://api.resend.com/emails" -Method Post `
       -Headers @{ Authorization = "Bearer $key" } `
       -ContentType "application/json; charset=utf-8" `
       -Body ([Text.Encoding]::UTF8.GetBytes($body))
   } catch {
     $_.Exception.Response.StatusCode.value__
     $_.ErrorDetails.Message
   }
   ```

2. **Comprobar la limitación.** Repetí el comando cambiando `$to` por otro email real que no sea el de la cuenta. Debe responder `403` con un mensaje que dice que solo se puede enviar a la dirección propia, y no enviar nada. Ese mensaje incluye el email de la cuenta: **no lo pegues en un PR ni en una captura**.

Al terminar, `Remove-Variable key`.

## Problemas comunes

| Síntoma | Causa probable | Solución |
|---|---|---|
| `Can't reach database server` al migrar con la URL directa | Tu red no soporta IPv6 | Usar la URL del Session pooler (puerto `5432`) |
| `password authentication failed` | Contraseña mal copiada o sin codificar | Revisar los caracteres especiales o restablecer la contraseña en **Project Settings > Database** |
| `self-signed certificate in certificate chain` al arrancar la API con la URL del pooler | El certificado de Supabase no está en la lista de confianza de Node | Probar agregando `?sslmode=no-verify` al final de `DATABASE_URL` en el hosting. Anotarlo en este documento si hizo falta |
| `Tenant or user not found` | El usuario del pooler es `postgres.<proyecto>`, no solo `postgres` | Copiar la URL tal cual la da el botón **Connect** |
| La API deja de conectar después de una semana sin uso | Supabase pausa los proyectos gratuitos inactivos (D-71) | Entrar al panel de Supabase y apretar **Restore project** |
| Prisma avisa que la base no está vacía o pide resetear | La base ya tenía tablas | No resetear. Revisar con el equipo qué tiene la base antes de seguir |
| Las tablas aparecen como "sin RLS" o expuestas | Todavía no se aplicó la migración de RLS (D-72) | Aplicarla como se explica en [Activar RLS](#activar-rls) antes de compartir la dirección de la API |
| Después de activar RLS, la API devuelve listas vacías o errores de permisos | La API se conecta con un usuario que no es `postgres` (sin `BYPASSRLS`) | Usar el usuario del pooler de `postgres` tal cual lo da el botón **Connect** (`postgres.<proyecto>`). No crear políticas para arreglar esto sin hablarlo con el equipo |
| Storage responde `400 Bad Request` con cuerpo vacío al subir o borrar | Una clave `sb_secret_...` enviada en `Authorization: Bearer` (ya corregido en la API, D-68) | Usar una API actualizada. A mano, mandar solo el header `apikey` con esa clave |
| La URL pública de la foto responde `400` o `404` | El bucket no es público, el nombre no coincide con `SUPABASE_STORAGE_BUCKET` o el archivo no existe | Revisar **Public bucket** en Storage y el nombre del bucket |
| Resend responde `403` «You can only send testing emails to your own email address» | El destinatario no es el email de la cuenta de Resend y el remitente es `onboarding@resend.dev` (D-73) | Usar el email de la cuenta, o verificar un dominio propio en Resend y cambiar `EMAIL_FROM` |
| Resend responde `422` «Invalid `to` field» | El destinatario es de un dominio de ejemplo (`example.com`) | Usar un email real. `ADMIN_NOTIFICATION_EMAIL` no puede ser `admin@example.com` |
| Resend responde `401` | La clave está mal copiada o fue borrada | Revisar el largo y que empiece con `re_`. Si hace falta, crear otra en **API Keys** |
| La API responde bien pero el correo no llega | El envío es *best-effort*: si Resend lo rechaza, la API solo registra el error y no falla | Mirar los logs de Render y buscar «No se pudo enviar». Revisar también la carpeta de spam |
