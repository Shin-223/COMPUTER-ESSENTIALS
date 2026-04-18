-- MySQL schema for Computer Essentials
-- Creates all core tables used by frontend + backend API.

create table if not exists profiles (
  id varchar(64) primary key,
  email varchar(255) null,
  full_name varchar(255) null,
  role enum('user', 'admin') not null default 'user',
  provider varchar(64) null,
  created_at timestamp not null default current_timestamp,
  updated_at timestamp not null default current_timestamp on update current_timestamp
);

create table if not exists categories (
  id varchar(64) primary key,
  name varchar(120) not null unique,
  created_at timestamp not null default current_timestamp,
  updated_at timestamp not null default current_timestamp on update current_timestamp
);

create table if not exists products (
  id varchar(64) primary key,
  sku varchar(120) not null unique,
  name varchar(255) not null,
  price_cents int not null default 0,
  rating decimal(3,2) not null default 0,
  blurb text null,
  tags json null,
  image_url text null,
  category_id varchar(64) null,
  created_at timestamp not null default current_timestamp,
  updated_at timestamp not null default current_timestamp on update current_timestamp,
  constraint fk_products_category foreign key (category_id) references categories(id) on delete set null
);

create table if not exists orders (
  id varchar(64) primary key,
  user_id varchar(64) not null,
  status enum('placed', 'processing', 'shipped', 'cancelled') not null default 'placed',
  subtotal_cents int not null default 0,
  shipping_cents int not null default 0,
  tax_cents int not null default 0,
  total_cents int not null default 0,
  created_at timestamp not null default current_timestamp,
  updated_at timestamp not null default current_timestamp on update current_timestamp,
  constraint fk_orders_user foreign key (user_id) references profiles(id) on delete restrict
);

create table if not exists order_items (
  id varchar(64) primary key,
  order_id varchar(64) not null,
  product_id varchar(64) null,
  name_snapshot varchar(255) not null,
  price_cents_snapshot int not null,
  qty int not null,
  created_at timestamp not null default current_timestamp,
  constraint fk_items_order foreign key (order_id) references orders(id) on delete cascade,
  constraint fk_items_product foreign key (product_id) references products(id) on delete set null
);
