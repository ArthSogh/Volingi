
-- ─── Users (extends Supabase auth.users) ────────────────────────────────────
CREATE TABLE public.user_profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  user_type TEXT NOT NULL CHECK (user_type IN ('volunteer', 'nonprofit')),
  subscription_tier TEXT NOT NULL DEFAULT 'free' CHECK (subscription_tier IN ('free', 'basic', 'enterprise')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  last_login_at TIMESTAMPTZ
);

-- ─── Volunteer Profiles ───────────────────────────────────────────────────────
CREATE TABLE public.volunteer_profiles (
  user_id UUID PRIMARY KEY REFERENCES public.user_profiles(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  age INTEGER NOT NULL CHECK (age >= 18),
  french_level TEXT NOT NULL CHECK (french_level IN ('A1', 'A2', 'B1', 'B2', 'C1', 'C2')),
  other_languages TEXT[] NOT NULL DEFAULT '{}',
  location JSONB NOT NULL,
  skills JSONB NOT NULL DEFAULT '[]',
  bio TEXT NOT NULL DEFAULT '',
  availability JSONB NOT NULL,
  completed_projects INTEGER NOT NULL DEFAULT 0,
  total_hours NUMERIC(10, 2) NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ─── Nonprofit Profiles ───────────────────────────────────────────────────────
CREATE TABLE public.nonprofit_profiles (
  user_id UUID PRIMARY KEY REFERENCES public.user_profiles(id) ON DELETE CASCADE,
  business_name TEXT NOT NULL UNIQUE,
  website TEXT NOT NULL,
  location JSONB NOT NULL,
  description TEXT NOT NULL CHECK (length(description) >= 100),
  organization_type TEXT NOT NULL CHECK (
    organization_type IN ('nonprofit', 'social_enterprise', 'public_institution', 'ngo')
  ),
  verification_status TEXT NOT NULL DEFAULT 'pending' CHECK (
    verification_status IN ('pending', 'verified', 'rejected')
  ),
  active_projects INTEGER NOT NULL DEFAULT 0,
  total_volunteers_engaged INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ─── Projects ─────────────────────────────────────────────────────────────────
CREATE TABLE public.projects (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  nonprofit_id UUID NOT NULL REFERENCES public.nonprofit_profiles(user_id) ON DELETE CASCADE,
  title TEXT NOT NULL CHECK (length(title) BETWEEN 10 AND 100),
  description TEXT NOT NULL CHECK (length(description) >= 200),
  scope TEXT NOT NULL,
  duration INTEGER NOT NULL CHECK (duration > 0),
  required_skills JSONB NOT NULL DEFAULT '[]',
  required_language_level TEXT NOT NULL CHECK (
    required_language_level IN ('A1', 'A2', 'B1', 'B2', 'C1', 'C2')
  ),
  location JSONB NOT NULL,
  schedule JSONB NOT NULL,
  status TEXT NOT NULL DEFAULT 'draft' CHECK (
    status IN ('draft', 'open', 'in_progress', 'completed', 'cancelled')
  ),
  max_volunteers INTEGER NOT NULL CHECK (max_volunteers BETWEEN 1 AND 50),
  current_volunteers INTEGER NOT NULL DEFAULT 0,
  start_date TIMESTAMPTZ NOT NULL,
  end_date TIMESTAMPTZ NOT NULL CHECK (end_date > start_date),
  preparation_materials JSONB NOT NULL DEFAULT '[]',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ─── Assignments ─────────────────────────────────────────────────────────────
CREATE TABLE public.assignments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  volunteer_id UUID NOT NULL REFERENCES public.volunteer_profiles(user_id) ON DELETE CASCADE,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (
    status IN ('pending', 'accepted', 'active', 'completed', 'cancelled')
  ),
  match_score NUMERIC(5, 2) NOT NULL CHECK (match_score BETWEEN 0 AND 100),
  accepted_at TIMESTAMPTZ,
  started_at TIMESTAMPTZ,
  completed_at TIMESTAMPTZ,
  cancelled_at TIMESTAMPTZ,
  cancellation_reason TEXT,
  feedback JSONB,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (project_id, volunteer_id)
);

-- ─── Progress Records ─────────────────────────────────────────────────────────
CREATE TABLE public.progress_records (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  volunteer_id UUID NOT NULL REFERENCES public.volunteer_profiles(user_id) ON DELETE CASCADE,
  recorded_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  cefr_level TEXT NOT NULL CHECK (cefr_level IN ('A1', 'A2', 'B1', 'B2', 'C1', 'C2')),
  vocabulary_count INTEGER NOT NULL DEFAULT 0 CHECK (vocabulary_count >= 0),
  total_session_hours NUMERIC(10, 2) NOT NULL DEFAULT 0,
  projects_completed INTEGER NOT NULL DEFAULT 0,
  conversation_quality_avg NUMERIC(3, 2) CHECK (conversation_quality_avg BETWEEN 0 AND 5),
  assessment_scores JSONB NOT NULL DEFAULT '[]'
);

-- ─── Vocabulary Progress ─────────────────────────────────────────────────────
CREATE TABLE public.vocabulary_progress (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  volunteer_id UUID NOT NULL REFERENCES public.volunteer_profiles(user_id) ON DELETE CASCADE,
  word TEXT NOT NULL,
  translation TEXT NOT NULL,
  context TEXT NOT NULL DEFAULT '',
  added_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  last_practiced_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  mastery_level INTEGER NOT NULL DEFAULT 0 CHECK (mastery_level BETWEEN 0 AND 100),
  times_encountered INTEGER NOT NULL DEFAULT 1,
  UNIQUE (volunteer_id, word)
);

-- ─── Session Activities ───────────────────────────────────────────────────────
CREATE TABLE public.session_activities (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  volunteer_id UUID NOT NULL REFERENCES public.volunteer_profiles(user_id) ON DELETE CASCADE,
  project_id UUID NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  duration NUMERIC(6, 2) NOT NULL CHECK (duration > 0),
  vocabulary_learned TEXT[] NOT NULL DEFAULT '{}',
  conversation_quality NUMERIC(3, 2) CHECK (conversation_quality BETWEEN 0 AND 5),
  recorded_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ─── CEFR Level History ───────────────────────────────────────────────────────
CREATE TABLE public.cefr_level_history (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  volunteer_id UUID NOT NULL REFERENCES public.volunteer_profiles(user_id) ON DELETE CASCADE,
  previous_level TEXT NOT NULL CHECK (previous_level IN ('A1', 'A2', 'B1', 'B2', 'C1', 'C2')),
  new_level TEXT NOT NULL CHECK (new_level IN ('A1', 'A2', 'B1', 'B2', 'C1', 'C2')),
  changed_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ─── Contextual Phrases ───────────────────────────────────────────────────────
CREATE TABLE public.contextual_phrases (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_type TEXT NOT NULL,
  french TEXT NOT NULL,
  translation TEXT NOT NULL,
  context TEXT NOT NULL DEFAULT '',
  difficulty TEXT NOT NULL CHECK (difficulty IN ('A1', 'A2', 'B1', 'B2', 'C1', 'C2'))
);

-- ─── Translation Usage ────────────────────────────────────────────────────────
CREATE TABLE public.translation_usage (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  volunteer_id UUID NOT NULL REFERENCES public.volunteer_profiles(user_id) ON DELETE CASCADE,
  original_text TEXT NOT NULL,
  translated_text TEXT NOT NULL,
  source_lang TEXT NOT NULL,
  target_lang TEXT NOT NULL,
  used_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ─── Row Level Security ───────────────────────────────────────────────────────
ALTER TABLE public.user_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.volunteer_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.nonprofit_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.assignments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.progress_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.vocabulary_progress ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.session_activities ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.cefr_level_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.translation_usage ENABLE ROW LEVEL SECURITY;

-- Users can read/write their own profile
CREATE POLICY "Users can manage their own user_profile"
  ON public.user_profiles FOR ALL
  USING (auth.uid() = id);

CREATE POLICY "Users can manage their own volunteer_profile"
  ON public.volunteer_profiles FOR ALL
  USING (auth.uid() = user_id);

CREATE POLICY "Volunteer profiles are publicly readable"
  ON public.volunteer_profiles FOR SELECT
  USING (true);

CREATE POLICY "Users can manage their own nonprofit_profile"
  ON public.nonprofit_profiles FOR ALL
  USING (auth.uid() = user_id);

CREATE POLICY "Nonprofit profiles are publicly readable"
  ON public.nonprofit_profiles FOR SELECT
  USING (true);

CREATE POLICY "Open projects are publicly readable"
  ON public.projects FOR SELECT
  USING (status = 'open' OR auth.uid() = nonprofit_id);

CREATE POLICY "Nonprofits can manage their own projects"
  ON public.projects FOR ALL
  USING (auth.uid() = nonprofit_id);

CREATE POLICY "Volunteers can view their own assignments"
  ON public.assignments FOR SELECT
  USING (auth.uid() = volunteer_id);

CREATE POLICY "Volunteers can manage their own progress"
  ON public.progress_records FOR ALL
  USING (auth.uid() = volunteer_id);

CREATE POLICY "Volunteers can manage their own vocabulary"
  ON public.vocabulary_progress FOR ALL
  USING (auth.uid() = volunteer_id);

CREATE POLICY "Volunteers can manage their own session activities"
  ON public.session_activities FOR ALL
  USING (auth.uid() = volunteer_id);

CREATE POLICY "Volunteers can view their own CEFR history"
  ON public.cefr_level_history FOR SELECT
  USING (auth.uid() = volunteer_id);

CREATE POLICY "Volunteers can manage their own translation usage"
  ON public.translation_usage FOR ALL
  USING (auth.uid() = volunteer_id);

-- ─── Indexes ─────────────────────────────────────────────────────────────────
CREATE INDEX idx_projects_status ON public.projects(status);
CREATE INDEX idx_projects_nonprofit_id ON public.projects(nonprofit_id);
CREATE INDEX idx_projects_required_language_level ON public.projects(required_language_level);
CREATE INDEX idx_assignments_volunteer_id ON public.assignments(volunteer_id);
CREATE INDEX idx_assignments_project_id ON public.assignments(project_id);
CREATE INDEX idx_assignments_status ON public.assignments(status);
CREATE INDEX idx_progress_records_volunteer_id ON public.progress_records(volunteer_id);
CREATE INDEX idx_vocabulary_progress_volunteer_id ON public.vocabulary_progress(volunteer_id);
CREATE INDEX idx_session_activities_volunteer_id ON public.session_activities(volunteer_id);
