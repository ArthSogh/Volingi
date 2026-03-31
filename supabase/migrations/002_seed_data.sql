-- ─── Demo Seed Data (Hackathon) ───────────────────────────────────────────────
-- 3 nonprofits · 5 volunteers · 4 projects · assignments · progress · vocab

CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- ─── Auth Users ──────────────────────────────────────────────────────────────

INSERT INTO auth.users (
  instance_id, id, aud, role, email, encrypted_password,
  email_confirmed_at, raw_app_meta_data, raw_user_meta_data,
  created_at, updated_at, confirmation_token, recovery_token
) VALUES
  -- Nonprofits
  ('00000000-0000-0000-0000-000000000000', 'aaaaaaaa-0001-0000-0000-000000000000',
   'authenticated', 'authenticated', 'contact@alliancefrancaise-mtl.ca',
   extensions.crypt('Demo1234!', extensions.gen_salt('bf')), NOW(),
   '{"provider":"email","providers":["email"]}', '{}', NOW(), NOW(), '', ''),

  ('00000000-0000-0000-0000-000000000000', 'aaaaaaaa-0002-0000-0000-000000000000',
   'authenticated', 'authenticated', 'benevoles@banq.qc.ca',
   extensions.crypt('Demo1234!', extensions.gen_salt('bf')), NOW(),
   '{"provider":"email","providers":["email"]}', '{}', NOW(), NOW(), '', ''),

  ('00000000-0000-0000-0000-000000000000', 'aaaaaaaa-0003-0000-0000-000000000000',
   'authenticated', 'authenticated', 'info@reseau-naf.org',
   extensions.crypt('Demo1234!', extensions.gen_salt('bf')), NOW(),
   '{"provider":"email","providers":["email"]}', '{}', NOW(), NOW(), '', ''),

  -- Volunteers
  ('00000000-0000-0000-0000-000000000000', 'bbbbbbbb-0001-0000-0000-000000000000',
   'authenticated', 'authenticated', 'sophie.dubois@example.com',
   extensions.crypt('Demo1234!', extensions.gen_salt('bf')), NOW(),
   '{"provider":"email","providers":["email"]}', '{}', NOW(), NOW(), '', ''),

  ('00000000-0000-0000-0000-000000000000', 'bbbbbbbb-0002-0000-0000-000000000000',
   'authenticated', 'authenticated', 'james.obrien@example.com',
   extensions.crypt('Demo1234!', extensions.gen_salt('bf')), NOW(),
   '{"provider":"email","providers":["email"]}', '{}', NOW(), NOW(), '', ''),

  ('00000000-0000-0000-0000-000000000000', 'bbbbbbbb-0003-0000-0000-000000000000',
   'authenticated', 'authenticated', 'isabelle.nguyen@example.com',
   extensions.crypt('Demo1234!', extensions.gen_salt('bf')), NOW(),
   '{"provider":"email","providers":["email"]}', '{}', NOW(), NOW(), '', ''),

  ('00000000-0000-0000-0000-000000000000', 'bbbbbbbb-0004-0000-0000-000000000000',
   'authenticated', 'authenticated', 'mohammed.khalil@example.com',
   extensions.crypt('Demo1234!', extensions.gen_salt('bf')), NOW(),
   '{"provider":"email","providers":["email"]}', '{}', NOW(), NOW(), '', ''),

  ('00000000-0000-0000-0000-000000000000', 'bbbbbbbb-0005-0000-0000-000000000000',
   'authenticated', 'authenticated', 'yuki.sato@example.com',
   extensions.crypt('Demo1234!', extensions.gen_salt('bf')), NOW(),
   '{"provider":"email","providers":["email"]}', '{}', NOW(), NOW(), '', '');

-- ─── User Profiles ────────────────────────────────────────────────────────────

INSERT INTO public.user_profiles (id, user_type, subscription_tier, created_at) VALUES
  ('aaaaaaaa-0001-0000-0000-000000000000', 'nonprofit',  'enterprise', NOW() - INTERVAL '8 months'),
  ('aaaaaaaa-0002-0000-0000-000000000000', 'nonprofit',  'enterprise', NOW() - INTERVAL '6 months'),
  ('aaaaaaaa-0003-0000-0000-000000000000', 'nonprofit',  'basic',      NOW() - INTERVAL '3 months'),
  ('bbbbbbbb-0001-0000-0000-000000000000', 'volunteer',  'free',       NOW() - INTERVAL '5 months'),
  ('bbbbbbbb-0002-0000-0000-000000000000', 'volunteer',  'free',       NOW() - INTERVAL '2 months'),
  ('bbbbbbbb-0003-0000-0000-000000000000', 'volunteer',  'basic',      NOW() - INTERVAL '4 months'),
  ('bbbbbbbb-0004-0000-0000-000000000000', 'volunteer',  'free',       NOW() - INTERVAL '1 month'),
  ('bbbbbbbb-0005-0000-0000-000000000000', 'volunteer',  'free',       NOW() - INTERVAL '3 weeks');

-- ─── Nonprofit Profiles ───────────────────────────────────────────────────────

INSERT INTO public.nonprofit_profiles (
  user_id, business_name, website, location, description,
  organization_type, verification_status, active_projects,
  total_volunteers_engaged, created_at, updated_at
) VALUES
  (
    'aaaaaaaa-0001-0000-0000-000000000000',
    'Alliance Française de Montréal',
    'https://www.alliancefrancaise-mtl.ca',
    '{"address":"1195 Rue Sherbrooke O","city":"Montréal","postalCode":"H3A 1H9","country":"Canada","coordinates":{"latitude":45.5017,"longitude":-73.5673}}',
    'L''Alliance Française de Montréal est un centre culturel et linguistique dédié à la promotion de la langue française et des cultures francophones au Québec. Nous offrons des cours, des ateliers et des événements culturels pour renforcer la maîtrise du français dans la communauté.',
    'nonprofit', 'verified', 2, 47,
    NOW() - INTERVAL '8 months', NOW()
  ),
  (
    'aaaaaaaa-0002-0000-0000-000000000000',
    'Bibliothèque et Archives nationales du Québec',
    'https://www.banq.qc.ca',
    '{"address":"475 Boul. De Maisonneuve E","city":"Montréal","postalCode":"H2L 5C4","country":"Canada","coordinates":{"latitude":45.5161,"longitude":-73.5617}}',
    'BAnQ est la mémoire collective du Québec. Notre institution nationale rassemble, conserve et diffuse le patrimoine documentaire québécois. Nous recrutons des bénévoles bilingues pour nous aider à numériser et traduire des documents historiques précieux pour les générations futures.',
    'public_institution', 'verified', 2, 83,
    NOW() - INTERVAL '6 months', NOW()
  ),
  (
    'aaaaaaaa-0003-0000-0000-000000000000',
    'Réseau d''intégration des nouveaux arrivants francophones',
    'https://www.reseau-naf.org',
    '{"address":"4000 Rue Sherbrooke E","city":"Montréal","postalCode":"H1X 2A2","country":"Canada","coordinates":{"latitude":45.5621,"longitude":-73.5472}}',
    'Le Réseau NAF accompagne les nouveaux arrivants francophones dans leur intégration à la société québécoise. Nos bénévoles offrent un soutien linguistique, culturel et pratique pour faciliter l''adaptation des immigrants et réfugiés dans leur nouveau milieu de vie.',
    'ngo', 'verified', 1, 29,
    NOW() - INTERVAL '3 months', NOW()
  );

-- ─── Volunteer Profiles ───────────────────────────────────────────────────────

INSERT INTO public.volunteer_profiles (
  user_id, name, age, french_level, other_languages,
  location, skills, bio, availability,
  completed_projects, total_hours, created_at, updated_at
) VALUES
  (
    'bbbbbbbb-0001-0000-0000-000000000000',
    'Sophie Dubois', 28, 'B2',
    ARRAY['English', 'Spanish'],
    '{"address":"3500 Rue University","city":"Montréal","postalCode":"H3A 2A7","country":"Canada","coordinates":{"latitude":45.5048,"longitude":-73.5772}}',
    '[{"category":"education","name":"Enseignement des langues","experienceYears":4},{"category":"administrative","name":"Rédaction et correction","experienceYears":3}]',
    'Enseignante de langues passionnée, je souhaite mettre mes compétences au service d''organismes qui valorisent le français. J''adore travailler avec des apprenants de tous niveaux et trouver des méthodes pédagogiques adaptées à chacun.',
    '{"daysOfWeek":[2,4,6],"hoursPerWeek":8,"startDate":"2026-04-01"}',
    5, 62.50,
    NOW() - INTERVAL '5 months', NOW()
  ),
  (
    'bbbbbbbb-0002-0000-0000-000000000000',
    'James O''Brien', 34, 'A2',
    ARRAY['English'],
    '{"address":"1200 Rue McGill College","city":"Montréal","postalCode":"H3B 4G7","country":"Canada","coordinates":{"latitude":45.5016,"longitude":-73.5706}}',
    '[{"category":"technology","name":"Développement logiciel","experienceYears":8},{"category":"other","name":"Gestion de projet","experienceYears":5}]',
    'Développeur logiciel anglophone vivant à Montréal depuis deux ans, j''apprends le français et veux pratiquer tout en aidant la communauté. Je suis motivé, ponctuel et toujours prêt à apprendre de nouvelles choses.',
    '{"daysOfWeek":[1,3,5],"hoursPerWeek":5,"startDate":"2026-04-15"}',
    1, 12.00,
    NOW() - INTERVAL '2 months', NOW()
  ),
  (
    'bbbbbbbb-0003-0000-0000-000000000000',
    'Isabelle Nguyen', 25, 'C1',
    ARRAY['English', 'Vietnamese', 'Mandarin'],
    '{"address":"5160 Boul. Décarie","city":"Montréal","postalCode":"H3X 2H9","country":"Canada","coordinates":{"latitude":45.4832,"longitude":-73.6224}}',
    '[{"category":"administrative","name":"Traduction et interprétation","experienceYears":3},{"category":"legal","name":"Rédaction juridique","experienceYears":1}]',
    'Traductrice professionnelle spécialisée dans les langues romanes et asiatiques. Parfaitement bilingue français-anglais avec une maîtrise avancée du vietnamien et du mandarin. Je m''engage à soutenir les organismes qui valorisent le multilinguisme et l''inclusion culturelle.',
    '{"daysOfWeek":[1,2,3,4,5],"hoursPerWeek":12,"startDate":"2026-04-01"}',
    8, 104.75,
    NOW() - INTERVAL '4 months', NOW()
  ),
  (
    'bbbbbbbb-0004-0000-0000-000000000000',
    'Mohammed Khalil', 31, 'B1',
    ARRAY['Arabic', 'English'],
    '{"address":"3801 Rue University","city":"Montréal","postalCode":"H3A 2B4","country":"Canada","coordinates":{"latitude":45.5063,"longitude":-73.5765}}',
    '[{"category":"medical","name":"Santé communautaire","experienceYears":6},{"category":"other","name":"Travail social","experienceYears":4}]',
    'Travailleur social d''origine marocaine, je comprends les défis auxquels font face les nouveaux arrivants. Mon expérience en santé communautaire et mon bilinguisme arabe-anglais me permettent d''offrir un appui précieux aux organismes d''intégration.',
    '{"daysOfWeek":[3,4,6],"hoursPerWeek":6,"startDate":"2026-05-01"}',
    2, 23.00,
    NOW() - INTERVAL '1 month', NOW()
  ),
  (
    'bbbbbbbb-0005-0000-0000-000000000000',
    'Yuki Sato', 22, 'A1',
    ARRAY['Japanese', 'English'],
    '{"address":"2900 Boul. Édouard-Montpetit","city":"Montréal","postalCode":"H3T 1J4","country":"Canada","coordinates":{"latitude":45.5026,"longitude":-73.6131}}',
    '[{"category":"technology","name":"Design graphique","experienceYears":2},{"category":"other","name":"Photographie","experienceYears":3}]',
    'Étudiante japonaise en design à l''Université de Montréal, je veux améliorer mon français tout en contribuant à des projets créatifs. J''apporte mes compétences visuelles et ma perspective internationale pour enrichir les équipes bénévoles.',
    '{"daysOfWeek":[2,5,6],"hoursPerWeek":4,"startDate":"2026-04-10"}',
    0, 0.00,
    NOW() - INTERVAL '3 weeks', NOW()
  );

-- ─── Projects ─────────────────────────────────────────────────────────────────

INSERT INTO public.projects (
  id, nonprofit_id, title, description, scope, duration,
  required_skills, required_language_level, location, schedule,
  status, max_volunteers, current_volunteers,
  start_date, end_date, preparation_materials, created_at, updated_at
) VALUES
  (
    'cccccccc-0001-0000-0000-000000000000',
    'aaaaaaaa-0001-0000-0000-000000000000',
    'Ateliers de conversation pour nouveaux arrivants',
    'L''Alliance Française de Montréal recherche des bénévoles pour animer des ateliers de conversation française destinés aux nouveaux arrivants de niveau A2 à B1. Les sessions hebdomadaires de 90 minutes visent à renforcer la confiance des participants en situation de communication orale dans des contextes de la vie quotidienne : transport, administration, santé, travail. Les bénévoles reçoivent une formation préalable et des supports pédagogiques adaptés.',
    'Animation d''ateliers de conversation en groupe de 6 à 8 participants, préparation des activités thématiques, suivi informel des progrès.',
    8,
    '[{"category":"education","name":"Enseignement ou animation","experienceYears":1}]',
    'A2',
    '{"address":"1195 Rue Sherbrooke O","city":"Montréal","postalCode":"H3A 1H9","country":"Canada","coordinates":{"latitude":45.5017,"longitude":-73.5673}}',
    '{"type":"fixed","sessions":[{"dayOfWeek":2,"startTime":"18:00","endTime":"19:30","recurrence":"weekly"},{"dayOfWeek":6,"startTime":"10:00","endTime":"11:30","recurrence":"weekly"}]}',
    'open', 4, 2,
    NOW() + INTERVAL '2 weeks', NOW() + INTERVAL '10 weeks',
    '[{"type":"document","title":"Guide du bénévole animateur","url":"https://alliancefrancaise-mtl.ca/guides/benevole.pdf","description":"Protocoles d''animation et activités clés en main"},{"type":"vocabulary_list","title":"Vocabulaire de la vie quotidienne A2-B1","url":"https://alliancefrancaise-mtl.ca/ressources/vocab-a2b1.pdf","description":"Liste thématique de 500 mots essentiels"}]',
    NOW() - INTERVAL '3 weeks', NOW()
  ),
  (
    'cccccccc-0002-0000-0000-000000000000',
    'aaaaaaaa-0002-0000-0000-000000000000',
    'Numérisation et indexation de documents patrimoniaux',
    'BAnQ lance un grand projet de numérisation de fonds d''archives historiques du Bas-Canada (1791–1840). Nous cherchons des bénévoles capables de lire, transcrire et indexer des documents manuscrits en français ancien. Ce travail minutieux contribue à rendre accessibles des milliers de pages de notre patrimoine documentaire collectif. Une formation aux outils de numérisation et à la paléographie de base est fournie. Niveau C1 requis pour comprendre les tournures d''époque.',
    'Transcription de documents manuscrits, indexation par mots-clés dans notre système de gestion documentaire, contrôle de qualité des lots traités par d''autres bénévoles.',
    12,
    '[{"category":"administrative","name":"Transcription ou archivage","experienceYears":0},{"category":"administrative","name":"Attention aux détails","experienceYears":0}]',
    'C1',
    '{"address":"475 Boul. De Maisonneuve E","city":"Montréal","postalCode":"H2L 5C4","country":"Canada","coordinates":{"latitude":45.5161,"longitude":-73.5617}}',
    '{"type":"flexible","sessions":[{"dayOfWeek":1,"startTime":"09:00","endTime":"12:00","recurrence":"weekly"},{"dayOfWeek":4,"startTime":"13:00","endTime":"16:00","recurrence":"weekly"}]}',
    'open', 6, 1,
    NOW() + INTERVAL '1 month', NOW() + INTERVAL '4 months',
    '[{"type":"video","title":"Introduction à la paléographie française","url":"https://banq.qc.ca/formation/paleographie-intro","description":"Vidéo de 45 min sur la lecture des manuscrits du XVIIIe siècle"},{"type":"document","title":"Manuel de transcription BAnQ","url":"https://banq.qc.ca/guides/transcription-v3.pdf","description":"Normes et conventions de transcription utilisées à BAnQ"}]',
    NOW() - INTERVAL '6 weeks', NOW()
  ),
  (
    'cccccccc-0003-0000-0000-000000000000',
    'aaaaaaaa-0003-0000-0000-000000000000',
    'Accompagnement linguistique pour immigrants francophones',
    'Le Réseau NAF met en place un programme de mentorat individuel pour aider les nouveaux arrivants francophones à naviguer les démarches administratives québécoises. Nos bénévoles accompagnent une personne ou une famille pendant 3 mois : aide à la lecture de formulaires officiels, simulation d''entretiens d''embauche, soutien pour les communications avec les services publics. Ce programme transforme des vies et renforce le tissu social de notre communauté.',
    'Suivi hebdomadaire individuel avec un nouvel arrivant, aide aux démarches administratives en français, simulation de situations communicatives du quotidien, compte-rendu mensuel à la coordination.',
    12,
    '[{"category":"other","name":"Empathie et écoute active","experienceYears":0},{"category":"administrative","name":"Connaissance des services publics québécois","experienceYears":0}]',
    'B1',
    '{"address":"4000 Rue Sherbrooke E","city":"Montréal","postalCode":"H1X 2A2","country":"Canada","coordinates":{"latitude":45.5621,"longitude":-73.5472}}',
    '{"type":"flexible","sessions":[{"dayOfWeek":3,"startTime":"17:00","endTime":"19:00","recurrence":"weekly"}]}',
    'in_progress', 10, 4,
    NOW() - INTERVAL '2 weeks', NOW() + INTERVAL '10 weeks',
    '[{"type":"document","title":"Guide des ressources pour immigrants au Québec","url":"https://reseau-naf.org/guides/ressources-immigrants.pdf","description":"Répertoire des organismes, aides et services disponibles"},{"type":"document","title":"Lexique administratif franco-québécois","url":"https://reseau-naf.org/ressources/lexique-admin.pdf","description":"Vocabulaire spécialisé pour les démarches d''immigration et d''installation"}]',
    NOW() - INTERVAL '2 months', NOW()
  ),
  (
    'cccccccc-0004-0000-0000-000000000000',
    'aaaaaaaa-0002-0000-0000-000000000000',
    'Traduction de ressources patrimoniales numérisées',
    'Dans le cadre de son mandat de diffusion du patrimoine québécois à l''international, BAnQ cherche des bénévoles pour traduire en anglais des descriptions de fonds d''archives, des notices bibliographiques et des textes de médiation culturelle. Ce travail rendra les richesses de nos collections accessibles à des chercheurs et amateurs d''histoire du monde entier. Un excellent niveau de français écrit (C1 minimum) est indispensable, ainsi qu''une très bonne maîtrise de l''anglais.',
    'Traduction de notices descriptives et textes de médiation (500 à 2000 mots par session), révision croisée avec d''autres bénévoles, livraison de lots validés à l''équipe BAnQ.',
    10,
    '[{"category":"administrative","name":"Traduction français-anglais","experienceYears":2}]',
    'C1',
    '{"address":"475 Boul. De Maisonneuve E","city":"Montréal","postalCode":"H2L 5C4","country":"Canada","coordinates":{"latitude":45.5161,"longitude":-73.5617}}',
    '{"type":"flexible","sessions":[{"dayOfWeek":2,"startTime":"10:00","endTime":"13:00","recurrence":"biweekly"},{"dayOfWeek":5,"startTime":"14:00","endTime":"17:00","recurrence":"biweekly"}]}',
    'open', 5, 1,
    NOW() + INTERVAL '3 weeks', NOW() + INTERVAL '5 months',
    '[{"type":"document","title":"Glossaire du patrimoine documentaire","url":"https://banq.qc.ca/ressources/glossaire-patrimoine.pdf","description":"Terminologie spécialisée français-anglais pour la description archivistique"}]',
    NOW() - INTERVAL '1 month', NOW()
  );

-- ─── Assignments ─────────────────────────────────────────────────────────────

INSERT INTO public.assignments (
  id, project_id, volunteer_id, status, match_score,
  accepted_at, started_at, completed_at, feedback, created_at
) VALUES
  -- Sophie (B2, teacher) → Ateliers de conversation (A2 req) — active
  (
    'dddddddd-0001-0000-0000-000000000000',
    'cccccccc-0001-0000-0000-000000000000',
    'bbbbbbbb-0001-0000-0000-000000000000',
    'active', 91.50,
    NOW() - INTERVAL '3 weeks', NOW() - INTERVAL '2 weeks',
    NULL, NULL,
    NOW() - INTERVAL '4 weeks'
  ),
  -- Isabelle (C1, translator) → Numérisation BAnQ (C1 req) — active
  (
    'dddddddd-0002-0000-0000-000000000000',
    'cccccccc-0002-0000-0000-000000000000',
    'bbbbbbbb-0003-0000-0000-000000000000',
    'active', 97.00,
    NOW() - INTERVAL '2 weeks', NOW() - INTERVAL '10 days',
    NULL, NULL,
    NOW() - INTERVAL '3 weeks'
  ),
  -- Isabelle (C1) → Traduction BAnQ (C1 req) — pending
  (
    'dddddddd-0003-0000-0000-000000000000',
    'cccccccc-0004-0000-0000-000000000000',
    'bbbbbbbb-0003-0000-0000-000000000000',
    'pending', 98.50,
    NULL, NULL, NULL, NULL,
    NOW() - INTERVAL '5 days'
  ),
  -- Mohammed (B1, social work) → Accompagnement Réseau NAF (B1 req) — active
  (
    'dddddddd-0004-0000-0000-000000000000',
    'cccccccc-0003-0000-0000-000000000000',
    'bbbbbbbb-0004-0000-0000-000000000000',
    'active', 88.00,
    NOW() - INTERVAL '10 days', NOW() - INTERVAL '1 week',
    NULL, NULL,
    NOW() - INTERVAL '2 weeks'
  ),
  -- Sophie (B2) → past completed project on Réseau NAF — completed
  (
    'dddddddd-0005-0000-0000-000000000000',
    'cccccccc-0003-0000-0000-000000000000',
    'bbbbbbbb-0001-0000-0000-000000000000',
    'completed', 87.25,
    NOW() - INTERVAL '4 months', NOW() - INTERVAL '3 months 3 weeks',
    NOW() - INTERVAL '1 month',
    '{"rating":5,"comment":"Sophie a été extraordinaire avec nos apprenants. Sa patience et sa pédagogie ont fait une vraie différence.","languagePracticeQuality":5,"projectImpact":5,"wouldRecommend":true}',
    NOW() - INTERVAL '4 months 1 week'
  ),
  -- James (A2) → Ateliers de conversation (A2 req) — accepted
  (
    'dddddddd-0006-0000-0000-000000000000',
    'cccccccc-0001-0000-0000-000000000000',
    'bbbbbbbb-0002-0000-0000-000000000000',
    'accepted', 72.00,
    NOW() - INTERVAL '1 week',
    NULL, NULL, NULL,
    NOW() - INTERVAL '2 weeks'
  );

-- ─── Progress Records ─────────────────────────────────────────────────────────

INSERT INTO public.progress_records (
  id, volunteer_id, recorded_at, cefr_level, vocabulary_count,
  total_session_hours, projects_completed, conversation_quality_avg,
  assessment_scores
) VALUES
  -- Sophie — progression de A2 à B2 sur 5 mois
  (
    'eeeeeeee-0001-0000-0000-000000000000',
    'bbbbbbbb-0001-0000-0000-000000000000',
    NOW() - INTERVAL '4 months',
    'B1', 1240, 28.00, 2, 3.80,
    '[{"skill":"listening","score":82,"assessedAt":"2025-11-30"},{"skill":"speaking","score":74,"assessedAt":"2025-11-30"},{"skill":"reading","score":88,"assessedAt":"2025-11-30"},{"skill":"writing","score":79,"assessedAt":"2025-11-30"}]'::jsonb
  ),
  (
    'eeeeeeee-0002-0000-0000-000000000000',
    'bbbbbbbb-0001-0000-0000-000000000000',
    NOW() - INTERVAL '1 month',
    'B2', 1870, 62.50, 5, 4.20,
    '[{"skill":"listening","score":91,"assessedAt":"2026-02-28"},{"skill":"speaking","score":86,"assessedAt":"2026-02-28"},{"skill":"reading","score":93,"assessedAt":"2026-02-28"},{"skill":"writing","score":88,"assessedAt":"2026-02-28"}]'::jsonb
  ),
  -- James — progrès depuis A1
  (
    'eeeeeeee-0003-0000-0000-000000000000',
    'bbbbbbbb-0002-0000-0000-000000000000',
    NOW() - INTERVAL '1 month',
    'A2', 340, 12.00, 1, 2.90,
    '[{"skill":"listening","score":48,"assessedAt":"2026-02-28"},{"skill":"speaking","score":41,"assessedAt":"2026-02-28"},{"skill":"reading","score":55,"assessedAt":"2026-02-28"},{"skill":"writing","score":39,"assessedAt":"2026-02-28"}]'::jsonb
  ),
  -- Isabelle — niveau C1 stable
  (
    'eeeeeeee-0004-0000-0000-000000000000',
    'bbbbbbbb-0003-0000-0000-000000000000',
    NOW() - INTERVAL '2 weeks',
    'C1', 4210, 104.75, 8, 4.70,
    '[{"skill":"listening","score":96,"assessedAt":"2026-03-17"},{"skill":"speaking","score":94,"assessedAt":"2026-03-17"},{"skill":"reading","score":97,"assessedAt":"2026-03-17"},{"skill":"writing","score":95,"assessedAt":"2026-03-17"}]'::jsonb
  ),
  -- Mohammed — progression B1
  (
    'eeeeeeee-0005-0000-0000-000000000000',
    'bbbbbbbb-0004-0000-0000-000000000000',
    NOW() - INTERVAL '2 weeks',
    'B1', 780, 23.00, 2, 3.40,
    '[{"skill":"listening","score":68,"assessedAt":"2026-03-17"},{"skill":"speaking","score":62,"assessedAt":"2026-03-17"},{"skill":"reading","score":72,"assessedAt":"2026-03-17"},{"skill":"writing","score":59,"assessedAt":"2026-03-17"}]'::jsonb
  );

-- ─── CEFR Level History ───────────────────────────────────────────────────────

INSERT INTO public.cefr_level_history (id, volunteer_id, previous_level, new_level, changed_at) VALUES
  ('ffffffff-0001-0000-0000-000000000000', 'bbbbbbbb-0001-0000-0000-000000000000', 'A2', 'B1', NOW() - INTERVAL '5 months'),
  ('ffffffff-0002-0000-0000-000000000000', 'bbbbbbbb-0001-0000-0000-000000000000', 'B1', 'B2', NOW() - INTERVAL '6 weeks'),
  ('ffffffff-0003-0000-0000-000000000000', 'bbbbbbbb-0002-0000-0000-000000000000', 'A1', 'A2', NOW() - INTERVAL '5 weeks'),
  ('ffffffff-0004-0000-0000-000000000000', 'bbbbbbbb-0004-0000-0000-000000000000', 'A2', 'B1', NOW() - INTERVAL '3 weeks');

-- ─── Vocabulary Progress ─────────────────────────────────────────────────────

INSERT INTO public.vocabulary_progress (
  id, volunteer_id, word, translation, context,
  added_at, last_practiced_at, mastery_level, times_encountered
) VALUES
  -- Sophie's vocabulary
  ('11111111-0001-0000-0000-000000000000', 'bbbbbbbb-0001-0000-0000-000000000000',
   'démarche', 'administrative step / process',
   'Il faut suivre plusieurs démarches pour obtenir votre permis de travail.',
   NOW() - INTERVAL '3 months', NOW() - INTERVAL '2 days', 85, 12),
  ('11111111-0002-0000-0000-000000000000', 'bbbbbbbb-0001-0000-0000-000000000000',
   'bénévole', 'volunteer',
   'Les bénévoles jouent un rôle essentiel dans notre organisme.',
   NOW() - INTERVAL '4 months', NOW() - INTERVAL '1 day', 95, 24),
  ('11111111-0003-0000-0000-000000000000', 'bbbbbbbb-0001-0000-0000-000000000000',
   'quartier', 'neighbourhood / district',
   'Le quartier Plateau-Mont-Royal est très animé le week-end.',
   NOW() - INTERVAL '3 months', NOW() - INTERVAL '4 days', 90, 18),
  -- James's vocabulary
  ('11111111-0004-0000-0000-000000000000', 'bbbbbbbb-0002-0000-0000-000000000000',
   'épicerie', 'grocery store',
   'Je vais à l''épicerie tous les samedis matin.',
   NOW() - INTERVAL '6 weeks', NOW() - INTERVAL '3 days', 70, 8),
  ('11111111-0005-0000-0000-000000000000', 'bbbbbbbb-0002-0000-0000-000000000000',
   'guichet automatique', 'ATM / cash machine',
   'Il y a un guichet automatique au coin de la rue.',
   NOW() - INTERVAL '5 weeks', NOW() - INTERVAL '1 week', 55, 5),
  ('11111111-0006-0000-0000-000000000000', 'bbbbbbbb-0002-0000-0000-000000000000',
   'métro', 'subway / metro',
   'Je prends le métro tous les matins pour aller au travail.',
   NOW() - INTERVAL '7 weeks', NOW() - INTERVAL '1 day', 88, 15),
  -- Isabelle's vocabulary
  ('11111111-0007-0000-0000-000000000000', 'bbbbbbbb-0003-0000-0000-000000000000',
   'fonds d''archives', 'archival collection / fonds',
   'Ce fonds d''archives contient des documents remontant au XVIIe siècle.',
   NOW() - INTERVAL '2 months', NOW() - INTERVAL '1 day', 95, 30),
  ('11111111-0008-0000-0000-000000000000', 'bbbbbbbb-0003-0000-0000-000000000000',
   'paléographie', 'palaeography',
   'La paléographie est l''étude des écritures anciennes.',
   NOW() - INTERVAL '2 months', NOW() - INTERVAL '2 days', 88, 20),
  -- Mohammed's vocabulary
  ('11111111-0009-0000-0000-000000000000', 'bbbbbbbb-0004-0000-0000-000000000000',
   'renouvellement', 'renewal',
   'Le renouvellement de mon permis de séjour est prévu pour mars.',
   NOW() - INTERVAL '3 weeks', NOW() - INTERVAL '5 days', 60, 7),
  ('11111111-0010-0000-0000-000000000000', 'bbbbbbbb-0004-0000-0000-000000000000',
   'prestataire', 'service provider / welfare recipient',
   'En tant que prestataire de services, nous devons respecter ces règles.',
   NOW() - INTERVAL '2 weeks', NOW() - INTERVAL '3 days', 45, 4);

-- ─── Session Activities ───────────────────────────────────────────────────────

INSERT INTO public.session_activities (
  id, volunteer_id, project_id, duration,
  vocabulary_learned, conversation_quality, recorded_at
) VALUES
  -- Sophie's sessions on Ateliers de conversation
  ('22222222-0001-0000-0000-000000000000', 'bbbbbbbb-0001-0000-0000-000000000000',
   'cccccccc-0001-0000-0000-000000000000', 1.5,
   ARRAY['quartier','transports en commun','épicerie','pharmacie'],
   4.2, NOW() - INTERVAL '2 weeks'),
  ('22222222-0002-0000-0000-000000000000', 'bbbbbbbb-0001-0000-0000-000000000000',
   'cccccccc-0001-0000-0000-000000000000', 1.5,
   ARRAY['rendez-vous','hôpital','médecin','ordonnance'],
   4.5, NOW() - INTERVAL '1 week'),
  -- Isabelle's sessions on Numérisation BAnQ
  ('22222222-0003-0000-0000-000000000000', 'bbbbbbbb-0003-0000-0000-000000000000',
   'cccccccc-0002-0000-0000-000000000000', 3.0,
   ARRAY['paléographie','manuscrit','transcription','notaire'],
   4.8, NOW() - INTERVAL '9 days'),
  ('22222222-0004-0000-0000-000000000000', 'bbbbbbbb-0003-0000-0000-000000000000',
   'cccccccc-0002-0000-0000-000000000000', 3.0,
   ARRAY['acte de vente','cadastre','seigneurie','parchemin'],
   4.9, NOW() - INTERVAL '2 days'),
  -- Mohammed's sessions on Accompagnement NAF
  ('22222222-0005-0000-0000-000000000000', 'bbbbbbbb-0004-0000-0000-000000000000',
   'cccccccc-0003-0000-0000-000000000000', 2.0,
   ARRAY['renouvellement','formulaire','dossier','délai'],
   3.5, NOW() - INTERVAL '6 days');

-- ─── Contextual Phrases ───────────────────────────────────────────────────────

INSERT INTO public.contextual_phrases (
  id, project_type, french, translation, context, difficulty
) VALUES
  -- Ateliers de conversation (éducation)
  ('33333333-0001-0000-0000-000000000000', 'education',
   'Pourriez-vous répéter plus lentement, s''il vous plaît ?',
   'Could you please repeat that more slowly?',
   'Demande de clarification en conversation', 'A2'),
  ('33333333-0002-0000-0000-000000000000', 'education',
   'Je ne comprends pas tout à fait ce que vous voulez dire.',
   'I don''t quite understand what you mean.',
   'Incompréhension partielle', 'B1'),
  ('33333333-0003-0000-0000-000000000000', 'education',
   'En d''autres termes, vous souhaiteriez que…',
   'In other words, you would like…',
   'Reformulation pour vérifier la compréhension', 'B2'),
  -- Accompagnement administratif (ngo)
  ('33333333-0004-0000-0000-000000000000', 'ngo',
   'Quels documents dois-je fournir pour cette demande ?',
   'What documents do I need to provide for this application?',
   'Démarche administrative', 'A2'),
  ('33333333-0005-0000-0000-000000000000', 'ngo',
   'Mon dossier est-il complet ? Il manque peut-être une pièce justificative.',
   'Is my file complete? There might be a supporting document missing.',
   'Suivi de dossier administratif', 'B1'),
  ('33333333-0006-0000-0000-000000000000', 'ngo',
   'Suite à votre demande, nous vous informons que votre dossier est en cours de traitement.',
   'Further to your request, we inform you that your file is being processed.',
   'Correspondance officielle', 'C1'),
  -- Archives et patrimoine (public_institution)
  ('33333333-0007-0000-0000-000000000000', 'public_institution',
   'Ce document est rédigé en français du XVIIIe siècle.',
   'This document is written in 18th-century French.',
   'Description paléographique', 'C1'),
  ('33333333-0008-0000-0000-000000000000', 'public_institution',
   'Veuillez noter que la graphie d''époque diffère de l''orthographe actuelle.',
   'Please note that the historical spelling differs from current orthography.',
   'Note de transcription', 'C2');

-- ─── Translation Usage ────────────────────────────────────────────────────────

INSERT INTO public.translation_usage (
  id, volunteer_id, original_text, translated_text,
  source_lang, target_lang, used_at
) VALUES
  ('44444444-0001-0000-0000-000000000000', 'bbbbbbbb-0002-0000-0000-000000000000',
   'I need to renew my health insurance card.',
   'Je dois renouveler ma carte d''assurance maladie.',
   'en', 'fr', NOW() - INTERVAL '3 weeks'),
  ('44444444-0002-0000-0000-000000000000', 'bbbbbbbb-0002-0000-0000-000000000000',
   'Where is the nearest pharmacy?',
   'Où se trouve la pharmacie la plus proche ?',
   'en', 'fr', NOW() - INTERVAL '2 weeks'),
  ('44444444-0003-0000-0000-000000000000', 'bbbbbbbb-0004-0000-0000-000000000000',
   'ما هي المستندات المطلوبة لتجديد تصريح الإقامة؟',
   'Quels sont les documents nécessaires pour renouveler le permis de séjour ?',
   'ar', 'fr', NOW() - INTERVAL '10 days'),
  ('44444444-0004-0000-0000-000000000000', 'bbbbbbbb-0005-0000-0000-000000000000',
   '図書館はどこですか？',
   'Où se trouve la bibliothèque ?',
   'ja', 'fr', NOW() - INTERVAL '1 week');
