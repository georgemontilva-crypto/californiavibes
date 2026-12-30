-- SoCal GAS Pre-Rolls (2 pack): cada bareto es de 1.5G, no de 1G (3G en total).
-- Igual que la 0012 para OG Kush. Usa REPLACE para no pisar otros cambios del panel.
UPDATE `products` SET
  `subtitle` = REPLACE(`subtitle`, '2 × 1G', '2 × 1.5G'),
  `description` = REPLACE(`description`, 'each one gram', 'each 1.5 grams'),
  `facts` = REPLACE(`facts`, '2 × 1 G (2 G total)', '2 × 1.5 G (3 G total)')
WHERE `slug` = 'pre-rolls-socal-gas';
