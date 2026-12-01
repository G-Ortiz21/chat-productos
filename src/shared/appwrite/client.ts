import { Account, Client, Realtime, TablesDB } from 'react-native-appwrite';

function requiredEnv(name: string, value: string | undefined): string {
  if (!value?.trim()) {
    throw new Error(`Missing required environment variable: ${name}`);
  }

  return value.trim();
}

const endpoint = requiredEnv(
  'EXPO_PUBLIC_APPWRITE_ENDPOINT',
  process.env.EXPO_PUBLIC_APPWRITE_ENDPOINT,
);
const projectId = requiredEnv(
  'EXPO_PUBLIC_APPWRITE_PROJECT_ID',
  process.env.EXPO_PUBLIC_APPWRITE_PROJECT_ID,
);
const platform = requiredEnv(
  'EXPO_PUBLIC_APPWRITE_PLATFORM',
  process.env.EXPO_PUBLIC_APPWRITE_PLATFORM,
);

export const APPWRITE_DATABASE_ID = requiredEnv(
  'EXPO_PUBLIC_APPWRITE_DATABASE_ID',
  process.env.EXPO_PUBLIC_APPWRITE_DATABASE_ID,
);
export const APPWRITE_PROFILES_TABLE_ID = requiredEnv(
  'EXPO_PUBLIC_APPWRITE_PROFILES_TABLE_ID',
  process.env.EXPO_PUBLIC_APPWRITE_PROFILES_TABLE_ID,
);
export const APPWRITE_PRODUCTS_TABLE_ID = requiredEnv(
  'EXPO_PUBLIC_APPWRITE_PRODUCTS_TABLE_ID',
  process.env.EXPO_PUBLIC_APPWRITE_PRODUCTS_TABLE_ID,
);
export const APPWRITE_CONVERSATIONS_TABLE_ID = requiredEnv(
  'EXPO_PUBLIC_APPWRITE_CONVERSATIONS_TABLE_ID',
  process.env.EXPO_PUBLIC_APPWRITE_CONVERSATIONS_TABLE_ID,
);
export const APPWRITE_MESSAGES_TABLE_ID = requiredEnv(
  'EXPO_PUBLIC_APPWRITE_MESSAGES_TABLE_ID',
  process.env.EXPO_PUBLIC_APPWRITE_MESSAGES_TABLE_ID,
);

export const client = new Client()
  .setEndpoint(endpoint)
  .setProject(projectId)
  .setPlatform(platform);

export const account = new Account(client);
export const tablesDB = new TablesDB(client);
export const realtime = new Realtime(client);
