# Reglas del proyecto: Chat de productos (Expo + TypeScript + Clean Architecture)

## Estructura
- src/app: SOLO rutas de Expo Router (import + export default de una pantalla). Sin lógica.
- src/features/<feature>/{domain,data,presentation}: arquitectura Clean por feature.
- src/shared: piezas compartidas (supabase/client, di/container, theme, errors).

## Dependencias (regla inviolable: solo hacia adentro)
- domain/: TypeScript puro. PROHIBIDO importar react, react-native, expo, @supabase/*,
  appwrite ni nada de data/ o presentation/.
- data/: puede importar domain/ y SDKs de backend. PROHIBIDO importar presentation/.
- presentation/: puede importar domain/ (tipos) y shared/di/container.
  PROHIBIDO importar data/ o cualquier SDK de backend.
- @supabase/supabase-js solo se importa en shared/supabase/client.ts y en data/datasources/Supabase*.ts.
- - Una feature solo puede importar el domain/ de otra feature.
  ÚNICA EXCEPCIÓN: presentation puede importar `useAuth` desde
  `@/features/auth/presentation/hooks/AuthProvider` para obtener la sesión.
- Solo shared/di/container.ts puede instanciar datasources y repositorios.
- src/shared/ui: componentes de interfaz reutilizables y sin lógica. Solo reciben props.
  PROHIBIDO importar features/, container o @supabase.
- Las rutas src/app/**/_layout.tsx solo pueden cambiar en lo visual (encabezados, colores),
  nunca la lógica de redirección.

## Estilo
- Un caso de uso por archivo: clase con constructor(repo) y método execute(...).
- Entidades: tipos con propiedades readonly, sin lógica de framework.
- Contratos de repositorio: interface en domain. Tiempo real: callback + Unsubscribe.
- Datasources: interface + implementación concreta. Devuelven DTO (snake_case); los mappers
  convierten DTO -> entidad.
- Errores: el RepositoryImpl traduce errores del SDK a AppError.
- UI: React Native Paper con el tema de shared/theme. Sin lógica de negocio en pantallas.
- Código y nombres en inglés; textos de la UI en español. Comentarios breves.
- Imports con alias @/ (apunta a src/).

## Flujo de trabajo
- Haz SOLO lo que pide cada prompt y toca únicamente los archivos indicados.
- No instales paquetes salvo los que el prompt indique.
- Al terminar ejecuta `npx tsc --noEmit` y `npx expo lint` y corrige errores.