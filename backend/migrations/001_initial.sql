-- Bloomonade Backend — Migration 001_initial.sql
-- Run against a real PostgreSQL instance (Supabase / Neon / Railway / Render)
-- Requires pgcrypto extension for gen_random_uuid()

CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- ============================================
-- Core tables
-- ============================================

-- Product catalog (mirrors frontend/src/data/folkData.ts exactly)
CREATE TABLE products (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  variant VARCHAR(50) UNIQUE NOT NULL,
  name VARCHAR(150) NOT NULL,
  subtitle VARCHAR(200),
  price INTEGER NOT NULL,
  original_price INTEGER NOT NULL,
  rating INTEGER DEFAULT 5 CHECK (rating >= 1 AND rating <= 5),
  default_volume VARCHAR(20) NOT NULL,
  volume_options JSONB NOT NULL DEFAULT '[]',
  abv_or_style VARCHAR(100),
  description TEXT,
  ingredients TEXT[],
  hsn_code VARCHAR(20),
  gst_rate NUMERIC(4,2) NOT NULL DEFAULT 5.00,
  stock INTEGER DEFAULT 0,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- Product images (cover + gallery)
CREATE TABLE product_images (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id UUID REFERENCES products(id) ON DELETE CASCADE,
  image_url TEXT NOT NULL,
  role VARCHAR(20) NOT NULL DEFAULT 'cover',
  alt_text VARCHAR(200),
  sort_order INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Pack options
CREATE TABLE pack_options (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(50) NOT NULL,
  size INTEGER NOT NULL,
  discount_pct INTEGER DEFAULT 0,
  badge VARCHAR(20),
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Pincode delivery zones
CREATE TABLE pincode_zones (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  pincode_prefix VARCHAR(6) NOT NULL,
  zone VARCHAR(30) NOT NULL,
  region_label VARCHAR(100),
  delivery_fee INTEGER DEFAULT 0,
  estimated_delivery VARCHAR(50),
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Admin users
CREATE TABLE admin_users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email VARCHAR(255) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  role VARCHAR(20) NOT NULL DEFAULT 'admin',
  full_name VARCHAR(100),
  is_active BOOLEAN DEFAULT TRUE,
  last_login_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- Company settings
CREATE TABLE company_details (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_gstn VARCHAR(15) NOT NULL,
  company_name VARCHAR(200) NOT NULL,
  company_address TEXT NOT NULL,
  company_email VARCHAR(200),
  company_phone VARCHAR(20),
  bank_name VARCHAR(100),
  bank_ifsc VARCHAR(20),
  bank_account_no VARCHAR(50),
  support_email VARCHAR(200),
  support_phone VARCHAR(20),
  terms_conditions TEXT,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- PR / Creator applications
CREATE TABLE pr_applications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  reference_id VARCHAR(50) UNIQUE NOT NULL,
  creator_name VARCHAR(100) NOT NULL,
  creator_email VARCHAR(255) NOT NULL,
  creator_phone VARCHAR(20),
  social_media_handles JSONB NOT NULL DEFAULT '{}',
  follower_count INTEGER,
  category VARCHAR(50),
  message TEXT,
  status VARCHAR(20) NOT NULL DEFAULT 'pending',
  reviewed_by UUID REFERENCES admin_users(id),
  review_notes TEXT,
  reviewed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- Contact form inquiries
CREATE TABLE contacts (
  reference_id VARCHAR(50) PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(255) NOT NULL,
  topic VARCHAR(50) NOT NULL,
  message TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Orders
CREATE TABLE orders (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_number VARCHAR(50) UNIQUE NOT NULL,
  customer_name VARCHAR(100) NOT NULL,
  customer_email VARCHAR(255) NOT NULL,
  customer_phone VARCHAR(20) NOT NULL,
  status VARCHAR(30) DEFAULT 'pending',
  payment_status VARCHAR(30) DEFAULT 'unpaid',
  razorpay_order_id VARCHAR(100),
  razorpay_payment_id VARCHAR(100),
  razorpay_signature VARCHAR(255),
  subtotal INTEGER NOT NULL,
  discount INTEGER DEFAULT 0,
  delivery_fee INTEGER DEFAULT 0,
  taxable_amount INTEGER NOT NULL,
  cgst_amount INTEGER DEFAULT 0,
  sgst_amount INTEGER DEFAULT 0,
  igst_amount INTEGER DEFAULT 0,
  round_off INTEGER DEFAULT 0,
  total INTEGER NOT NULL,
  billing_address JSONB NOT NULL,
  shipping_address JSONB NOT NULL,
  place_of_supply VARCHAR(30),
  customer_gstn VARCHAR(15),
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- Order line items
CREATE TABLE order_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id UUID REFERENCES orders(id) ON DELETE CASCADE,
  product_id UUID REFERENCES products(id),
  variant VARCHAR(50) NOT NULL,
  name VARCHAR(150) NOT NULL,
  pack_option VARCHAR(50) NOT NULL,
  pack_size INTEGER NOT NULL,
  volume_value VARCHAR(20) NOT NULL,
  volume_label VARCHAR(20),
  volume_multiplier NUMERIC(4,2) NOT NULL,
  quantity INTEGER NOT NULL,
  unit_price INTEGER NOT NULL,
  total_price INTEGER NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Invoices
CREATE TABLE invoices (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id UUID REFERENCES orders(id) ON DELETE CASCADE,
  invoice_number VARCHAR(50) UNIQUE NOT NULL,
  invoice_date TIMESTAMPTZ DEFAULT now(),
  pdf_url TEXT,
  company_gstn VARCHAR(15) NOT NULL,
  generated_at TIMESTAMPTZ DEFAULT now()
);

-- Payments audit trail
CREATE TABLE payments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id UUID REFERENCES orders(id),
  razorpay_payment_id VARCHAR(100),
  razorpay_order_id VARCHAR(100),
  status VARCHAR(30) NOT NULL,
  amount INTEGER NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Customer reviews
CREATE TABLE reviews (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id UUID REFERENCES products(id) ON DELETE CASCADE,
  variant VARCHAR(50) NOT NULL,
  reviewer_name VARCHAR(100) NOT NULL,
  rating INTEGER NOT NULL CHECK (rating >= 1 AND rating <= 5),
  comment TEXT NOT NULL,
  is_verified BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- ============================================
-- Indexes
-- ============================================

CREATE INDEX idx_orders_order_number ON orders(order_number);
CREATE INDEX idx_orders_status ON orders(status);
CREATE INDEX idx_orders_created_at ON orders(created_at);
CREATE INDEX idx_order_items_order_id ON order_items(order_id);
CREATE INDEX idx_products_variant ON products(variant);
CREATE INDEX idx_product_images_product_id ON product_images(product_id);
CREATE UNIQUE INDEX idx_one_cover_per_product ON product_images(product_id) WHERE role = 'cover';
CREATE INDEX idx_pincode_zones_prefix ON pincode_zones(pincode_prefix);
CREATE INDEX idx_invoices_order_id ON invoices(order_id);
CREATE INDEX idx_reviews_product_id ON reviews(product_id);
CREATE INDEX idx_reviews_rating ON reviews(rating);
CREATE INDEX idx_reviews_created_at ON reviews(created_at);
CREATE INDEX idx_pr_applications_status ON pr_applications(status);
CREATE INDEX idx_pr_applications_reference_id ON pr_applications(reference_id);
CREATE INDEX idx_contacts_reference_id ON contacts(reference_id);

-- ============================================
-- Seed data
-- ============================================

-- Pack options
INSERT INTO pack_options (name, size, discount_pct, badge) VALUES
  ('single', 1, 0, NULL),
  ('4-pack', 4, 5, 'Save 5%'),
  ('12-pack', 12, 10, 'Save 10%')
ON CONFLICT (name) DO NOTHING;

-- Pincode zones (metro prefixes)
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

-- ============================================
-- Note: products, product_images, company_details, admin_users
-- seed data should be populated from frontend/src/data/folkData.ts
-- and your company details via a separate seed script or admin panel.
-- ============================================
