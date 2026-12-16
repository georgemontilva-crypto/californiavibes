-- Flor y baretos llevan un único COA (FESA Labs). Quedaban visibles reportes
-- viejos subidos a mano desde el panel (archivos en R2), que la 0009 y la 0010
-- no cubrían. Se ocultan (no se borran): se pueden republicar en /admin/lab-reports.
UPDATE `lab_reports` r JOIN `products` p ON p.`id` = r.`productId` SET r.`published` = 0 WHERE p.`collection` IN ('CBG Flower','CBG Flower 30ct Jars') AND r.`fileUrl` NOT LIKE '/coa/flower-cbg/%';
--> statement-breakpoint
UPDATE `lab_reports` r JOIN `products` p ON p.`id` = r.`productId` SET r.`published` = 0 WHERE p.`collection` IN ('Pre-Rolls','Pre-Roll Tubes') AND r.`fileUrl` NOT LIKE '/coa/pre-roll-cbg/%';
