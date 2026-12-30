-- Fix Chamomile volume_options to match frontend format (no space before unit)
-- Standardize all volume values to '330ml' / '500ml' / '1L' so the backend
-- lookup volumeOptions.find(v => v.value === item.volumeValue) matches the
-- frontend-sent value.
UPDATE products
SET volume_options = '[
    {"value": "330ml", "label": "330ml", "priceMultiplier": 1},
    {"value": "500ml", "label": "500ml", "priceMultiplier": 1.5},
    {"value": "1L", "label": "1L", "priceMultiplier": 2.5}
  ]'::jsonb
WHERE variant = 'chamomile';

SELECT variant, volume_options FROM products WHERE variant = 'chamomile';
