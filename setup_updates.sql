-- Update Script for The Rythu Database
-- Run this in your Supabase SQL Editor (https://app.supabase.com/project/_/sql)

-- 1. Add missing columns to mango_varieties table for custom box sizes and price overrides
ALTER TABLE mango_varieties ADD COLUMN IF NOT EXISTS box_size_kg numeric DEFAULT 3;
ALTER TABLE mango_varieties ADD COLUMN IF NOT EXISTS unit_name text DEFAULT 'Box';
ALTER TABLE mango_varieties ADD COLUMN IF NOT EXISTS price_display text;
ALTER TABLE mango_varieties ADD COLUMN IF NOT EXISTS media jsonb DEFAULT '[]';

-- 2. Ensure orders table exists with the required schema (if not already there)
CREATE TABLE IF NOT EXISTS orders (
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

-- Ensure delivery_date column exists if table was already created
ALTER TABLE orders ADD COLUMN IF NOT EXISTS delivery_date text;

-- 3. Enable RLS and Policies for orders
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;

DO $$ 
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Anyone can insert an order') THEN
        CREATE POLICY "Anyone can insert an order" ON orders FOR INSERT WITH CHECK (true);
    END IF;
    
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Anyone can view an order') THEN
        CREATE POLICY "Anyone can view an order" ON orders FOR SELECT USING (true);
    END IF;

    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Admin full access for orders') THEN
        CREATE POLICY "Admin full access for orders" ON orders FOR ALL USING (true);
    END IF;
END $$;

-- 4. Enable RLS and Policies for mango_varieties
ALTER TABLE mango_varieties ENABLE ROW LEVEL SECURITY;

DO $$ 
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Public read access for mangoes') THEN
        CREATE POLICY "Public read access for mangoes" ON mango_varieties FOR SELECT USING (true);
    END IF;
    
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Admin full access for mangoes') THEN
        CREATE POLICY "Admin full access for mangoes" ON mango_varieties FOR ALL USING (true);
    END IF;
END $$;

-- 5. Create Coupons Table
CREATE TABLE IF NOT EXISTS coupons (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  code text UNIQUE NOT NULL,
  type text NOT NULL, -- 'percentage' or 'fixed'
  value numeric NOT NULL,
  min_order numeric DEFAULT 0,
  usage_limit integer DEFAULT 0,
  times_used integer DEFAULT 0,
  is_active boolean DEFAULT true,
  expires date,
  created_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Enable RLS for coupons
ALTER TABLE coupons ENABLE ROW LEVEL SECURITY;

DO $$ 
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Public read access for coupons') THEN
        CREATE POLICY "Public read access for coupons" ON coupons FOR SELECT USING (true);
    END IF;
    
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Admin full access for coupons') THEN
        CREATE POLICY "Admin full access for coupons" ON coupons FOR ALL USING (true);
    END IF;
END $$;
