-- Sample tracks for RBMusic (safe to run multiple times)
INSERT INTO tracks (roblox_id, title, artist, genre, duration_seconds, is_published, description)
VALUES
  ('1843529634', 'After Dark (Clean Loop)', 'Community pick', 'electronic', 183, TRUE, 'Популярный трек для атмосферных плейсов. Проверьте доступность аудио в вашем опыте Roblox перед публикацией.'),
  ('9043887091', 'Lo-fi Chill Beat', 'RBMusic Catalog', 'lofi', 142, TRUE, 'Спокойный фон для лобби, витрин и социальных карт.'),
  ('5410086218', 'Arcade Rush', 'RBMusic Catalog', 'electronic', 126, TRUE, 'Быстрый ритм для обби и аркадных режимов.'),
  ('7029017448', 'Soft Piano Ambient', 'RBMusic Catalog', 'ambient', 164, TRUE, 'Тихий фон для сюжетных и showcase-карт.'),
  ('9039983630', 'Night Drive Synth', 'RBMusic Catalog', 'synthwave', 154, TRUE, 'Синтвейв для городских и неоновых сцен.'),
  ('1848354536', 'Acoustic Morning', 'RBMusic Catalog', 'acoustic', 131, TRUE, 'Легкая акустика для спокойных социальных пространств.')
ON CONFLICT (roblox_id) DO NOTHING;
