# Configuración de Appwrite Cloud

Guía para reproducir en Appwrite Cloud el catálogo y el chat definidos en `supabase/schema.sql` y `supabase/seed.sql`. En Appwrite, la unidad de datos es una tabla con filas; las columnas, índices y permisos se configuran desde la consola.

> **Importante sobre equivalencia:** Appwrite no ejecuta las políticas RLS de Supabase ni sus restricciones `CHECK`, claves foráneas o triggers SQL. Los permisos por fila pueden restringir lectura y edición, pero no comprueban condiciones entre el usuario autenticado y los valores de una fila nueva. Para conservar esas garantías al aceptar escrituras desde clientes, usa una Function o un servidor de confianza que compruebe la sesión y los datos antes de crear filas. No incluyas una API key de servidor en la aplicación móvil.

## 1. Crear proyecto y registrar Android

1. Entra en [Appwrite Cloud Console](https://cloud.appwrite.io/console), crea un proyecto y asígnale un nombre.
2. En **Add platform**, elige **Android app**. El campo **Package name** debe coincidir exactamente con `expo.android.package` de la configuración de Expo. Este proyecto configura `com.markethome.chatproductos` en `app.json`; registra ese identificador para la app instalada. `name`, `slug` y `scheme` no lo sustituyen. Si cambias el package, actualiza también la plataforma Android en Appwrite:

   ```json
   {
     "expo": {
       "android": {
         "package": "com.markethome.chatproductos"
       }
     }
   }
   ```

   El identificador debe ser idéntico en Expo, Appwrite y `EXPO_PUBLIC_APPWRITE_PLATFORM` al probar una app instalada.
3. **Al probar desde Expo Go en Android:** registra `host.exp.exponent` como Package name de una plataforma Android adicional. **VERIFICAR** que siga siendo el identificador del host de Expo Go para la versión de Expo usada; el quick start de Appwrite indica que se registre el package name de la app, pero no especifica el caso especial de Expo Go. Para una development build o una app instalada, registra el `expo.android.package` propio. La inicialización del SDK debe usar el mismo identificador que se registró.
4. En **Settings** del proyecto, copia el **Project ID**.
5. El endpoint de Cloud tiene esta forma (usa la región asignada a tu proyecto):

   ```text
   https://<REGION>.cloud.appwrite.io/v1
   ```

   No inventes la región: copia el endpoint mostrado para el proyecto. El ejemplo oficial de React Native también configura endpoint, Project ID e identificador de plataforma en el cliente.

Fuentes: [Appwrite React Native quick start](https://appwrite.io/docs/quick-starts/react-native), [referencia de configuración de Expo](https://docs.expo.dev/versions/latest/config/app/).

## 2. Crear base de datos, tablas, columnas e índices

1. En **Databases**, selecciona **Create database** y asigna un nombre, por ejemplo `chat-productos`. Copia su ID.
2. Dentro de la base, crea las tablas `profiles`, `products`, `conversations` y `messages`.
3. Para cada tabla, crea las columnas indicadas abajo. En Appwrite la fila tiene un `$id` propio del sistema; úsalo en lugar de añadir una columna `id`. Para `profiles`, el `$id` de la fila debe ser el ID de la cuenta Appwrite de esa persona. Para las demás tablas se puede generar un ID al crear la fila.
4. Las referencias (`seller_id`, `product_id`, etc.) se describen como `varchar`: este modelo guarda IDs y evita cargar relaciones/joins. No crea una clave foránea ni garantiza que el ID referenciado exista.
5. `Obligatoria` refleja el esquema SQL original. Cuando se indica una recomendación más estricta para que las filas sean utilizables, se señala aparte. No crees una columna de usuario `created_at`: mapea el campo `created_at` del esquema SQL al campo de sistema `$createdAt` de cada fila, que Appwrite genera automáticamente en formato ISO 8601.

Las columnas `varchar`, `text`, `integer`, `float`, `boolean`, `datetime` y `enum`, junto con la opción `required`, están disponibles en TablesDB. Appwrite recomienda indexar los campos consultados y permite índices `key` y `unique`.

### `profiles`

| Columna Appwrite | Tipo | Obligatoria | Correspondencia / notas |
|---|---|---:|---|
| `$id` | ID de fila (sistema) | Sí | Corresponde a `profiles.id`; debe ser el ID de la cuenta Appwrite. |
| `$createdAt` | `datetime` (sistema) | Sí | Appwrite lo genera; corresponde a `created_at` en el DTO. |
| `email` | `email` | No | `email`; el SQL permite `NULL`. |
| `full_name` | `varchar` | No | `full_name`; el SQL permite `NULL`. |
| `role` | `enum` (`seller`, `customer`) | No | `role`; ambas opciones son los valores del `CHECK` SQL. |

### `products`

| Columna Appwrite | Tipo | Obligatoria | Correspondencia / notas |
|---|---|---:|---|
| `$id` | ID de fila (sistema) | Sí | Corresponde a `products.id`; Appwrite genera el ID si no se proporciona uno. |
| `$createdAt` | `datetime` (sistema) | Sí | Appwrite lo genera; corresponde a `created_at` en el DTO. |
| `seller_id` | `varchar` | No | ID de la cuenta/perfil vendedor; nullable en SQL. |
| `name` | `varchar` | No | `name`; nullable en SQL. |
| `description` | `text` | No | `description`; nullable en SQL. |
| `price` | `float` | No | `numeric(10,2)`; Appwrite TablesDB ofrece `float`, no el mismo tipo decimal de precisión fija. **VERIFICAR** precisión y redondeo de importes para la versión de Appwrite elegida. |
| `image_url` | `text` | No | `image_url`; nullable en SQL. |

### `conversations`

| Columna Appwrite | Tipo | Obligatoria | Correspondencia / notas |
|---|---|---:|---|
| `$id` | ID de fila (sistema) | Sí | Corresponde a `conversations.id`. |
| `$createdAt` | `datetime` (sistema) | Sí | Appwrite lo genera; corresponde a `created_at` en el DTO. |
| `product_id` | `varchar` | No* | ID del producto; nullable en SQL. |
| `customer_id` | `varchar` | No* | ID de cuenta del cliente; nullable en SQL. |
| `seller_id` | `varchar` | No* | ID de cuenta del vendedor; nullable en SQL. |
| `customer_name` | `varchar` | Sí (recomendado) | Copia del nombre del cliente para mostrar la conversación sin consultar `profiles`. |
| `seller_name` | `varchar` | Sí (recomendado) | Copia del nombre del vendedor. |
| `product_name` | `varchar` | Sí (recomendado) | Copia del nombre del producto al iniciar el chat. |
| `product_description` | `text` | No | Copia de la descripción; puede no existir en el producto. |
| `product_price` | `float` | Sí (recomendado) | Copia del precio al iniciar el chat. |
| `product_image_url` | `text` | No | Copia de la URL de imagen si existe. |

`*` El SQL permite `NULL` en los tres IDs, pero una conversación operativa debe tener los tres valores. Se pueden marcar como obligatorios en Appwrite para evitar filas incompletas; eso endurece el esquema respecto al SQL. Los campos desnormalizados no están en el SQL original: añádelos para que la pantalla de conversaciones pueda mostrar ambos nombres y la información del producto sin joins. Son snapshots; decide cómo actualizarlos si cambia el perfil o producto. Los marcados como recomendados deben escribirse al crear la conversación.

**Índice:** en la pestaña **Indexes**, crea uno `unique` con los campos `product_id` y `customer_id` (en ese orden) para reflejar `unique (product_id, customer_id)`. Si se mantienen nulos permitidos, **VERIFICAR** que el comportamiento de valores `NULL` del índice único de Appwrite Cloud coincide con el de SQL; marcarlos obligatorios evita esa ambigüedad para nuevas filas.

### `messages`

| Columna Appwrite | Tipo | Obligatoria | Correspondencia / notas |
|---|---|---:|---|
| `$id` | ID de fila (sistema) | Sí | Corresponde a `messages.id`. |
| `$createdAt` | `datetime` (sistema) | Sí | Appwrite lo genera; corresponde a `created_at` en el DTO. |
| `conversation_id` | `varchar` | No* | ID de conversación; nullable en SQL. |
| `sender_id` | `varchar` | No* | ID de cuenta que envía el mensaje; nullable en SQL. |
| `content` | `text` | Sí | Texto no nulo; la condición SQL también rechaza texto vacío o compuesto solo por espacios. **VERIFICAR:** esta condición no queda expresada con la columna `text`; valida el contenido en una Function confiable para aplicarla en servidor. |

`*` Es recomendable exigir ambos IDs en una fila válida, aunque el SQL permite `NULL`. Crea un índice `key` compuesto por `conversation_id` y `$createdAt`. Para mostrar primero los mensajes más recientes, ordena por `$createdAt` descendente; Appwrite requiere que el campo de orden esté indexado. **VERIFICAR** en la consola que se permita el índice compuesto con el campo de sistema en la versión de Cloud elegida.

Fuentes: [Tables: columnas e índices](https://appwrite.io/docs/products/databases/tables), [Databases: crear una base](https://appwrite.io/docs/products/databases/databases), [Rows](https://appwrite.io/docs/products/databases/tablesdb/rows), [Queries: ordenación](https://appwrite.io/docs/products/databases/queries).

## 3. Permisos por tabla y por fila

En cada tabla, abre **Settings → Row security** y habilítalo. Después ve a **Settings → Permissions** y concede los permisos a nivel de tabla a **Users**:

| Tabla | Read | Create | Update | Delete |
|---|---:|---:|---:|---:|
| `profiles` | Users | Users | — | — |
| `products` | Users | — | — | — |
| `conversations` | Users | Users | — | — |
| `messages` | Users | Users | — | — |

No habilites Update/Delete a nivel de tabla. Al crear la fila `profiles`, el cliente añade permisos por fila **Update** y **Delete** solo para `Role.user(<id propio>)`, como requiere el flujo de registro; Read se hereda de la tabla. Para conversaciones y mensajes, crea filas con permisos explícitos de lectura para `Role.users()` y sin Update/Delete, para que el creador no reciba permisos de escritura por defecto.

Esta configuración deja la lectura de `conversations` y `messages` abierta a Users autenticados. El cliente filtra conversaciones por `customer_id` o `seller_id`, y mensajes por `conversation_id`; **ese filtro es una conveniencia de consulta, no una regla de seguridad**. No crees permisos `Role.user(<ID de otro participante>)` desde el cliente: Appwrite solo permite conceder permisos que la sesión actual ya posee. En particular, los mensajes se crean con `Permission.read(Role.users())`, no con permisos individuales para el otro participante.

La lectura global permite la migración actual, pero no equivale a las políticas RLS de participantes de Supabase. Como mejora para producción, mueve las lecturas/escrituras del chat a una Function de servidor que valide al usuario autenticado y los participantes antes de devolver o crear filas. Mantén la API key exclusivamente del lado servidor.

Fuentes: [Database permissions](https://appwrite.io/docs/products/databases/permissions), [Permissions: roles y filas privadas](https://appwrite.io/docs/advanced/security/permissions), [Rows: permisos necesarios para crear y leer](https://appwrite.io/docs/products/databases/tablesdb/rows).

### Realtime para mensajes

Suscríbete desde la app al canal `tablesdb.<DATABASE_ID>.tables.<MESSAGES_TABLE_ID>.rows` (SDK: `Channel.tablesdb(databaseId).table(messagesTableId).row()`). Los suscriptores solo reciben eventos de recursos que tienen permiso para leer. En la versión instalada `react-native-appwrite` 3.5.2, `Channel.tablesdb(...).table(...).row()` está disponible; `Realtime.subscribe()` devuelve una promesa con `unsubscribe()`. Libera la suscripción al salir de la conversación y cancélala también si se desmonta la pantalla antes de que se resuelva la promesa.

Fuentes: [Realtime](https://appwrite.io/docs/apis/realtime), [Realtime channels](https://appwrite.io/docs/apis/realtime/channels), [Realtime subscribe/unsubscribe](https://appwrite.io/docs/apis/realtime/subscribe).

## 4. Crear los cinco productos del seed

En `supabase/seed.sql`, los cinco productos usan el mismo vendedor: UUID `cb53130b-03e1-4f32-adba-0e45b9379224`. El seed no contiene el nombre del vendedor. Ese UUID pertenece a la identidad del backend de origen; **no asumas que existe como usuario en Appwrite**. Primero crea o identifica la cuenta Appwrite del vendedor y su fila `profiles`; utiliza el ID de esa cuenta en `seller_id` para los cinco productos. Si se está migrando el usuario y se conserva deliberadamente el mismo ID, confirma que Appwrite lo acepta y que corresponde realmente a esa cuenta.

Desde **products → Rows → Add row**, crea una fila por producto y rellena `seller_id`, `name`, `description`, `price` e `image_url`. Deja que Appwrite genere `$id` y `$createdAt`. No hay que asignar permisos adicionales de lectura por fila si la tabla ya concede Read a usuarios autenticados.

| Nombre | Descripción | Precio | Imagen |
|---|---|---:|---|
| Café arábica 500 g | Café de origen único, tostado medio, notas de chocolate y nuez. | 12.50 | https://images.unsplash.com/photo-1447933601403-0c6688de566e?w=800&q=80 |
| Auriculares inalámbricos | Cancelación de ruido activa, 30 horas de batería y estuche incluido. | 59.90 | https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800&q=80 |
| Mochila urbana 20 L | Mochila resistente al agua con compartimento para portátil de 15". | 34.99 | https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=800&q=80 |
| Reloj clásico de cuero | Reloj analógico con correa de cuero genuino y resistencia al agua. | 89.00 | https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=800&q=80 |
| Tenis para correr | Zapatillas ligeras con suela de alta amortiguación para asfalto. | 45.50 | https://images.unsplash.com/photo-1491553895911-0055eca6402d?w=800&q=80 |

Fuente de productos, descripciones, precios, imágenes y UUID de origen: [`supabase/seed.sql`](../supabase/seed.sql). La consola permite añadir filas manualmente; consulta [Rows](https://appwrite.io/docs/products/databases/tablesdb/rows).

## 5. Variables de entorno

Añade estas claves a `.env` y a `.env.example`, reemplazando solo los marcadores al configurar el entorno local. No guardes API keys de servidor en variables `EXPO_PUBLIC_*`: Expo las incorpora al bundle público.

```dotenv
EXPO_PUBLIC_APPWRITE_ENDPOINT=https://<REGION>.cloud.appwrite.io/v1
EXPO_PUBLIC_APPWRITE_PROJECT_ID=<PROJECT_ID>
EXPO_PUBLIC_APPWRITE_PLATFORM=<PACKAGE_NAME>
EXPO_PUBLIC_APPWRITE_DATABASE_ID=<DATABASE_ID>
EXPO_PUBLIC_APPWRITE_PROFILES_TABLE_ID=<PROFILES_TABLE_ID>
EXPO_PUBLIC_APPWRITE_PRODUCTS_TABLE_ID=<PRODUCTS_TABLE_ID>
EXPO_PUBLIC_APPWRITE_CONVERSATIONS_TABLE_ID=<CONVERSATIONS_TABLE_ID>
EXPO_PUBLIC_APPWRITE_MESSAGES_TABLE_ID=<MESSAGES_TABLE_ID>
```

Obtén el endpoint y Project ID desde la configuración del proyecto; copia el ID de base de datos y el ID de cada tabla desde la consola. Los placeholders son intencionales y no contienen valores reales.

Fuentes: [Appwrite React Native quick start](https://appwrite.io/docs/quick-starts/react-native), [Databases](https://appwrite.io/docs/products/databases/databases), [Tables](https://appwrite.io/docs/products/databases/tables).
