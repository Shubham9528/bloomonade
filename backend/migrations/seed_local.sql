-- Local development seed data for bloomonade backend
-- Run after migrations/001_initial.sql:
--   psql -U postgres -d bloomonade -f migrations/seed_local.sql

-- 1. Company details (used on GST invoices)
-- Guarded with WHERE NOT EXISTS so re-running the seed does not duplicate rows.
-- company_details has no unique constraint, so ON CONFLICT would never fire.
INSERT INTO company_details (
  company_gstn, company_name, company_address, company_email, company_phone,
  bank_name, bank_ifsc, bank_account_no, support_email, support_phone,
  terms_conditions, is_active
)
SELECT
  '24ABECA7383E1ZQ',
  'AQVITAL BEVERAGES PRIVATE LIMITED',
  '54, Radhekrishna Industrial Estate 1, Opp. Adarsh Silver Ind Est, Ahmedabad, Gujarat, 382430',
  'aqvitalcare@gmail.com',
  '9974737390',
  'Indusind Bank',
  'INDB0000666',
  '259974737390',
  'aqvitalcare@gmail.com',
  '+91 99747 37390',
  'All prices are inclusive of applicable taxes. Pack discounts and seasonal promotions apply automatically at checkout. Orders are dispatched within 24-48 business hours.',
  TRUE
WHERE NOT EXISTS (SELECT 1 FROM company_details);

-- 2. Default admin user (password: change-me-in-production, bcrypt hash)
-- Hash of 'change-me-in-production' with bcrypt salt 10
INSERT INTO admin_users (email, password_hash, role, full_name, is_active) VALUES (
  'admin@bloomonade.in',
  '$2a$10$dpHPozqv8x2B91RPioAYXOgbSGv.tZHkj0QUFc/hW2kAUi6rDfzYq',
  'admin',
  'Admin User',
  TRUE
) ON CONFLICT (email) DO NOTHING;

-- 3. Pack options (also seeded in 001_initial.sql; safe to repeat here)
INSERT INTO pack_options (name, size, discount_pct, badge) VALUES
  ('single', 1, 0, NULL),
  ('4-pack', 4, 5, 'Save 5%'),
  ('12-pack', 12, 10, 'Save 10%')
ON CONFLICT (name) DO NOTHING;

-- 4. Pincode delivery zones (also seeded in 001_initial.sql; safe to repeat here)
INSERT INTO pincode_zones (pincode_prefix, zone, region_label, delivery_fee, estimated_delivery, is_active) VALUES
  ('400', 'metro', 'Mumbai & Pune Metro', 0, '1–2 business days', TRUE),
  ('401', 'metro', 'Mumbai & Pune Metro', 0, '1–2 business days', TRUE),
  ('411', 'metro', 'Mumbai & Pune Metro', 0, '1–2 business days', TRUE),
  ('110', 'metro', 'Delhi NCR', 0, '2–3 business days', TRUE),
  ('122', 'metro', 'Delhi NCR', 0, '2–3 business days', TRUE),
  ('201', 'metro', 'Delhi NCR', 0, '2–3 business days', TRUE),
  ('560', 'metro', 'Bengaluru, Hyderabad & Chennai', 0, '2–3 business days', TRUE),
  ('500', 'metro', 'Bengaluru, Hyderabad & Chennai', 0, '2–3 business days', TRUE),
  ('600', 'metro', 'Bengaluru, Hyderabad & Chennai', 0, '2–3 business days', TRUE),
  ('700', 'metro', 'Metro & Tier-1 Hub', 0, '2–4 business days', TRUE),
  ('380', 'metro', 'Metro & Tier-1 Hub', 0, '2–4 business days', TRUE),
  ('302', 'metro', 'Metro & Tier-1 Hub', 0, '2–4 business days', TRUE),
  ('160', 'metro', 'Metro & Tier-1 Hub', 0, '2–4 business days', TRUE),
  ('682', 'metro', 'Metro & Tier-1 Hub', 0, '2–4 business days', TRUE),
  ('403', 'metro', 'Metro & Tier-1 Hub', 0, '2–4 business days', TRUE)
ON CONFLICT (pincode_prefix) DO NOTHING;

-- 5. Products — all variants from frontend/src/data/folkData.ts
-- Prices are in paise (INR × 100) to match backend money handling.
-- volume_options values use '330 ml' / '500 ml' / '1 L' to match frontend
-- DEFAULT_VOLUME_OPTIONS so the checkout volume lookup succeeds.
-- ON CONFLICT (variant) DO NOTHING makes re-running safe.

-- Chamomile — Sunny Chamomile (variant: chamomile)
INSERT INTO products (
  variant, name, subtitle, price, original_price, rating, default_volume,
  volume_options, abv_or_style, description, ingredients, hsn_code, gst_rate,
  stock, is_active
) VALUES (
  'chamomile',
  'Sunny Chamomile',
  'CHAMOMILE & LEMON',
  14900,
  19900,
  5,
  '330ml',
  '[
    {"value": "330 ml", "label": "330 ml", "priceMultiplier": 1},
    {"value": "500 ml", "label": "500 ml", "priceMultiplier": 1.5},
    {"value": "1 L", "label": "1 L", "priceMultiplier": 2.5}
  ]'::jsonb,
  'No Carbonated · No Caffeine',
  'Golden chamomile blossoms steeped overnight with bright Gondhoraj lemon zest for a tranquil, non-carbonated citrus pour.',
  ARRAY['Whole Chamomile Flowers', 'Gondhoraj Lemon', 'Cane Nectar', 'Spring Water'],
  '21069099',
  5.00,
  100,
  TRUE
) ON CONFLICT (variant) DO NOTHING;

-- Lavender Calm (variant: lavender)
INSERT INTO products (
  variant, name, subtitle, price, original_price, rating, default_volume,
  volume_options, abv_or_style, description, ingredients, hsn_code, gst_rate,
  stock, is_active
) VALUES (
  'lavender',
  'Lavender Calm',
  'LAVENDER & BUTTERFLY PEA',
  17900,
  22900,
  5,
  '330ml',
  '[
    {"value": "330 ml", "label": "330 ml", "priceMultiplier": 1},
    {"value": "500 ml", "label": "500 ml", "priceMultiplier": 1.5},
    {"value": "1 L", "label": "1 L", "priceMultiplier": 2.5}
  ]'::jsonb,
  'No Carbonated · No Caffeine',
  'Velvety lavender petals and vivid aparajita butterfly pea flowers balanced by crisp sweet lime—zero fizz, zero caffeine.',
  ARRAY['Lavender Blossoms', 'Butterfly Pea Flower', 'Sweet Lime', 'Spring Water'],
  '21069099',
  5.00,
  100,
  TRUE
) ON CONFLICT (variant) DO NOTHING;

-- Marigold Sunset (variant: marigold)
INSERT INTO products (
  variant, name, subtitle, price, original_price, rating, default_volume,
  volume_options, abv_or_style, description, ingredients, hsn_code, gst_rate,
  stock, is_active
) VALUES (
  'marigold',
  'Marigold Sunset',
  'MARIGOLD & TANGERINE',
  14900,
  19900,
  5,
  '330ml',
  '[
    {"value": "330 ml", "label": "330 ml", "priceMultiplier": 1},
    {"value": "500 ml", "label": "500 ml", "priceMultiplier": 1.5},
    {"value": "1 L", "label": "1 L", "priceMultiplier": 2.5}
  ]'::jsonb,
  'No Carbonated · No Caffeine',
  'Edible Indian marigold petals paired with juicy Nagpur tangerine and fresh lemon juice for a sunlit, grounded refreshment.',
  ARRAY['Marigold Petals', 'Nagpur Tangerine', 'Pressed Lemon', 'Spring Water'],
  '21069099',
  5.00,
  100,
  TRUE
) ON CONFLICT (variant) DO NOTHING;

-- Jasmine Mist (variant: jasmine)
INSERT INTO products (
  variant, name, subtitle, price, original_price, rating, default_volume,
  volume_options, abv_or_style, description, ingredients, hsn_code, gst_rate,
  stock, is_active
) VALUES (
  'jasmine',
  'Jasmine Mist',
  'JASMINE & GARDEN MINT',
  16900,
  21900,
  5,
  '330ml',
  '[
    {"value": "330 ml", "label": "330 ml", "priceMultiplier": 1},
    {"value": "500 ml", "label": "500 ml", "priceMultiplier": 1.5},
    {"value": "1 L", "label": "1 L", "priceMultiplier": 2.5}
  ]'::jsonb,
  'No Carbonated · No Caffeine',
  'Night-blooming mogra jasmine infused into crisp green lemonade with cool crushed mint leaves—pure floral serenity.',
  ARRAY['Mogra Jasmine Flowers', 'Garden Mint', 'Pressed Lemon', 'Spring Water'],
  '21069099',
  5.00,
  100,
  TRUE
) ON CONFLICT (variant) DO NOTHING;

-- Rose Meadow (variant: rose)
INSERT INTO products (
  variant, name, subtitle, price, original_price, rating, default_volume,
  volume_options, abv_or_style, description, ingredients, hsn_code, gst_rate,
  stock, is_active
) VALUES (
  'rose',
  'Rose Meadow',
  'DAMASK ROSE & LYCHEE',
  16900,
  21900,
  5,
  '330ml',
  '[
    {"value": "330 ml", "label": "330 ml", "priceMultiplier": 1},
    {"value": "500 ml", "label": "500 ml", "priceMultiplier": 1.5},
    {"value": "1 L", "label": "1 L", "priceMultiplier": 2.5}
  ]'::jsonb,
  'No Carbonated · No Caffeine',
  'Fragrant pink damask rose petals lifted with delicate Muzaffarpur lychee and bright citrus for an unhurried still pour.',
  ARRAY['Damask Rose Petals', 'Orchard Lychee', 'Fresh Lemon', 'Spring Water'],
  '21069099',
  5.00,
  100,
  TRUE
) ON CONFLICT (variant) DO NOTHING;

-- Crimson Hibiscus (variant: hibiscus)
INSERT INTO products (
  variant, name, subtitle, price, original_price, rating, default_volume,
  volume_options, abv_or_style, description, ingredients, hsn_code, gst_rate,
  stock, is_active
) VALUES (
  'hibiscus',
  'Crimson Hibiscus',
  'HIBISCUS & POMEGRANATE',
  17900,
  22900,
  5,
  '330ml',
  '[
    {"value": "330 ml", "label": "330 ml", "priceMultiplier": 1},
    {"value": "500 ml", "label": "500 ml", "priceMultiplier": 1.5},
    {"value": "1 L", "label": "1 L", "priceMultiplier": 2.5}
  ]'::jsonb,
  'No Carbonated · No Caffeine',
  'Tart ruby hibiscus steeped with pressed pomegranate arils and zesty lemon—rich in colour, gentle and still on the palate.',
  ARRAY['Hibiscus Flowers', 'Pressed Pomegranate', 'Fresh Lemon', 'Spring Water'],
  '21069099',
  5.00,
  100,
  TRUE
) ON CONFLICT (variant) DO NOTHING;

-- Elderflower Dew (variant: elderflower)
INSERT INTO products (
  variant, name, subtitle, price, original_price, rating, default_volume,
  volume_options, abv_or_style, description, ingredients, hsn_code, gst_rate,
  stock, is_active
) VALUES (
  'elderflower',
  'Elderflower Dew',
  'ELDERFLOWER & LIME',
  15900,
  20900,
  5,
  '330ml',
  '[
    {"value": "330 ml", "label": "330 ml", "priceMultiplier": 1},
    {"value": "500 ml", "label": "500 ml", "priceMultiplier": 1.5},
    {"value": "1 L", "label": "1 L", "priceMultiplier": 2.5}
  ]'::jsonb,
  'No Carbonated · No Caffeine',
  'Delicate honeyed elderflower cordial blended with cold-pressed kagzi lime and cucumber essence without a drop of carbonation.',
  ARRAY['Elderflower Blossom', 'Kagzi Lime', 'Cool Cucumber', 'Spring Water'],
  '21069099',
  5.00,
  100,
  TRUE
) ON CONFLICT (variant) DO NOTHING;

-- Saffron Bloom (variant: saffron)
INSERT INTO products (
  variant, name, subtitle, price, original_price, rating, default_volume,
  volume_options, abv_or_style, description, ingredients, hsn_code, gst_rate,
  stock, is_active
) VALUES (
  'saffron',
  'Saffron Bloom',
  'KASHMIRI SAFFRON & KOKUM',
  19900,
  24900,
  5,
  '330ml',
  '[
    {"value": "330 ml", "label": "330 ml", "priceMultiplier": 1},
    {"value": "500 ml", "label": "500 ml", "priceMultiplier": 1.5},
    {"value": "1 L", "label": "1 L", "priceMultiplier": 2.5}
  ]'::jsonb,
  'No Carbonated · No Caffeine',
  'Hand-harvested Pampore saffron strands and coastal kokum folded into bright lemon juice for an unmistakably Indian floral tonic.',
  ARRAY['Pampore Saffron', 'Coastal Kokum', 'Pressed Lemon', 'Spring Water'],
  '21069099',
  5.00,
  100,
  TRUE
) ON CONFLICT (variant) DO NOTHING;

-- Lotus Breeze (variant: lotus)
INSERT INTO products (
  variant, name, subtitle, price, original_price, rating, default_volume,
  volume_options, abv_or_style, description, ingredients, hsn_code, gst_rate,
  stock, is_active
) VALUES (
  'lotus',
  'Lotus Breeze',
  'SACRED LOTUS & WHITE PEACH',
  16900,
  21900,
  5,
  '330ml',
  '[
    {"value": "330 ml", "label": "330 ml", "priceMultiplier": 1},
    {"value": "500 ml", "label": "500 ml", "priceMultiplier": 1.5},
    {"value": "1 L", "label": "1 L", "priceMultiplier": 2.5}
  ]'::jsonb,
  'No Carbonated · No Caffeine',
  'Soft pink lotus petals and juicy white peach nectar steeped with tangy citrus—designed for calm, caffeine-free focus.',
  ARRAY['Lotus Petal Infusion', 'White Peach', 'Fresh Lemon', 'Spring Water'],
  '21069099',
  5.00,
  100,
  TRUE
) ON CONFLICT (variant) DO NOTHING;

-- Twilight Pea (variant: bluepea)
INSERT INTO products (
  variant, name, subtitle, price, original_price, rating, default_volume,
  volume_options, abv_or_style, description, ingredients, hsn_code, gst_rate,
  stock, is_active
) VALUES (
  'bluepea',
  'Twilight Pea',
  'BLUE PEA & LEMONGRASS',
  17900,
  22900,
  5,
  '330ml',
  '[
    {"value": "330 ml", "label": "330 ml", "priceMultiplier": 1},
    {"value": "500 ml", "label": "500 ml", "priceMultiplier": 1.5},
    {"value": "1 L", "label": "1 L", "priceMultiplier": 2.5}
  ]'::jsonb,
  'No Carbonated · No Caffeine',
  'Vibrant violet-blue butterfly pea blooms paired with fragrant lemongrass stalks and bright Indian lime.',
  ARRAY['Blue Pea Blossoms', 'Fresh Lemongrass', 'Pressed Lime', 'Spring Water'],
  '21069099',
  5.00,
  100,
  TRUE
) ON CONFLICT (variant) DO NOTHING;

-- Lemon & Lavender Lemonade (variant: lemonLavender)
INSERT INTO products (
  variant, name, subtitle, price, original_price, rating, default_volume,
  volume_options, abv_or_style, description, ingredients, hsn_code, gst_rate,
  stock, is_active
) VALUES (
  'lemonLavender',
  'Lemon & Lavender Lemonade',
  'Calm. Floral. Still.',
  16900,
  21900,
  5,
  '330ml',
  '[
    {"value": "330 ml", "label": "330 ml", "priceMultiplier": 1},
    {"value": "500 ml", "label": "500 ml", "priceMultiplier": 1.5},
    {"value": "1 L", "label": "1 L", "priceMultiplier": 2.5}
  ]'::jsonb,
  'No Carbonated · No Caffeine',
  'Sun-ripened Indian lemons steeped gently with whole Kashmiri lavender buds for a silky, non-carbonated lemonade crafted for quiet afternoons.',
  ARRAY['Pressed Indian Lemon', 'Kashmiri Lavender Buds', 'Raw Forest Honey', 'Spring Water'],
  '21069099',
  5.00,
  100,
  TRUE
) ON CONFLICT (variant) DO NOTHING;

-- Hibiscus & Rose Lemonade (variant: hibiscusRose)
INSERT INTO products (
  variant, name, subtitle, price, original_price, rating, default_volume,
  volume_options, abv_or_style, description, ingredients, hsn_code, gst_rate,
  stock, is_active
) VALUES (
  'hibiscusRose',
  'Hibiscus & Rose Lemonade',
  'Crisp. Petal-Steeped. Pure.',
  17900,
  22900,
  5,
  '330ml',
  '[
    {"value": "330 ml", "label": "330 ml", "priceMultiplier": 1},
    {"value": "500 ml", "label": "500 ml", "priceMultiplier": 1.5},
    {"value": "1 L", "label": "1 L", "priceMultiplier": 2.5}
  ]'::jsonb,
  'No Carbonated · No Caffeine',
  'Ruby hibiscus calyxes and fragrant Kannauj damask rose petals folded into cold-pressed citrus—100% caffeine-free and gently still.',
  ARRAY['Crimson Hibiscus', 'Kannauj Damask Rose', 'Fresh Lime Juice', 'Spring Water'],
  '21069099',
  5.00,
  100,
  TRUE
) ON CONFLICT (variant) DO NOTHING;

-- 4. Cover images for all products
-- Note: image_url would normally come from ImageKit; using a placeholder for local dev
DO $$
DECLARE
  prod_id UUID;
BEGIN
  FOR prod_id IN
    SELECT id FROM products WHERE variant = ANY (
      ARRAY[
        'chamomile', 'lavender', 'marigold', 'jasmine', 'rose', 'hibiscus',
        'elderflower', 'saffron', 'lotus', 'bluepea', 'lemonLavender', 'hibiscusRose'
      ]
    )
  LOOP
    INSERT INTO product_images (product_id, image_url, role, alt_text, sort_order)
    VALUES (
      prod_id,
      'https://ik.imagekit.io/bloomonade/' || prod_id::text || '-cover.jpg',
      'cover',
      (SELECT name FROM products WHERE id = prod_id) || ' cover image',
      0
    )
    ON CONFLICT DO NOTHING;
  END LOOP;
END $$;

-- 5. Verify seed data
SELECT 'company_details' AS table_name, COUNT(*) AS row_count FROM company_details
UNION ALL
SELECT 'admin_users', COUNT(*) FROM admin_users
UNION ALL
SELECT 'products', COUNT(*) FROM products
UNION ALL
SELECT 'product_images', COUNT(*) FROM product_images
UNION ALL
SELECT 'pack_options', COUNT(*) FROM pack_options
UNION ALL
SELECT 'pincode_zones', COUNT(*) FROM pincode_zones;
