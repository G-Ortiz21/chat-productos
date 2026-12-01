import { AppwriteAuthDataSource } from '@/features/auth/data/datasources/AppwriteAuthDataSource';
import { AuthRepositoryImpl } from '@/features/auth/data/repositories/AuthRepositoryImpl';
import { GetCurrentUser } from '@/features/auth/domain/usecases/GetCurrentUser';
import { ObserveAuthState } from '@/features/auth/domain/usecases/ObserveAuthState';
import { SignIn } from '@/features/auth/domain/usecases/SignIn';
import { SignOut } from '@/features/auth/domain/usecases/SignOut';
import { SignUp } from '@/features/auth/domain/usecases/SignUp';

import { AppwriteChatDataSource } from '@/features/chat/data/datasources/AppwriteChatDataSource';
import { AppwriteProductDataSource } from '@/features/chat/data/datasources/AppwriteProductDataSource';
import { ChatRepositoryImpl } from '@/features/chat/data/repositories/ChatRepositoryImpl';
import { ProductRepositoryImpl } from '@/features/chat/data/repositories/ProductRepositoryImpl';

import { GetProducts } from '@/features/chat/domain/usecases/GetProducts';
import { StartConversation } from '@/features/chat/domain/usecases/StartConversation';
import { GetConversations } from '@/features/chat/domain/usecases/GetConversations';
import { GetMessages } from '@/features/chat/domain/usecases/GetMessages';
import { SubscribeToMessages } from '@/features/chat/domain/usecases/SubscribeToMessages';
import { SendMessage } from '@/features/chat/domain/usecases/SendMessage';

// Único punto que instancia datasources y repositorios.
const authRepository = new AuthRepositoryImpl(new AppwriteAuthDataSource());
const chatDataSource = new AppwriteChatDataSource();
const productDataSource = new AppwriteProductDataSource();
const chatRepository = new ChatRepositoryImpl(chatDataSource);
const productRepository = new ProductRepositoryImpl(productDataSource);

export const container = {
  signIn: new SignIn(authRepository),
  signUp: new SignUp(authRepository),
  signOut: new SignOut(authRepository),
  getCurrentUser: new GetCurrentUser(authRepository),
  observeAuthState: new ObserveAuthState(authRepository),
  // FEATURE: chat
  getProducts: new GetProducts(productRepository),
  startConversation: new StartConversation(chatRepository),
  getConversations: new GetConversations(chatRepository),
  getMessages: new GetMessages(chatRepository),
  subscribeToMessages: new SubscribeToMessages(chatRepository),
  sendMessage: new SendMessage(chatRepository),
};
