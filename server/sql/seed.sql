-- Seed data for Computer Essentials
-- Run after schema.sql

insert into profiles (id, email, full_name, role, provider)
values
  ('demo-user', 'user@example.com', 'Demo User', 'user', 'demo'),
  ('demo-admin', 'admin@example.com', 'Demo Admin', 'admin', 'demo')
on duplicate key update
  email = values(email),
  full_name = values(full_name),
  role = values(role),
  provider = values(provider),
  updated_at = current_timestamp;

insert into categories (id, name)
values
  ('cat-keyboards', 'Keyboards'),
  ('cat-mice', 'Mice'),
  ('cat-webcams', 'Webcams'),
  ('cat-audio', 'Audio'),
  ('cat-monitors', 'Monitors'),
  ('cat-accessories', 'Accessories')
on duplicate key update
  name = values(name),
  updated_at = current_timestamp;

insert into products (id, sku, name, price_cents, rating, blurb, tags, image_url, category_id)
values
  ('prod-kb-01', 'kb-01', 'Mechanical Keyboard (TKL)', 6999, 4.70, 'Tactile switches, solid feel, compact layout.', json_array('tkl','usb-c','rgb'), null, 'cat-keyboards'),
  ('prod-ms-01', 'ms-01', 'Wireless Mouse', 2999, 4.50, 'Comfortable shape with smooth tracking.', json_array('wireless','battery'), null, 'cat-mice'),
  ('prod-hd-01', 'hd-01', '1080p Webcam', 3999, 4.40, 'Clear video for meetings and classes.', json_array('1080p','usb'), null, 'cat-webcams'),
  ('prod-hs-01', 'hs-01', 'USB Headset', 4599, 4.30, 'Crisp voice and comfy ear pads.', json_array('mic','usb'), null, 'cat-audio'),
  ('prod-mn-01', 'mn-01', '24 inch IPS Monitor', 12999, 4.60, 'Sharp colors and wide viewing angles.', json_array('ips','1080p'), null, 'cat-monitors'),
  ('prod-usbh-01', 'usbh-01', 'USB-C Hub (7-in-1)', 3499, 4.20, 'HDMI + USB-A + card reader in one.', json_array('usb-c','hdmi'), null, 'cat-accessories')
on duplicate key update
  sku = values(sku),
  name = values(name),
  price_cents = values(price_cents),
  rating = values(rating),
  blurb = values(blurb),
  tags = values(tags),
  image_url = values(image_url),
  category_id = values(category_id),
  updated_at = current_timestamp;

insert into orders (id, user_id, status, subtotal_cents, shipping_cents, tax_cents, total_cents)
values
  ('ord-seed-001', 'demo-user', 'processing', 9998, 799, 800, 11597)
on duplicate key update
  status = values(status),
  subtotal_cents = values(subtotal_cents),
  shipping_cents = values(shipping_cents),
  tax_cents = values(tax_cents),
  total_cents = values(total_cents),
  updated_at = current_timestamp;

insert into order_items (id, order_id, product_id, name_snapshot, price_cents_snapshot, qty)
values
  ('item-seed-001', 'ord-seed-001', 'prod-kb-01', 'Mechanical Keyboard (TKL)', 6999, 1),
  ('item-seed-002', 'ord-seed-001', 'prod-ms-01', 'Wireless Mouse', 2999, 1)
on duplicate key update
  product_id = values(product_id),
  name_snapshot = values(name_snapshot),
  price_cents_snapshot = values(price_cents_snapshot),
  qty = values(qty);
