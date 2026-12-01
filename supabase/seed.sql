-- Reemplaza <SELLER_UUID> por el UUID de un vendedor registrado (tabla auth.users) antes de ejecutar.
-- Inserta 5 productos de ejemplo para poblar el catálogo.
insert into public.products (seller_id, name, description, price, image_url) values
  ('cb53130b-03e1-4f32-adba-0e45b9379224', 'Café arábica 500 g', 'Café de origen único, tostado medio, notas de chocolate y nuez.', 12.50, 'https://images.unsplash.com/photo-1447933601403-0c6688de566e?w=800&q=80'),
  ('cb53130b-03e1-4f32-adba-0e45b9379224', 'Auriculares inalámbricos', 'Cancelación de ruido activa, 30 horas de batería y estuche incluido.', 59.90, 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800&q=80'),
  ('cb53130b-03e1-4f32-adba-0e45b9379224', 'Mochila urbana 20 L', 'Mochila resistente al agua con compartimento para portátil de 15".', 34.99, 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=800&q=80'),
  ('cb53130b-03e1-4f32-adba-0e45b9379224', 'Reloj clásico de cuero', 'Reloj analógico con correa de cuero genuino y resistencia al agua.', 89.00, 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=800&q=80'),
  ('cb53130b-03e1-4f32-adba-0e45b9379224', 'Tenis para correr', 'Zapatillas ligeras con suela de alta amortiguación para asfalto.', 45.50, 'https://images.unsplash.com/photo-1491553895911-0055eca6402d?w=800&q=80');
