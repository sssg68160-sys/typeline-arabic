-- Seed content: mirrors src/data/content.ts (stories, dialogues, minimal pairs).
-- Words/note JSON per line is kept in the app bundle; lines carry en/ar text here.
insert into public.stories (id, kind, title_en, title_ar, level, situation, minutes) values
('lost-key','story','The Lost Key','المفتاح المفقود','A1',null,4),
('first-job','story','A Rainy Day at the Market','يوم ممطر في السوق','A2',null,5),
('night-train','story','The Night Train','قطار الليل','B1',null,6),
('at-the-airport','dialogue','At the Airport','في المطار','A1','المطار',4),
('at-the-restaurant','dialogue','At the Restaurant','في المطعم','A2','المطعم',4),
('job-interview','dialogue','A Job Interview','مقابلة عمل','B1','مقابلة العمل',5)
on conflict (id) do nothing;

insert into public.story_lines (story_id, position, en, ar) values
('lost-key',1,'Sara leaves her house early every morning.','تغادر سارة منزلها باكرًا كل صباح.'),
('lost-key',2,'Today she cannot find her small key.','اليوم لا تستطيع أن تجد مفتاحها الصغير.'),
('lost-key',3,'She looks under the table and the chair.','تبحث تحت الطاولة والكرسي.'),
('lost-key',4,'Her brother Omar helps her look everywhere.','يساعدها أخوها عمر في البحث في كل مكان.'),
('lost-key',5,'The key is in her blue coat pocket.','المفتاح في جيب معطفها الأزرق.'),
('lost-key',6,'Sara smiles and puts it in her bag.','تبتسم سارة وتضعه في حقيبتها.'),
('at-the-airport',1,'Good morning. Can I see your passport, please?','صباح الخير. هل يمكنني رؤية جواز سفرك من فضلك؟'),
('at-the-airport',2,'Here you are. My flight leaves at noon.','تفضل. رحلتي تغادر عند الظهر.'),
('at-the-airport',3,'Would you like a window or aisle seat?','هل تفضل مقعدًا بجانب النافذة أم الممر؟'),
('at-the-airport',4,'A window seat, please. I love the view.','مقعد بجانب النافذة من فضلك. أحب المنظر.'),
('at-the-airport',5,'Your gate is B7. Boarding starts at eleven.','بوابتك B7. يبدأ الصعود إلى الطائرة في الحادية عشرة.'),
('at-the-airport',6,'Thank you very much for your help.','شكرًا جزيلًا لك على مساعدتك.')
on conflict (story_id, position) do nothing;

insert into public.pronunciation_exercises (word_a, word_b, a_ar, b_ar, focus, focus_ar) values
('park','bark','حديقة / يركن','ينبح / لحاء','p / b','صوت /p/ بهواء من الفم، و /b/ باهتزاز صوتي'),
('very','ferry','جدًا','عبّارة','v / f','في /v/ تلمس أسنانك العليا شفتك السفلى مع اهتزاز'),
('think','sink','يفكر','حوض / يغرق','th / s','في /θ/ يخرج طرف اللسان بين الأسنان'),
('ship','sheep','سفينة','خروف','short / long vowel','/ɪ/ قصيرة في ship و /iː/ طويلة في sheep')
on conflict do nothing;
