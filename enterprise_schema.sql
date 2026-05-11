-- The Rythu Enterprise Admin Ecosystem - Schema Definition

-- 1. Users & Roles (RBAC)
CREATE TABLE roles (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  name text NOT NULL UNIQUE, -- e.g., 'Super Admin', 'Content Manager', 'Order Team'
  permissions jsonb DEFAULT '{}'::jsonb NOT NULL,
  created_at timestamp with time zone DEFAULT now()
);

CREATE TABLE admin_users (
  id uuid REFERENCES auth.users(id) PRIMARY KEY, -- links to Supabase auth.users
  email text NOT NULL,
  full_name text,
  role_id uuid REFERENCES roles(id),
  created_at timestamp with time zone DEFAULT now(),
  last_login timestamp with time zone
);

-- 2. Visual Page Builder (Headless CMS)
CREATE TABLE pages (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  slug text NOT NULL UNIQUE,
  title text NOT NULL,
  is_published boolean DEFAULT false,
  seo_title text,
  seo_desc text,
  created_at timestamp with time zone DEFAULT now(),
  updated_at timestamp with time zone DEFAULT now()
);

CREATE TABLE page_sections (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  page_id uuid REFERENCES pages(id) ON DELETE CASCADE,
  section_type text NOT NULL, -- e.g., 'hero', 'vision', 'product_grid'
  sort_order integer NOT NULL DEFAULT 0,
  content jsonb DEFAULT '{}'::jsonb NOT NULL, -- All text, HTML, CTAs go here
  styles jsonb DEFAULT '{}'::jsonb NOT NULL, -- Colors, typography, padding
  media jsonb DEFAULT '{}'::jsonb NOT NULL, -- Backgrounds, imagery
  is_visible boolean DEFAULT true,
  device_visibility jsonb DEFAULT '{"mobile": true, "desktop": true}'::jsonb,
  created_at timestamp with time zone DEFAULT now(),
  updated_at timestamp with time zone DEFAULT now()
);

-- 3. Product Control Center (PIM)
CREATE TABLE products (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  slug text NOT NULL UNIQUE,
  name text NOT NULL,
  variety text,
  origin text,
  taste_notes text,
  story text,
  ripening_method text,
  base_price numeric(10, 2) NOT NULL,
  discount_percentage integer DEFAULT 0,
  sku text,
  images jsonb DEFAULT '[]'::jsonb,
  harvest_dates jsonb, -- e.g., {"start": "2026-05-01", "end": "2026-06-15"}
  delivery_eta text,
  is_active boolean DEFAULT true,
  created_at timestamp with time zone DEFAULT now(),
  updated_at timestamp with time zone DEFAULT now()
);

CREATE TABLE product_variants (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  product_id uuid REFERENCES products(id) ON DELETE CASCADE,
  slab_name text NOT NULL, -- e.g., '1kg', '3kg', 'Bulk Custom'
  weight_kg numeric(10, 2),
  price numeric(10, 2) NOT NULL,
  packaging_type text,
  is_wholesale boolean DEFAULT false,
  moq integer DEFAULT 1, -- Minimum order quantity
  created_at timestamp with time zone DEFAULT now()
);

CREATE TABLE inventory (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  variant_id uuid REFERENCES product_variants(id) ON DELETE CASCADE,
  stock_quantity integer NOT NULL DEFAULT 0,
  reserved_quantity integer NOT NULL DEFAULT 0,
  restock_date timestamp with time zone,
  updated_at timestamp with time zone DEFAULT now()
);

-- 4. Customer Management (CRM)
CREATE TABLE customers (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id uuid REFERENCES auth.users(id), -- Nullable if guest checkout allowed
  email text NOT NULL UNIQUE,
  phone text,
  first_name text,
  last_name text,
  is_vip boolean DEFAULT false,
  loyalty_points integer DEFAULT 0,
  subscription_status text DEFAULT 'none',
  created_at timestamp with time zone DEFAULT now(),
  updated_at timestamp with time zone DEFAULT now()
);

CREATE TABLE customer_addresses (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  customer_id uuid REFERENCES customers(id) ON DELETE CASCADE,
  address_line1 text NOT NULL,
  address_line2 text,
  city text NOT NULL,
  state text NOT NULL,
  pincode text NOT NULL,
  is_default boolean DEFAULT false,
  created_at timestamp with time zone DEFAULT now()
);

-- 5. Order Management System (OMS)
CREATE TABLE orders (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  order_number text NOT NULL UNIQUE,
  customer_id uuid REFERENCES customers(id),
  status text NOT NULL DEFAULT 'new', -- new, processing, packed, shipped, delivered, cancelled, refunded
  subtotal numeric(10, 2) NOT NULL,
  discount_total numeric(10, 2) DEFAULT 0,
  shipping_total numeric(10, 2) DEFAULT 0,
  tax_total numeric(10, 2) DEFAULT 0,
  grand_total numeric(10, 2) NOT NULL,
  shipping_address jsonb NOT NULL,
  billing_address jsonb,
  payment_status text DEFAULT 'pending', -- pending, paid, failed, cod
  payment_method text,
  tracking_info jsonb,
  notes text,
  created_at timestamp with time zone DEFAULT now(),
  updated_at timestamp with time zone DEFAULT now()
);

CREATE TABLE order_items (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  order_id uuid REFERENCES orders(id) ON DELETE CASCADE,
  variant_id uuid REFERENCES product_variants(id),
  product_name text NOT NULL,
  variant_name text NOT NULL,
  quantity integer NOT NULL,
  unit_price numeric(10, 2) NOT NULL,
  total_price numeric(10, 2) NOT NULL
);

-- 6. Media Control System
CREATE TABLE media_library (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  file_name text NOT NULL,
  url text NOT NULL,
  file_type text NOT NULL, -- image/jpeg, video/mp4, etc.
  size_bytes integer,
  width integer,
  height integer,
  alt_text text,
  category text, -- 'homepage', 'products', 'packaging', etc.
  uploaded_by uuid REFERENCES admin_users(id),
  created_at timestamp with time zone DEFAULT now()
);

-- 7. Content & Marketing
CREATE TABLE testimonials (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  customer_name text NOT NULL,
  location text,
  review_text text NOT NULL,
  rating integer DEFAULT 5,
  product_id uuid REFERENCES products(id),
  is_approved boolean DEFAULT false,
  created_at timestamp with time zone DEFAULT now()
);

CREATE TABLE blogs (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  slug text NOT NULL UNIQUE,
  title text NOT NULL,
  author text,
  content text NOT NULL, -- Rich text/HTML or JSON
  cover_image text,
  is_published boolean DEFAULT false,
  published_at timestamp with time zone,
  created_at timestamp with time zone DEFAULT now(),
  updated_at timestamp with time zone DEFAULT now()
);

CREATE TABLE coupons (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  code text NOT NULL UNIQUE,
  discount_type text NOT NULL, -- 'percentage', 'fixed'
  discount_value numeric(10, 2) NOT NULL,
  min_order_value numeric(10, 2),
  max_discount numeric(10, 2),
  start_date timestamp with time zone,
  end_date timestamp with time zone,
  usage_limit integer,
  times_used integer DEFAULT 0,
  is_active boolean DEFAULT true,
  created_at timestamp with time zone DEFAULT now()
);

CREATE TABLE notifications (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  title text NOT NULL,
  message text NOT NULL,
  type text DEFAULT 'info', -- 'info', 'alert', 'promo'
  target_audience text DEFAULT 'all', -- 'all', 'vip', 'subscribers'
  is_active boolean DEFAULT false,
  display_start timestamp with time zone,
  display_end timestamp with time zone,
  created_at timestamp with time zone DEFAULT now()
);

CREATE TABLE seo_settings (
  id text PRIMARY KEY, -- 'global', 'homepage', 'shop'
  meta_title text,
  meta_description text,
  og_image text,
  keywords text,
  schema_markup jsonb,
  updated_at timestamp with time zone DEFAULT now()
);

CREATE TABLE themes (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  name text NOT NULL UNIQUE,
  colors jsonb NOT NULL, -- Primary, secondary, background, text
  typography jsonb NOT NULL, -- Headings, body fonts
  borders jsonb NOT NULL,
  is_active boolean DEFAULT false,
  created_at timestamp with time zone DEFAULT now(),
  updated_at timestamp with time zone DEFAULT now()
);

-- Basic RLS Policies (Can be refined later)
ALTER TABLE roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE admin_users ENABLE ROW LEVEL SECURITY;
ALTER TABLE pages ENABLE ROW LEVEL SECURITY;
ALTER TABLE page_sections ENABLE ROW LEVEL SECURITY;
ALTER TABLE products ENABLE ROW LEVEL SECURITY;
ALTER TABLE product_variants ENABLE ROW LEVEL SECURITY;
ALTER TABLE inventory ENABLE ROW LEVEL SECURITY;
ALTER TABLE customers ENABLE ROW LEVEL SECURITY;
ALTER TABLE customer_addresses ENABLE ROW LEVEL SECURITY;
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE order_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE media_library ENABLE ROW LEVEL SECURITY;
ALTER TABLE testimonials ENABLE ROW LEVEL SECURITY;
ALTER TABLE blogs ENABLE ROW LEVEL SECURITY;
ALTER TABLE coupons ENABLE ROW LEVEL SECURITY;
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE seo_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE themes ENABLE ROW LEVEL SECURITY;

-- Default Read-Only Policies for Public Access (where applicable)
CREATE POLICY "Public read pages" ON pages FOR SELECT USING (is_published = true);
CREATE POLICY "Public read sections" ON page_sections FOR SELECT USING (is_visible = true);
CREATE POLICY "Public read products" ON products FOR SELECT USING (is_active = true);
CREATE POLICY "Public read variants" ON product_variants FOR SELECT USING (true);
CREATE POLICY "Public read testimonials" ON testimonials FOR SELECT USING (is_approved = true);
CREATE POLICY "Public read blogs" ON blogs FOR SELECT USING (is_published = true);
CREATE POLICY "Public read seo" ON seo_settings FOR SELECT USING (true);
CREATE POLICY "Public read active theme" ON themes FOR SELECT USING (is_active = true);
CREATE POLICY "Public read notifications" ON notifications FOR SELECT USING (is_active = true);

-- Add sample admin role
INSERT INTO roles (name, permissions) VALUES 
('Super Admin', '{"all": true}'),
('Content Manager', '{"content": true, "media": true}'),
('Order Team', '{"orders": true, "customers": true}');
