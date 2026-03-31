import { createClient } from "@/lib/supabase/client";
import type { CEFRLevel, ProgressRecord, VocabularyProgress } from "@/types";

export interface SessionActivity {
  volunteerId: string;
  projectId: string;
  duration: number;
  vocabularyLearned: string[];
  conversationQuality: number;
}

export interface ProgressMetrics {
  currentCEFRLevel: CEFRLevel;
  vocabularyMastered: number;
  totalSessionHours: number;
  projectsCompleted: number;
  levelImprovement: number;
}

export interface VocabularyItem {
  word: string;
  translation: string;
  context: string;
  masteryLevel: number;
}

const CEFR_ORDER: CEFRLevel[] = ["A1", "A2", "B1", "B2", "C1", "C2"];

const VOCABULARY_BENCHMARKS: Record<CEFRLevel, number> = {
  A1: 500,
  A2: 1000,
  B1: 2000,
  B2: 4000,
  C1: 8000,
  C2: 16000,
};

function calculateVocabularyScore(vocabularyCount: number): number {
  if (vocabularyCount >= VOCABULARY_BENCHMARKS.C2) return 100;
  if (vocabularyCount >= VOCABULARY_BENCHMARKS.C1) return 90;
  if (vocabularyCount >= VOCABULARY_BENCHMARKS.B2) return 75;
  if (vocabularyCount >= VOCABULARY_BENCHMARKS.B1) return 60;
  if (vocabularyCount >= VOCABULARY_BENCHMARKS.A2) return 40;
  if (vocabularyCount >= VOCABULARY_BENCHMARKS.A1) return 20;
  return (vocabularyCount / VOCABULARY_BENCHMARKS.A1) * 20;
}

function calculateSessionScore(totalHours: number): number {
  const benchmarkHours = 200;
  return Math.min(100, (totalHours / benchmarkHours) * 100);
}

function getLevelAdvancementThreshold(level: CEFRLevel): number {
  const thresholds: Record<CEFRLevel, number> = {
    A1: 60,
    A2: 65,
    B1: 70,
    B2: 75,
    C1: 80,
    C2: 100,
  };
  return thresholds[level];
}

function getNextCEFRLevel(current: CEFRLevel): CEFRLevel {
  const index = CEFR_ORDER.indexOf(current);
  return index < CEFR_ORDER.length - 1 ? CEFR_ORDER[index + 1] : current;
}

export const progressService = {
  async recordSessionActivity(session: SessionActivity): Promise<void> {
    const supabase = createClient();
    const { error } = await supabase.from("session_activities").insert({
      volunteer_id: session.volunteerId,
      project_id: session.projectId,
      duration: session.duration,
      vocabulary_learned: session.vocabularyLearned,
      conversation_quality: session.conversationQuality,
      recorded_at: new Date().toISOString(),
    });

    if (error) throw new Error(error.message);
  },

  async updateCEFRLevel(volunteerId: string): Promise<CEFRLevel> {
    const supabase = createClient();
    const metrics = await progressService.getProgressMetrics(volunteerId);
    const currentLevel = metrics.currentCEFRLevel;

    const vocabularyScore = calculateVocabularyScore(metrics.vocabularyMastered);
    const sessionScore = calculateSessionScore(metrics.totalSessionHours);
    const conversationScore = metrics.levelImprovement;

    const advancementScore =
      vocabularyScore * 0.4 + sessionScore * 0.3 + conversationScore * 0.3;

    const threshold = getLevelAdvancementThreshold(currentLevel);

    if (advancementScore >= threshold) {
      const newLevel = getNextCEFRLevel(currentLevel);

      const { error } = await supabase
        .from("volunteer_profiles")
        .update({ french_level: newLevel })
        .eq("user_id", volunteerId);

      if (error) throw new Error(error.message);

      await supabase.from("cefr_level_history").insert({
        volunteer_id: volunteerId,
        previous_level: currentLevel,
        new_level: newLevel,
        changed_at: new Date().toISOString(),
      });

      return newLevel;
    }

    return currentLevel;
  },

  async getProgressMetrics(volunteerId: string): Promise<ProgressMetrics> {
    const supabase = createClient();

    const [profileRes, progressRes] = await Promise.all([
      supabase.from("volunteer_profiles").select("*").eq("user_id", volunteerId).single(),
      supabase
        .from("progress_records")
        .select("*")
        .eq("volunteer_id", volunteerId)
        .order("recorded_at", { ascending: false })
        .limit(1)
        .single(),
    ]);

    if (profileRes.error) throw new Error(profileRes.error.message);

    const profile = profileRes.data as Record<string, unknown>;
    const progress = progressRes.data as Record<string, unknown> | null;

    return {
      currentCEFRLevel: (profile.french_level as CEFRLevel) ?? "A1",
      vocabularyMastered: (progress?.vocabulary_count as number) ?? 0,
      totalSessionHours: (profile.total_hours as number) ?? 0,
      projectsCompleted: (profile.completed_projects as number) ?? 0,
      levelImprovement: (progress?.conversation_quality_avg as number) ?? 0,
    };
  },

  async addVocabulary(
    volunteerId: string,
    words: VocabularyItem[]
  ): Promise<void> {
    const supabase = createClient();
    const rows = words.map((w) => ({
      volunteer_id: volunteerId,
      word: w.word,
      translation: w.translation,
      context: w.context,
      mastery_level: w.masteryLevel,
      added_at: new Date().toISOString(),
      last_practiced_at: new Date().toISOString(),
      times_encountered: 1,
    }));

    const { error } = await supabase.from("vocabulary_progress").insert(rows);
    if (error) throw new Error(error.message);
  },

  async getProgressRecord(volunteerId: string): Promise<ProgressRecord | null> {
    const supabase = createClient();
    const { data, error } = await supabase
      .from("progress_records")
      .select("*")
      .eq("volunteer_id", volunteerId)
      .order("recorded_at", { ascending: false })
      .limit(1)
      .single();

    if (error) return null;
    return data as unknown as ProgressRecord;
  },

  async getVocabulary(volunteerId: string): Promise<VocabularyProgress[]> {
    const supabase = createClient();
    const { data, error } = await supabase
      .from("vocabulary_progress")
      .select("*")
      .eq("volunteer_id", volunteerId)
      .order("added_at", { ascending: false });

    if (error) throw new Error(error.message);
    return (data ?? []) as unknown as VocabularyProgress[];
  },
};
