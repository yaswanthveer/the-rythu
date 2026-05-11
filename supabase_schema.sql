-- Run this in your Supabase SQL Editor to create the required table and policies

-- Create the orders table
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

-- Enable Row Level Security
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;

-- Policy to allow anyone to insert an order (since there's no login requirement for checkout)
CREATE POLICY "Anyone can insert an order" ON orders FOR INSERT WITH CHECK (true);

-- Policy to allow anyone to select an order by ID (so users can track their orders)
CREATE POLICY "Anyone can view an order" ON orders FOR SELECT USING (true);
