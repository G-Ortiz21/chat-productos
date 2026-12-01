# Auditoría técnica (solo lectura) — chat-productos

Fecha: 2026-11-30 (según entorno)  
Alcance: revisión estática del repositorio, comandos solicitados y análisis de código/docs. No se modificó ningún archivo del proyecto excepto este informe.

---

## 1) Veredicto en 5 líneas
- El repo está en una reestructuración grande (muchos archivos eliminados y muchos sin seguimiento: `src/features`, `src/shared`, `supabase`, `eslint.config.js`, etc.), con solo 1 commit (`fd1cf68 Initial commit`).
- Hay **fugas de secretos en historial**: `.env` fue commiteado en `d070b14` con `EXPO_PUBLIC_SUPABASE_URL` y `EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY`; además `.env` **no está** ignorado en `.gitignore`.
- La capa `domain`/contratos de datos en práctica están razonablemente aisladas (sin imports de React/Native/Expo/Supabase/Appwrite en domain; datasources instanciados solo en `shared/di/container.ts`), pero hay **mismatch real esquema↔DTO↔consulta** en conversaciones y un `as any` en `ChatRepositoryImpl`.
- `src/app/_layout.tsx` contiene lógica de redirección (y `src/app/index.tsx` tiene UI/estilos), lo que **contradice** las reglas declaradas en `AGENTS.md` para `src/app`.
- `docs/ARCHITECTURE.md` está **vacío** y `README.md` es plantilla Expo genérica; ESLint define reglas útiles pero una prueba sintética mostró que un **import relativo `../../data` desde domain no fue bloqueado** por la regla personalizada (sí fue reportado otro error por resolución).

---

## 2) Tabla: Área | Estado | Evidencia (comando o archivo:línea)

| Área | Estado | Evidencia |
|------|--------|-----------|
| `npx tsc --noEmit` | FALLA (1 error) | Salida literal: `src/hooks/use-theme.ts(6,24): error TS2307: Cannot find module '@/constants/theme' or its corresponding type declarations.` (exit code 1) |
| `npx expo lint` | FALLA (2 errores) | Salida literal (resumen): errores en `src/hooks/use-color-scheme.web.ts` (setState en effect) y `src/hooks/use-theme.ts` (módulo `@/constants/theme` no resuelto). 0 warnings reportados en ese run final mostrado. (exit code 1) |
| `git status --short` | ADVERTENCIA / estado sucio | M: `AGENTS.md`, `package.json`, `package-lock.json`, `src/app/_layout.tsx`, `src/app/index.tsx`. D: muchos (assets, `scripts/reset-project.js`, `src/app/explore.tsx`, múltiples bajo `src/components/`, `src/constants/theme.ts`, `src/global.css`). `??`: `.env`, `create-structure.js`, `docs/`, `eslint.config.js`, `src/app/(app)/`, `src/app/(auth)/`, `src/features/`, `src/shared/`, `supabase/`. |
| `git log --oneline -20` | OK (historial corto) | `fd1cf68 Initial commit` |
| `git diff --stat HEAD` | INFO | Resumen extenso (34 archivos cambiados en el diff mostrado: borrados, modificaciones y añadidos no staged como cambios vs HEAD en ese diff mezclado con untracked en listado; ver salida completa en la ejecución). Incluye eliminación masiva de plantilla y adición de estructura `src/features`, `src/shared`, `supabase`, etc. (salida guardada en esta auditoría por ejecución del comando). |
| `git diff HEAD -- tsconfig.json package.json eslint.config.js` | INFO | `tsconfig.json`: sin diff vs HEAD (no modificado según diff). `package.json`: diff añade deps/devDeps (Supabase, AsyncStorage, Paper, linear-gradient, url-polyfill, eslint, etc.). `eslint.config.js`: no aparece como diff vs HEAD porque es **untracked** (`??`) en estado actual. |
| `.gitignore` contiene `.env` | FALLA | `.gitignore` incluye `.env*.local` pero **no** `.env`. Archivo `.env` existe en working tree como untracked (`?? .env`). |
| Secretos en historial (`git log -p --all -S "EXPO_PUBLIC_SUPABASE" -- . ':!*.md'`) | FALLA GRAVE | Commit `d070b14` (“baseline checkpoint”) añadió `.env` con: `EXPO_PUBLIC_SUPABASE_URL=https://nqosxsabsfnemtvusijm.supabase.co` y `EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_CfjBoPdr7WFptX7hUeyPDQ_Qc8O0tP4` (salida literal del log). También añadió `src/shared/supabase/client.ts` leyendo esas variables. |
| `grep -rn "core/" AGENTS.md docs README.md src` | OK (no hallazgos) | Búsquedas con `Select-String`: sin coincidencias en `AGENTS.md`, `README.md`, `docs/*`, `src/*`. |
| Alias `@/*` en tsconfig | OK (con nota) | `tsconfig.json`: `"@/*": ["./src/*"]` y además `"@/assets/*": ["./assets/*"]`. Cumple el prefijo requerido; hay alias extra (no solicitado). |

**Comandos ejecutados (literales relevantes):** `npx tsc --noEmit`, `npx expo lint`, `git status --short`, `git log --oneline -20`, `git diff --stat HEAD`, `git diff HEAD -- tsconfig.json package.json eslint.config.js`, `Select-String` sobre `.gitignore`, búsquedas de `core/`, `git log -p --all -S "EXPO_PUBLIC_SUPABASE" -- . ":!*.md"`.

---

## 3) Regla de dependencia (evidencia con grep / pruebas)

### 3.1 `domain` no importa react/react-native/expo/@supabase/appwrite/data/presentation (ni relativos a data/presentation)
Comando (conceptual): búsquedas `Select-String` en `src/features/**/domain/**/*.{ts,tsx}` por patrones `from 'react'`, `react-native|expo`, `@supabase|appwrite`, y por `../*data`/`presentation`.
- **Sin coincidencias** para React/React Native/Expo explícitos, ni `@supabase`, ni `appwrite`, ni rutas que contengan `data`/`presentation` en imports detectados. (Evidencia: ejecuciones de `Select-String` sobre archivos bajo `*\\domain\\*` sin resultados.)

### 3.2 `presentation` no importa `data/` ni SDKs backend
Búsqueda en `src/features/**/presentation/**/*` por `@/features/.*/data` y por `@supabase|appwrite`: **sin coincidencias**.
- `chat/presentation/*` importa `useAuth` desde `@/features/auth/presentation/hooks/AuthProvider` y tipos/entidades de `auth/domain` (p. ej. `Unsubscribe` vía tipos en algunos flujos no; los hooks/screens de chat importan `useAuth` y también se ven imports cruzados documentados abajo) — **permitido por excepción documentada**.

### 3.3 `data/` (capa data) no importa `presentation/`
Búsqueda en `src/features/**/data/**/*` por `@/features/.*/presentation`: **sin coincidencias**.

### 3.4 `@supabase` solo en `shared/supabase/client.ts` y en `data/datasources/Supabase*.ts` (regla escrita)
Búsqueda global `@supabase` en `src/**/*.ts|tsx`: **solo** `src/shared/supabase/client.ts` (línea con `import { createClient } from '@supabase/supabase-js'`).  
**Nota:** los datasources hacen `import { supabase } from '@/shared/supabase/client'` (no importan el paquete). La regla textual de AGENTS dice “@supabase/supabase-js solo se importa en shared/supabase/client.ts y en data/datasources/Supabase*.ts”; en la implementación actual el paquete se importa **solo** en `shared/supabase/client.ts`. Esto es más restrictivo en la práctica hacia el paquete, pero **no coincide literalmente** con la frase de AGENTS. (Evidencia: `Select-String "@supabase"` → único archivo listado.)

### 3.5 Entre features: `auth` no importa `chat`; `chat` solo importa `auth/domain` y `useAuth` desde `AuthProvider`
- `src/features/auth/**` buscando `@/features/chat`: **sin coincidencias**.
- `src/features/chat/**` buscando `@/features/auth`: coincidencias (resumen):
  - `src/features/chat/data/repositories/ChatRepositoryImpl.ts:5` importa tipo `Unsubscribe` de `@/features/auth/domain/repositories/AuthRepository`
  - `src/features/chat/domain/repositories/ChatRepository.ts:1` importa tipo `Unsubscribe` de `@/features/auth/domain/repositories/AuthRepository`
  - `src/features/chat/domain/usecases/SubscribeToMessages.ts:1` importa tipo `Unsubscribe` de `@/features/auth/domain/repositories/AuthRepository`
  - `src/features/chat/presentation/components/ConversationItem.tsx:3`, `presentation/hooks/useConversations.ts:3`, `useMessages.ts:3`, `presentation/screens/ChatScreen.tsx:12`, `ConversationsScreen.tsx:8`, `ProductsScreen.tsx:10` importan `useAuth` desde `@/features/auth/presentation/hooks/AuthProvider` (**excepción documentada**).
- No se observaron imports de `auth/data` ni de otros módulos `auth/presentation/*` desde `chat` en los resultados listados.

### 3.6 Solo `shared/di/container.ts` instancia datasources y repositorios
Búsqueda `new SupabaseAuthDataSource|new SupabaseChatDataSource|new SupabaseProductDataSource`: solo `src/shared/di/container.ts` (líneas ~22–24).  
Búsqueda `new AuthRepositoryImpl|new ChatRepositoryImpl|new ProductRepositoryImpl`: solo `src/shared/di/container.ts` (líneas ~22, ~25–26). (Evidencia: `Select-String` en `src/**/*.ts(x)`.)

### 3.7 `eslint.config.js` y prueba con código sintético (stdin)
`eslint.config.js` define reglas `no-restricted-imports` para: `src/**` (prohíbe `@supabase/*` salvo ignores), `domain/**`, `presentation/**`, `data/**` (con ignores para datasources en algunos bloques), y reglas entre features (`chat/**` restringe `auth/data/**` y `auth/presentation/*` excepto `hooks/AuthProvider`). **No** hay una regla explícita que prohíba imports relativos `../../data` desde domain más allá de patrones `**/data/**` en algunos bloques; la efectividad depende de cómo ESLint resuelve los patrones.

Pruebas ejecutadas:
1. `echo "import x from '../../data/foo';" | npx eslint --stdin --stdin-filename src/features/auth/domain/test.ts`  
   **Resultado (resumen):** warning `@typescript-eslint/no-unused-vars`, error `Unable to resolve path to module '../../data/foo' (import/no-unresolved)`. **No** se reportó el mensaje personalizado de `no-restricted-imports` por importar desde `data/`. (Evidencia: salida del comando.)
2. `echo "import x from '@/features/auth/data/datasources/AuthDataSource';" | npx eslint --stdin --stdin-filename src/features/chat/domain/test.ts`  
   **Resultado (resumen):** error `no-restricted-imports` con mensaje: “Una feature solo puede importar el domain/ de otra: chat/ no puede importar desde auth/data/…” y warning de variable no usada. (Evidencia: salida del comando.)

**Conclusión:** la regla entre features para `auth/data` desde `chat` **sí** se aplica; un import relativo hacia `data` desde `domain` **no fue bloqueado** por la regla de arquitectura en esa prueba (solo fallo de resolución), lo que es un **hueco potencial** si algún día el path resolviera.

---

## 4) Preparación para migración a Appwrite

- **Tipos Supabase en interfaces/dominio/presentation:** no se encontraron `RealtimeChannel`, `PostgrestError`, `SupabaseClient` en `src/**/*.ts(x)` salvo import del paquete en `src/shared/supabase/client.ts`. En datasources se usan APIs del cliente (`supabase.from`, `supabase.channel`, `onAuthStateChange`, `getSession`) pero **no se exportan tipos del SDK** en interfaces de datasource ni en repos/domain/presentation (p. ej. `AuthDataSource.ts`, `ChatDataSource.ts`, `ProductDataSource.ts`, repos en domain). **Estado:** aparentemente no hay fuga de tipos del SDK hacia domain/presentation (salvo detalles internos de implementación con `ReturnType<typeof supabase.channel>()` en `SupabaseChatDataSource`).  
  Hallazgo menor relacionado: en `SupabaseAuthDataSource.ts` se accede a `session` de callbacks/resultados del SDK sin tipado explícito importado (uso implícito) — no cruza a interfaces públicas.

- **DTOs y mappers:** existen `src/features/chat/data/dto/rows.ts` y mappers `chatMappers.ts`, `userMapper.ts`. Los mappers transforman filas/DTOs a entidades de dominio y **no dependen del SDK** de Supabase (usan tipos propios/DTO). `ChatDataSource.fetchMessages` devuelve `MessageRow[]`; `fetchProducts` devuelve `ProductRow[]`. `AuthDataSource` define `ProfileRow`. **Nota de inconsistencia:** `ChatDataSource.fetchConversations`/`findOrCreateConversation` devuelven `Promise<Conversation[]>`/`Promise<Conversation>` (entidades de dominio) en la interfaz, mientras la implementación construye con `toConversation`; en `ChatRepositoryImpl.getConversations` se hace `fetched.map((row) => toConversation(row as any))` lo que sugiere confusión de capas/contrato. Aun así, los mappers existen y están separados.

- **Errores del backend (Supabase):** el manejo/traducción a `AppError` ocurre principalmente en **RepositoryImpl** (`AuthRepositoryImpl`, `ChatRepositoryImpl`, `ProductRepositoryImpl`) inspeccionando mensajes/códigos en strings/campos. Los datasources lanzan errores crudos del cliente (`throw error`) en la mayoría de casos. No hay una capa central única de mapeo de errores de Postgrest más allá de lo que hacen los repos (búsqueda de strings como “permission denied”, “network”, etc.). **Recomendación de migración:** mover/definir mapeo de errores en capa data (por datasource/cliente) para no mezclar detalles de SDK en repos si se desea más pureza; hoy está “mezclado” entre data throws y repo translate.

- **Simulación de migración a Appwrite (sin implementar): archivos que TENDRÍAN que cambiar**
  - **Casi seguro:** `src/shared/supabase/client.ts` (reemplazar por cliente/config Appwrite), `package.json` / `package-lock.json` (quitar `@supabase/supabase-js`, `react-native-url-polyfill` si solo era por Supabase, revisar `@react-native-async-storage-async-storage` uso con Appwrite según SDK), y toda la implementación en `src/features/auth/data/datasources/SupabaseAuthDataSource.ts`, `src/features/chat/data/datasources/SupabaseChatDataSource.ts`, `src/features/chat/data/datasources/SupabaseProductDataSource.ts` (nuevos datasources Appwrite), y ajustes en `src/shared/di/container.ts` para instanciar los nuevos datasources.
  - **Posibles ajustes:** `src/features/*/data/dto/rows.ts` y mappers si las formas de respuesta cambian; tipos `ProfileRow`/`ConversationRow`/`MessageRow`/`ProductRow` pueden necesitar renombrarse conceptualmente pero el patrón DTO puede mantenerse.
  - **`domain/` y `presentation/`:** en principio **no deberían cambiar** si las interfaces de repos/datasources (contratos) y entidades se mantienen. **Si la lista incluyera `domain/` o `presentation/`**, sería señal de fuga de tipos/concetos del backend o de que los contratos actuales exponen detalles de Supabase (no observado en interfaces revisadas) o de que la lógica de suscripción/realtime está acoplada de forma inseparable al SDK (hoy `useMessages` usa `container.subscribeToMessages.execute(...)` vía caso de uso/repositorio; el detalle realtime está en data) — por tanto lo esperado es que **no** toquen domain/presentation. El único riesgo visible es el `as any` y el desajuste de `ConversationRow`/query que podrían requerir limpieza en data/repo al migrar, no necesariamente cambios obligatorios en domain si se corrige internamente.

---

## 5) Clean Architecture y SOLID (evidencia en código)

- **SRP (Responsabilidad única):** en general **parcialmente cumplido**. Casos de uso pequeños y enfocados (ej. `src/features/auth/domain/usecases/SignIn.ts`, `SignOut.ts`, `src/features/chat/domain/usecases/GetProducts.ts`, `StartConversation.ts`). Repos implementan acceso/transformación por agregado (`AuthRepositoryImpl`, `ChatRepositoryImpl`, `ProductRepositoryImpl`). **Violación/fragilidad:** `ChatRepositoryImpl.getConversations` hace `fetched.map((row) => toConversation(row as any))` mientras el datasource declara devolver `Conversation[]` (ver `ChatDataSource.ts` y `SupabaseChatDataSource.ts`) — mezcla de responsabilidades/contrato confuso (archivo:línea aprox. `src/features/chat/data/repositories/ChatRepositoryImpl.ts:14`).
- **OCP:** uso de interfaces (`AuthRepository`, `ChatRepository`, `ProductRepository`, datasources) permite extensión/cambio de implementación (p. ej. Appwrite) **cumple** en intención; composición en `src/shared/di/container.ts`.
- **LSP:** implementaciones revisadas respetan firmas de interfaces **a nivel estático** (según lectura); no se detectaron overrides rotos obvios.
- **ISP:** interfaces relativamente pequeñas (`AuthRepository` 5 métodos, `ChatRepository` 5, `ProductRepository` 1) **cumple razonablemente**.
- **DIP:** presentation depende de `container` y de tipos de domain; data depende de domain para entidades/tipos de retorno en varios casos y de interfaces propias; domain no depende de capas externas. **Cumple** en la mayoría de los flujos. Excepción de diseño: `SubscribeToMessages` en domain recibe/devuelve `Unsubscribe` definido en `auth/domain/repositories/AuthRepository.ts` (tipo compartido) — es un acoplamiento transversal leve (tipo en auth/domain usado por chat/domain); no es import de implementación pero sí dependencia de otro feature/domain para un tipo utilitario.

**Lógica de negocio escondida:** no se identificó reglas de negocio complejas en domain además de orquestación; validaciones simples están en UI (formularios) y constraints en BD. `useMessages.ts` contiene lógica de sincronización (merge, dedupe, orden) — es **lógica de presentación/estado**, no reglas de negocio de dominio puras; **aceptable** como patrón React, pero si se quisiera “reglas” reutilizables fuera de React habría que moverlas a domain/use cases o servicios puros (hoy no crítico). `ChatRepositoryImpl` hace cast `as any` y mapeo redundante/confuso (`getConversations`) — **indicador de deuda**.

**Entidades:** tipos en `src/features/*/domain/entities/*` usan `readonly` en campos (p. ej. `Product`, `Message`, `Conversation`, `AppUser`) y son estructuras de datos sin lógica de framework — **cumplen** el espíritu de inmutabilidad superficial/documentada; no hay clases con métodos de dominio complejos (diseño tipo DTO/record).

---

## 6) Requisitos del deber (CUMPLE / PARCIAL / NO CUMPLE)

a) **Dos roles (vendedor/cliente) en registro e ingreso, flujo distinto por rol.** **CUMPLE (código).** `RegisterScreen` usa `RoleSelector`, envía `role` en `signUp` (`useAuth.signUp(..., role)`). `UserRole` = `'seller' | 'customer'`. `SupabaseAuthDataSource` pasa `full_name` y `role` en metadata; `schema.sql` trigger lee `raw_user_meta_data ->> 'full_name'/'role'` y CHECK en `profiles.role`. Redirección: `src/app/_layout.tsx` usa `homeHref = user.role === 'seller' ? '/(app)/conversations' : '/(app)/products'`. (Evidencia: `RegisterScreen.tsx`, `AuthDataSource`/`SupabaseAuthDataSource`, `schema.sql`, `app/_layout.tsx`.)

b) **Chat en tiempo real con Supabase Realtime (postgres_changes sobre messages), sobre producto concreto.** **CUMPLE (implementación).** `SupabaseChatDataSource.listenMessages` suscribe canal con `postgres_changes` INSERT en `public.messages`, filtro `conversation_id=eq...`; `schema.sql`: `alter publication supabase_realtime add table public.messages;`. Conversaciones vinculadas a producto (`conversations.product_id`, flujo `startConversation`/`findOrCreateConversation`). (Evidencia: `SupabaseChatDataSource.ts`, `schema.sql`.)

c) **useMessages: suscribe primero, carga historial después, deduplica por id y cancela suscripción al desmontar.** **CUMPLE.** `src/features/chat/presentation/hooks/useMessages.ts`: llama `container.subscribeToMessages.execute(...)` antes de `getMessages.execute(...).then(...)`; `merge` usa `Map` por `id` y ordena por fecha; `return () => { active=false; unsubscribe(); }`. (Archivo: `useMessages.ts`.)

d) **Arquitectura Clean implementada y explicable por capas.** **PARCIAL.** Estructura `features/*/domain|data|presentation` y `shared/di` existe, reglas en AGENTS/eslint en parte; hay inconsistencias (contrato datasource vs repo en conversaciones, `as any`, mezcla de construcción de entidades en datasource para conversaciones mientras repo también intenta mapear) y documentación desactualizada (`docs/ARCHITECTURE.md` vacío, README plantilla). (Evidencia: archivos listados en sección 2 y hallazgos de sección 4/5.)

e) **UX/UI:** estados carga/vacío/error en listas/pantallas con datos **en gran parte CUMPLE** según implementación revisada (`LoadingState`/`ErrorState`/`EmptyState` en Products, Conversations, Chat). AppBar consistente con `RoleBadge` en `(app)/_layout.tsx`. SafeArea via `Screen.tsx` (usa `SafeAreaView`) y `KeyboardAvoidingView` en `ChatScreen`. **ADVERTENCIA:** colores hex sueltos fuera de theme en varios archivos (`#FFFFFF`, `#8B6CFF` en `RoleBadge`, pantallas auth, `MessageBubble`, `MessageInput`, `ProductsScreen`, `shared/ui/BrandMark.tsx`). **ADVERTENCIA/NO VERIFICADO exhaustivo:** búsqueda rápida de anchos fijos grandes no hecha línea a línea en todos los estilos; revisar manualmente pantallas 320–360 px (p. ej. evitar textos sin `numberOfLines` donde aplique) — se observan usos de `numberOfLines` en algunos componentes (ProductCard, ConversationItem) pero no se auditó cada `Text`. Accesibilidad básica: hay `accessibilityLabel` en algunos botones (`AppHeader` back “Volver”, botón logout “Cerrar sesión”, `ErrorState` “Reintentar”, `MessageInput` “Enviar mensaje”) — **PARCIAL** (no verificado en todos los botones/iconos). (Evidencias: rutas citadas en árbol y snippets leídos.)

f) **Segmento 2 video: migración demostrable tocando solo data/datasources, shared/di/container.ts, cliente y package.json.** **PARCIAL/CONDICIONAL.** En teoría sí si contratos se mantienen y no hay fugas (no se ven tipos Supabase en domain/presentation). Riesgos que podrían obligar a toques extra: shape de respuestas Appwrite distinto → ajustar DTOs/mappers y posiblemente `ChatDataSource`/repos (hoy hay inconsistencia en conversaciones); `Realtime` de Appwrite diferente a `postgres_changes` → cambia implementación en `ChatDataSource.listenMessages` y posiblemente la forma de exponer suscripción (interfaz actual recibe callback de `MessageRow` en datasource; repo expone dominio) — requiere cuidado pero suele quedar en data/repos. **No es inevitable tocar domain/presentation** si se encapsula bien; la lista mínima esperada sigue siendo cliente + datasources + container + deps.

---

## 7) Backend (`supabase/schema.sql`, `seed.sql`)

- **Tablas y RLS:** `profiles`, `products`, `conversations`, `messages` tienen `ENABLE ROW LEVEL SECURITY`. GRANTs explícitos: `grant select on public.profiles to authenticated; grant select on public.products to authenticated; grant select, insert on public.conversations to authenticated; grant select, insert on public.messages to authenticated;` — **no hay GRANT a `anon`**. (Evidencia: `supabase/schema.sql`.)
- **Políticas (coherencia con app):**
  - `profiles_select_authenticated`: SELECT para authenticated con `USING (true)`. (La app lee perfil propio tras sesión; permitir leer todos los perfiles facilita nombres en UI — coherente con implementación actual.)
  - `products_select_authenticated`: SELECT público autenticado — coherente con listado.
  - `conversations_select_participants`: SELECT solo si `auth.uid() = customer_id or auth.uid() = seller_id` — coherente.
  - `conversations_insert_customer`: INSERT con `WITH CHECK (auth.uid() = customer_id)` — coherente con “cliente crea conversación”.
  - `messages_select_participants`: SELECT si participante de la conversación — coherente.
  - `messages_insert_sender`: INSERT solo si `auth.uid() = sender_id` y participante — coherente.
- **Realtime:** `alter publication supabase_realtime add table public.messages;` — presente. (Coincide con suscripción en cliente.)
- **Trigger perfiles:** `handle_new_user` inserta `id,email,new.raw_user_meta_data ->> 'full_name', new.raw_user_meta_data ->> 'role'`; trigger `after insert on auth.users`. `SupabaseAuthDataSource.signUp` envía `options.data { full_name, role }` — **nombres coinciden**. `role` tiene CHECK `role in ('seller','customer')` en tabla; el trigger no valida además, pero la BD rechaza valores inválidos — **aceptable**. No se observa mecanismo que impida en BD que un flujo futuro meta otro rol salvo CHECK/trigger controlado; el CHECK limita valores permitidos.
- **Rol y privilegios:** CHECK restringe a `'seller'|'customer'`. Políticas impiden leer/escribir mensajes ajenos (solo participantes). No se permite INSERT de conversaciones si no eres customer (CHECK) — coherente con diseño. **No se detecta** política que permita a un usuario cambiar su propio `role` en `profiles` (no hay policy UPDATE mostrada); por defecto sin policy UPDATE explícita, el rol no es auto-editable vía API con políticas permisivas — **parece razonable**, pero no verificado exhaustivamente contra todos los casos.
- **seed.sql:** cabecera indica reemplazar `<SELLER_UUID>`, pero el INSERT usa UUID fijo `cb53130b-03e1-4f32-adba-0e45b9379224`. No contiene correos/nombres reales obvios más allá de datos de ejemplo de productos/URLs Unsplash. **ADVERTENCIA:** comentario vs contenido contradictorio; no es “placeholder” literal en los valores.
- **Columnas vs DTO/datasources (mismatch detectado):**
  - `ConversationRow` (DTO) espera: `product {id,seller_id,name,image_url}`, `customer_id`, `customer_name`, `seller_name`, `created_at`, `last_message?`, etc. En `SupabaseChatDataSource.fetchConversations` el select es: `*, product:seller_id(id,name,image_url), customer:customer_id(id,name)` (y orden). **No** se obtienen `customer_name`/`seller_name` como campos planos esperados, **no** se obtiene `seller` explícito con nombre salvo quizá indirecto, **no** se calcula `last_message`. `toConversation` usa `row.customer_name ?? ''`, `row.seller_name ?? ''` → en la práctica quedarán vacíos. Además el alias `product:seller_id(...)` es confuso respecto a la intención (parece querer datos del producto/vendedor mezclados). **FALLA funcional probable** (nombres/último mensaje pueden mostrarse mal o vacíos). `MessageRow` coincide con columnas de `messages` usadas. `ProductRow` coincide con `products` seleccionados (`select '*'`).

---

## 8) Calidad general

- **Código muerto/imports sin usar:** lint mostró warnings en el pasado por variables sin usar en algunos archivos modificados antes; tras los últimos ajustes vistos en historial de chat se corrigieron algunos, pero `npx expo lint` actual reporta **errores** en `src/hooks/*` (no en los módulos de features revisados en esta pasada). No se hizo un barrido automático exhaustivo de “unused imports” en todo `src` más allá de lo que reporta lint. **NO VERIFICADO** integralmente.
- **console.log:** búsqueda `console.log` en `src/**/*.ts(x)`: **sin resultados**.
- **TODO/FIXME:** **sin resultados**.
- **`any`:** `src/features/chat/data/repositories/ChatRepositoryImpl.ts:14` (`row as any`), `src/shared/ui/EmptyState.tsx:23` (`icon as any`). Además hay múltiples `as ...` (type assertions) en datasources/mappers que no son `any` (ej. `as ConversationRow[]`).  
- **`@ts-ignore` / `@ts-nocheck` / `eslint-disable`:** **sin resultados**.
- **Dependencias package.json:** se añadieron dependencias clave (Supabase, Paper, AsyncStorage, url-polyfill, linear-gradient, vector-icons). `@expo/ui` sigue en deps (presente antes) — posible residuo/no usado según código actual (**ADVERTENCIA leve**). `react-native-worklets`, `react-native-reanimated` presentes (comunes con Expo) — uso **NO VERIFICADO** en esta auditoría estática profunda. Faltantes obvios no detectados para el stack usado.
- **Manejo de errores:** `RepositoryImpl` traducen errores a `AppError` en la mayoría de operaciones async (Auth, Chat, Products). La UI muestra mensajes en varios casos (snackbars en auth, textos de error en pantallas). **ADVERTENCIA:** algunos errores en `onAuthStateChange` se “silencian” devolviendo `null` en perfil (`AuthRepositoryImpl` hace `catch(() => cb(null))` en el fetch de perfil) — puede ocultar fallos de red/servidor.
- **Nombres/idiomas:** mezcla de inglés en código/entidades y español en textos UI y algunos comentarios — **consistente con AGENTS.md** (“Código y nombres en inglés; textos de la UI en español. Comentarios breves.”). Algunos strings de error en código tienen mojibake en el texto fuente mostrado (ej. “contraseña”, “está”) por codificación en archivos — **problema de encoding en archivos**, no de lógica, pero afecta legibilidad/mantenimiento.

---

## 4 (repetido en índice) — Contradicciones detectadas entre documentos y código

1. **`AGENTS.md`** dice: “src/app: SOLO rutas de Expo Router (import + export default de una pantalla). Sin lógica.” y “Las rutas src/app/**/_layout.tsx solo pueden cambiar en lo visual (encabezados, colores), nunca la lógica de redirección.”  
   **Código:** `src/app/_layout.tsx` contiene `useAuthRedirect` con `useEffect` y `router.replace` (lógica de redirección). `src/app/index.tsx` es una pantalla con `View`, `StyleSheet`, `ActivityIndicator` (no es solo un re-export de un componente de features). (`app/_layout.tsx`, `app/index.tsx`.)

2. **`AGENTS.md`** (sección Dependencias, texto sobre `@supabase/supabase-js`): “solo se importa en shared/supabase/client.ts y en data/datasources/Supabase*.ts”.  
   **Código:** solo `src/shared/supabase/client.ts` importa `@supabase/supabase-js`; los datasources importan desde `@/shared/supabase/client`. (Coincide con la práctica actual pero **no literal** con la frase escrita.)

3. **`docs/ARCHITECTURE.md`**: archivo existe pero está **vacío** (0 bytes). Contradice la expectativa de documentación de arquitectura.

4. **`README.md`**: plantilla por defecto de Expo (menciona `src/app`, reset-project, etc.), no refleja el proyecto “Chat de productos” ni la estructura real descrita en AGENTS.

5. **`supabase/seed.sql`**: comentario dice “Reemplaza <SELLER_UUID>…” pero el INSERT usa un UUID fijo (`cb53130b-...`). Contradicción menor entre instrucción y contenido.

6. **`eslint.config.js`** (mensaje en código): incluye textos con mojibake en comentarios/reglas (ej. “TypeScript puro”), lo que sugiere problemas de codificación/edición; no es contradicción funcional directa pero sí inconsistencia de calidad de fuente.

---

## 5 (repetido) — Verificaciones MANUALES que no puedo hacer

- Ejecutar la app en emulador/dispositivo y verificar flujos: registro (ambos roles), login, redirección por rol, listado de productos, crear/abrir conversación, envío/recepción en tiempo real con dos usuarios.
- Verificar comportamiento de Realtime con `supabase_realtime` en el proyecto Supabase real (publicación activa, RLS correcta en entorno remoto).
- Comprobar visualmente pantallas en 320–360 px (recortes, solapamientos, textos largos) y contraste/accesibilidad con herramientas.
- Validar que las variables de entorno en `.env` del entorno de desarrollo son las correctas y que **no** deben volver a commitearse (rotación de claves si las expuestas en historial se consideran comprometidas).
- Probar `npx expo lint`/`tsc` en el mismo entorno limpio después de decidir qué hacer con archivos untracked (`.env`, `create-structure.js`, `docs/` no deseados, etc.).
- Verificar que `schema.sql`/`seed.sql` aplicados coinciden exactamente con lo desplegado (incluyendo publicación Realtime y políticas).

---

## 6 — Veredicto final: ¿listo para grabar el video?

**No listo tal cual.** Razones principales (orden de prioridad):

1. **Seguridad/historial:** claves de Supabase expuestas en el commit `d070b14` (`.env`). Aunque sean “publishable”, queda registro en git; además `.env` no está en `.gitignore`. Antes de grabar o publicar repo: **rotar/invalidar** credenciales si procede, eliminar del historial de forma controlada (ej. `git filter-repo`/BFG) o usar repo nuevo, y añadir `.env` a `.gitignore`.
2. **Errores de tooling que rompen calidad:** `tsc --noEmit` falla por `src/hooks/use-theme.ts` (módulo `@/constants/theme`); `expo lint` falla por `use-color-scheme.web.ts` y `use-theme.ts`. Estos deben resolverse (o eliminar/reemplazar esos hooks si no se usan) para una demo creíble.
3. **Inconsistencia backend↔código en conversaciones:** `SupabaseChatDataSource.fetchConversations` no trae `customer_name`/`seller_name`/`last_message` como espera `ConversationRow`/`toConversation` (y hay `as any` en repo). Esto puede mostrar datos incorrectos en UI (nombres vacíos). Corregir consulta/mapeo o contrato.
4. **Reglas de proyecto vs código:** `src/app/_layout.tsx` tiene lógica de redirección y `src/app/index.tsx` tiene UI/estilos; ajustar a la regla “rutas finas / _layout solo visual en lo acordado” o actualizar AGENTS si la regla cambió (documentar contradicción).
5. **Documentación:** `docs/ARCHITECTURE.md` vacío y README genérico; para explicar Clean Architecture en video conviene alinear docs o al menos tener notas claras (hoy hay contradicciones).
6. **Estado del repo:** muchos archivos modificados/eliminados y untracked mezclados; para grabar, dejar un estado limpio y reproducible (commits claros) y verificar que `schema.sql`/seed aplican.

Si se corrigen (1)–(3) como mínimo y se deja el repo en estado coherente, el proyecto se acerca más a “grabable”; aún así faltan validaciones manuales de tiempo real y UX en tamaños pequeños.
