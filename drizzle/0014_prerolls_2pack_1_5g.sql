-- Todos los Pre-Rolls 2 pack son de 2 × 1.5G (3G en total), como dice el empaque nuevo.
-- La 0012 y la 0013 ya corrigieron OG Kush y SoCal GAS; esta cubre el resto de la línea.
-- Usa REPLACE para no pisar otros cambios hechos desde el panel.
UPDATE `products` SET
  `subtitle` = REPLACE(`subtitle`, '2 × 1G', '2 × 1.5G'),
  `description` = REPLACE(`description`, 'each one gram', 'each 1.5 grams'),
  `facts` = REPLACE(`facts`, '2 × 1 G (2 G total)', '2 × 1.5 G (3 G total)')
WHERE `collection` = 'Pre-Rolls';
