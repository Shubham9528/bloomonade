-- Fix Chamomile volume_options to match frontend format (space before unit)
-- Chamomile had "330ml" / "500ml" / "1L" while all other products use
-- "330 ml" / "500 ml" / "1 L". The frontend sends "330 ml", so the backend
-- lookup volumeOptions.find(v => v.value === item.volumeValue) failed for
-- Chamomile only.
UPDATE products
SET volume_options = '[
    {"value": "330 ml", "label": "330 ml", "priceMultiplier": 1},
    {"value": "500 ml", "label": "500 ml", "priceMultiplier": 1.5},
    {"value": "1 L", "label": "1 L", "priceMultiplier": 2.5}
  ]'::jsonb
WHERE variant = 'chamomile';

SELECT variant, volume_options FROM products WHERE variant = 'chamomile';
