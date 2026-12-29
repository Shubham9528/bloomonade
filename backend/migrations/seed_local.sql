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

-- 3. Sample product: Chamomile Lemonade
INSERT INTO products (
  variant, name, subtitle, price, original_price, rating, default_volume,
  volume_options, abv_or_style, description, ingredients, hsn_code, gst_rate,
  stock, is_active
) VALUES (
  'chamomile',
  'Chamomile Lemonade',
  'Soothing floral lemonade with real chamomile extract',
  14900,
  19900,
  5,
  '330ml',
  '[
    {"value": "330ml", "label": "330 ml", "priceMultiplier": 1},
    {"value": "500ml", "label": "500 ml", "priceMultiplier": 1.5},
    {"value": "1L", "label": "1 L", "priceMultiplier": 2.5}
  ]'::jsonb,
  'No Carbonated · No Caffeine',
  'A refreshing blend of chamomile and lemonade, perfect for a calming drink.',
  ARRAY['Water', 'Lemon Juice', 'Chamomile Extract', 'Sugar', 'Natural Flavors'],
  '21069099',
  5.00,
  100,
  TRUE
) RETURNING id;

-- 4. Cover image for the product
-- Note: image_url would normally come from ImageKit; using a placeholder for local dev
DO $$
DECLARE
  prod_id UUID;
BEGIN
  SELECT id INTO prod_id FROM products WHERE variant = 'chamomile' LIMIT 1;
  IF prod_id IS NOT NULL THEN
    INSERT INTO product_images (product_id, image_url, role, alt_text, sort_order)
    VALUES (prod_id, 'https://ik.imagekit.io/bloomonade/chamomile-cover.jpg', 'cover', 'Chamomile Lemonade cover image', 0)
    ON CONFLICT DO NOTHING;
  END IF;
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
