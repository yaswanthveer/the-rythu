-- Run this in your Supabase SQL Editor to create the required tables for the Admin Panel

-- 1. Mango Varieties Table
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
  is_sold_out boolean DEFAULT false NOT NULL
);

-- 2. Site Content Table
CREATE TABLE site_content (
  id text PRIMARY KEY,
  content text NOT NULL
);

-- Enable RLS
ALTER TABLE mango_varieties ENABLE ROW LEVEL SECURITY;
ALTER TABLE site_content ENABLE ROW LEVEL SECURITY;

-- Allow public read access
CREATE POLICY "Public read access for mangoes" ON mango_varieties FOR SELECT USING (true);
CREATE POLICY "Public read access for content" ON site_content FOR SELECT USING (true);

-- Allow all access for admin (For a production app, you should restrict this to authenticated admins)
CREATE POLICY "Admin full access for mangoes" ON mango_varieties FOR ALL USING (true);
CREATE POLICY "Admin full access for content" ON site_content FOR ALL USING (true);

-- Insert Initial Default Data (Optional: to populate your site immediately)
INSERT INTO mango_varieties (id, name, origin, "desc", "pricePerKg", farmer, taste, nutrition, image_url, is_sold_out) VALUES 
('alphonso', 'Alphonso', 'Ratnagiri, Maharashtra', 'Rich saffron sweetness with velvet pulp.', 799, 'Deshmukh Family Estate', 'Notes of saffron, apricot, and honey.', '{"calories": 60, "carbs": "15g", "sugars": "14g", "fiber": "1.6g"}', null, false),
('langra', 'Langra', 'Lucknow, Uttar Pradesh', 'Tangy-sweet with a fragrant, floral finish.', 599, 'Sharma Orchards', 'Distinctly sweet and tangy.', '{"calories": 55, "carbs": "14g", "sugars": "13g", "fiber": "1.8g"}', null, false);

INSERT INTO site_content (id, content) VALUES
('hero_eyebrow', 'From Sacred Soil to Royal Table'),
('hero_title', 'Naturally Ripened.<br /><em>Farmer Honored.</em><br />India Delivered.'),
('hero_subtitle', 'Every mango from The Rythu is tree-matured, carbide-free, and delivered with the integrity of Indian soil.'),
('hero_cta1', 'Reserve Harvest'),
('hero_cta2', 'Our Promise'),
('vision_eyebrow', 'Why We Exist'),
('vision_title', 'We Do Not Sell Mangoes.<br />We Deliver <em>Legacy.</em>'),
('vision_text', 'We partner with cultivators who respect the rhythm of nature, ensuring every mango carries sweetness born from patience, not artificial haste.'),
('vision_quote', '"You are not paying more for mangoes. You are paying for purity, patience, and provenance."'),
('why_eyebrow', 'The Difference'),
('why_title', 'Why Naturally<br />Ripened Matters.'),
('why_text', 'Chemical ripening strips a mango of its soul. Natural ripening allows every note of sweetness, aroma, and texture to develop at the pace nature intended.'),
('bulk_eyebrow', 'For Generous Tables'),
('bulk_title', 'Offer Heritage,<br /><em>Not Ordinary Fruit.</em>'),
('bulk_text', 'For generous tables and meaningful gifting. Corporate events, weddings, festivals — make every occasion memorable with India''s finest.'),
('cta_eyebrow', 'Begin Your Journey'),
('cta_title', 'Experience the Royal Taste of<br /><em>Honest Indian Soil.</em>'),
('cta_text', 'India''s most treasured harvest, delivered with reverence. Reserve your harvest today.'),
('footer_text', 'From Sacred Soil to Royal Table. We deliver India''s naturally ripened legacy, hand-harvested by farmers who honor the land.'),
('footer_copyright', '© 2026 The Rythu. All rights reserved. Crafted with reverence for Indian soil.');
