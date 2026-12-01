// https://docs.expo.dev/guides/using-eslint/
const { defineConfig } = require('eslint/config');
const expoConfig = require('eslint-config-expo/flat');

// Bloques reutilizables para las reglas de arquitectura.
const backendPaths = [
  { name: 'appwrite', message: 'No se permite importar appwrite desde esta capa.' },
  { name: 'react-native-appwrite', message: 'No se permite importar react-native-appwrite desde esta capa.' },
];

const supabasePatterns = [
  { group: ['@supabase/*'], message: '@supabase/* solo se permite en datasources y en shared/supabase.' },
];

module.exports = defineConfig([
  expoConfig,
  {
    ignores: ['dist/*'],
  },

  // Regla general: supabase está prohibido en todo src salvo datasources y shared/supabase.
  {
    files: ['src/**'],
    ignores: [
      'src/features/*/data/datasources/**',
      'src/shared/supabase/**',
    ],
    rules: {
      'no-restricted-imports': ['error', { patterns: supabasePatterns }],
    },
  },

  // domain/: TypeScript puro, sin frameworks ni otras capas.
  {
    files: ['src/features/*/domain/**'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          paths: [
            { name: 'react', message: 'domain/ es TypeScript puro: no importar react.' },
            { name: 'react-native', message: 'domain/ es TypeScript puro: no importar react-native.' },
            ...backendPaths,
          ],
          patterns: [
            { group: ['expo*'], message: 'domain/ no puede importar expo*.' },
            ...supabasePatterns,
            { group: ['**/data/**'], message: 'domain/ no puede importar desde data/.' },
            { group: ['**/presentation/**'], message: 'domain/ no puede importar desde presentation/.' },
          ],
        },
      ],
    },
  },

  // presentation/: sin SDKs de backend ni acceso a data/.
  {
    files: ['src/features/*/presentation/**'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          paths: [...backendPaths],
          patterns: [
            ...supabasePatterns,
            { group: ['**/data/**'], message: 'presentation/ no puede importar desde data/.' },
          ],
        },
      ],
    },
  },

  // data/ (excepto datasources): sin presentation/ ni supabase directo.
  {
    files: ['src/features/*/data/**'],
    ignores: ['src/features/*/data/datasources/**'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            ...supabasePatterns,
            { group: ['**/presentation/**'], message: 'data/ no puede importar desde presentation/.' },
          ],
        },
      ],
    },
  },

  // datasources: pueden usar el SDK de backend, pero no presentation/.
  {
    files: ['src/features/*/data/datasources/**'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            { group: ['**/presentation/**'], message: 'data/ no puede importar desde presentation/.' },
          ],
        },
      ],
    },
  },

  // Límites entre features: una feature solo puede importar el domain/ de otra.
  // chat/ puede importar auth/domain/ y el useAuth de AuthProvider, nada más de auth/.
  {
    files: ['src/features/chat/**'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              group: ['@/features/auth/data/**'],
              message: 'Una feature solo puede importar el domain/ de otra: chat/ no puede importar desde auth/data/.',
            },
            {
              regex: '^@/features/auth/presentation/(?!hooks/AuthProvider$)',
              message: 'Una feature solo puede importar el domain/ de otra: chat/ no puede importar desde auth/presentation/ (excepto useAuth desde AuthProvider).',
            },
          ],
        },
      ],
    },
  },

  // auth/ no puede importar nada de chat/ (ni siquiera su domain/).
  {
    files: ['src/features/auth/**'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              group: ['@/features/chat/**'],
              message: 'Una feature solo puede importar el domain/ de otra: auth/ no puede importar desde chat/.',
            },
          ],
        },
      ],
    },
  },
]);
