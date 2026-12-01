const fs = require('fs');
const path = require('path');
const ROUTES = 'src/app';
const F = 'src/features';

const files = [
  'AGENTS.md', 'docs/ARCHITECTURE.md', 'supabase/schema.sql',

  // rutas (solo pegamento de Expo Router)
  `${ROUTES}/_layout.tsx`, `${ROUTES}/index.tsx`,
  `${ROUTES}/(auth)/login.tsx`, `${ROUTES}/(auth)/register.tsx`,
  `${ROUTES}/(app)/products.tsx`, `${ROUTES}/(app)/conversations.tsx`,
  `${ROUTES}/(app)/chat/[id].tsx`,

  // core
  'src/shared/di/container.ts', 'src/shared/supabase/client.ts',
  'src/shared/theme/theme.ts', 'src/shared/errors/AppError.ts',

  // auth / domain
  `${F}/auth/domain/entities/AppUser.ts`, `${F}/auth/domain/entities/UserRole.ts`,
  `${F}/auth/domain/repositories/AuthRepository.ts`,
  `${F}/auth/domain/usecases/SignIn.ts`, `${F}/auth/domain/usecases/SignUp.ts`,
  `${F}/auth/domain/usecases/SignOut.ts`, `${F}/auth/domain/usecases/GetCurrentUser.ts`,
  `${F}/auth/domain/usecases/ObserveAuthState.ts`,
  // auth / data
  `${F}/auth/data/datasources/AuthDataSource.ts`,
  `${F}/auth/data/datasources/SupabaseAuthDataSource.ts`,
  `${F}/auth/data/mappers/userMapper.ts`,
  `${F}/auth/data/repositories/AuthRepositoryImpl.ts`,
  // auth / presentation
  `${F}/auth/presentation/hooks/AuthProvider.tsx`,
  `${F}/auth/presentation/screens/LoginScreen.tsx`,
  `${F}/auth/presentation/screens/RegisterScreen.tsx`,
  `${F}/auth/presentation/components/RoleSelector.tsx`,
  `${F}/auth/presentation/components/RoleBadge.tsx`,

  // chat / domain
  `${F}/chat/domain/entities/Product.ts`, `${F}/chat/domain/entities/Conversation.ts`,
  `${F}/chat/domain/entities/Message.ts`,
  `${F}/chat/domain/repositories/ChatRepository.ts`,
  `${F}/chat/domain/repositories/ProductRepository.ts`,
  `${F}/chat/domain/usecases/GetProducts.ts`, `${F}/chat/domain/usecases/StartConversation.ts`,
  `${F}/chat/domain/usecases/GetConversations.ts`, `${F}/chat/domain/usecases/GetMessages.ts`,
  `${F}/chat/domain/usecases/SubscribeToMessages.ts`, `${F}/chat/domain/usecases/SendMessage.ts`,
  // chat / data
  `${F}/chat/data/datasources/ChatDataSource.ts`,
  `${F}/chat/data/datasources/SupabaseChatDataSource.ts`,
  `${F}/chat/data/datasources/ProductDataSource.ts`,
  `${F}/chat/data/datasources/SupabaseProductDataSource.ts`,
  `${F}/chat/data/dto/rows.ts`, `${F}/chat/data/mappers/chatMappers.ts`,
  `${F}/chat/data/repositories/ChatRepositoryImpl.ts`,
  `${F}/chat/data/repositories/ProductRepositoryImpl.ts`,
  // chat / presentation
  `${F}/chat/presentation/hooks/useProducts.ts`, `${F}/chat/presentation/hooks/useConversations.ts`,
  `${F}/chat/presentation/hooks/useMessages.ts`,
  `${F}/chat/presentation/screens/ProductsScreen.tsx`,
  `${F}/chat/presentation/screens/ConversationsScreen.tsx`,
  `${F}/chat/presentation/screens/ChatScreen.tsx`,
  `${F}/chat/presentation/components/ProductCard.tsx`,
  `${F}/chat/presentation/components/ConversationItem.tsx`,
  `${F}/chat/presentation/components/MessageBubble.tsx`,
  `${F}/chat/presentation/components/MessageInput.tsx`,
];

for (const f of files) {
  fs.mkdirSync(path.dirname(f), { recursive: true });
  if (!fs.existsSync(f)) fs.writeFileSync(f, /\.tsx?$/.test(f) ? 'export {};\n' : '');
}
console.log(`${files.length} archivos creados`);