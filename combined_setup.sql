-- 1. Create orders table
CREATE TABLE orders (
  id text PRIMARY KEY,
  created_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL,
  name text NOT NULL,
  email text NOT NULL,
  phone text NOT NULL,
  address text NOT NULL,
  total_amount numeric NOT NULL,
  status integer DEFAULT 1 NOT NULL,
  items jsonb NOT NULL
);

-- 2. Create mango_varieties table
CREATE TABLE mango_varieties (
  id text PRIMARY KEY,
  name text NOT NULL,
  origin text NOT NULL,
  "desc" text NOT NULL,
  "pricePerKg" integer NOT NULL,
  farmer text NOT NULL,
  taste text NOT NULL,
  nutrition jsonb NOT NULL,
  image_url text,
  story text,
  ripening_method text,
  is_sold_out boolean DEFAULT false NOT NULL
);

-- 3. Create site_content table
CREATE TABLE site_content (
  id text PRIMARY KEY,
  content text NOT NULL
);

-- 4. Enable Row Level Security (RLS)
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE mango_varieties ENABLE ROW LEVEL SECURITY;
ALTER TABLE site_content ENABLE ROW LEVEL SECURITY;

-- 5. Set up security policies
CREATE POLICY "Anyone can insert an order" ON orders FOR INSERT WITH CHECK (true);
CREATE POLICY "Anyone can view an order" ON orders FOR SELECT USING (true);
CREATE POLICY "Public read access for mangoes" ON mango_varieties FOR SELECT USING (true);
CREATE POLICY "Public read access for content" ON site_content FOR SELECT USING (true);
CREATE POLICY "Admin full access for mangoes" ON mango_varieties FOR ALL USING (true);
CREATE POLICY "Admin full access for content" ON site_content FOR ALL USING (true);

-- 6. Set up Storage for Images
INSERT INTO storage.buckets (id, name, public) VALUES ('mango-images', 'mango-images', true) ON CONFLICT DO NOTHING;
CREATE POLICY "Public Access" ON storage.objects FOR SELECT USING (bucket_id = 'mango-images');
CREATE POLICY "Admin Upload Access" ON storage.objects FOR INSERT WITH CHECK (bucket_id = 'mango-images');
CREATE POLICY "Admin Delete Access" ON storage.objects FOR DELETE USING (bucket_id = 'mango-images');
