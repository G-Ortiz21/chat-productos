-- Tablas de la aplicación en public.
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text,
  full_name text,
  role text check (role in ('seller', 'customer')),
  created_at timestamptz default now()
);

create table public.products (
  id uuid primary key default gen_random_uuid(),
  seller_id uuid references public.profiles (id),
  name text,
  description text,
  price numeric(10, 2),
  image_url text,
  created_at timestamptz default now()
);

create table public.conversations (
  id uuid primary key default gen_random_uuid(),
  product_id uuid references public.products (id),
  customer_id uuid references public.profiles (id),
  seller_id uuid references public.profiles (id),
  created_at timestamptz default now(),
  unique (product_id, customer_id)
);

create table public.messages (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid references public.conversations (id) on delete cascade,
  sender_id uuid references public.profiles (id),
  content text not null check (length(trim(content)) > 0),
  created_at timestamptz default now()
);

-- Índice para listar mensajes de una conversación en orden cronológico.
create index messages_conversation_created_at_idx
  on public.messages (conversation_id, created_at);

-- Crea el perfil al insertar un usuario en auth.users (security definer).
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, email, full_name, role)
  values (
    new.id,
    new.email,
    new.raw_user_meta_data ->> 'full_name',
    new.raw_user_meta_data ->> 'role'
  );
  return new;
end;
$$;

-- Dispara la creación del perfil tras cada registro.
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Row Level Security activado en todas las tablas.
alter table public.profiles enable row level security;
alter table public.products enable row level security;
alter table public.conversations enable row level security;
alter table public.messages enable row level security;

-- Permisos explícitos de la Data API para el rol authenticated (no anon).
grant select on public.profiles to authenticated;
grant select on public.products to authenticated;
grant select, insert on public.conversations to authenticated;
grant select, insert on public.messages to authenticated;

-- profiles: cualquier usuario autenticado puede leer perfiles (nombres en la UI).
create policy "profiles_select_authenticated"
  on public.profiles
  for select
  to authenticated
  using (true);

-- products: cualquier usuario autenticado puede ver el catálogo.
create policy "products_select_authenticated"
  on public.products
  for select
  to authenticated
  using (true);

-- conversations: solo el cliente o el vendedor de la conversación pueden leerla.
create policy "conversations_select_participants"
  on public.conversations
  for select
  to authenticated
  using (auth.uid () = customer_id or auth.uid () = seller_id);

-- conversations: el usuario solo puede crear conversaciones donde es el cliente.
create policy "conversations_insert_customer"
  on public.conversations
  for insert
  to authenticated
  with check (auth.uid () = customer_id);

-- messages: solo los participantes de la conversación pueden leer los mensajes.
create policy "messages_select_participants"
  on public.messages
  for select
  to authenticated
  using (
    exists (
      select 1
      from public.conversations c
      where c.id = public.messages.conversation_id
        and (auth.uid () = c.customer_id or auth.uid () = c.seller_id)
    )
  );

-- messages: solo se envía desde la propia conversación siendo participante.
create policy "messages_insert_sender"
  on public.messages
  for insert
  to authenticated
  with check (
    auth.uid () = sender_id
    and exists (
      select 1
      from public.conversations c
      where c.id = public.messages.conversation_id
        and (auth.uid () = c.customer_id or auth.uid () = c.seller_id)
    )
  );

-- Habilita Realtime para recibir mensajes nuevos en tiempo real.
alter publication supabase_realtime add table public.messages;
