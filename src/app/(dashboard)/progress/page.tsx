import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { CEFRBadge } from "@/components/ui/Badge";
import { CEFRProgress } from "@/components/ui/CEFRProgress";
import type { CEFRLevel } from "@/types";

export default async function ProgressPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/auth/login");

  const [profileRes, progressRes, vocabRes, historyRes, sessionsRes] =
    await Promise.all([
      supabase
        .from("volunteer_profiles")
        .select("*")
        .eq("user_id", user.id)
        .maybeSingle(),
      supabase
        .from("progress_records")
        .select("*")
        .eq("volunteer_id", user.id)
        .order("recorded_at", { ascending: false })
        .limit(1)
        .maybeSingle(),
      supabase
        .from("vocabulary_progress")
        .select("*")
        .eq("volunteer_id", user.id)
        .order("added_at", { ascending: false })
        .limit(20),
      supabase
        .from("cefr_level_history")
        .select("*")
        .eq("volunteer_id", user.id)
        .order("changed_at", { ascending: false }),
      supabase
        .from("session_activities")
        .select("*")
        .eq("volunteer_id", user.id)
        .order("recorded_at", { ascending: false })
        .limit(5),
    ]);

  const profile = profileRes.data;
  const latestProgress = progressRes.data;
  const vocabulary = vocabRes.data ?? [];
  const levelHistory = historyRes.data ?? [];
  const recentSessions = sessionsRes.data ?? [];

  if (!profile) {
    return (
      <div className="text-center py-16 text-gray-500">
        Complete your profile to track your progress.
      </div>
    );
  }

  const currentLevel = (profile.french_level as CEFRLevel) ?? "A1";

  const stats = [
    { label: "Current level", value: currentLevel },
    { label: "Vocabulary mastered", value: latestProgress?.vocabulary_count ?? 0 },
    { label: "Total hours", value: `${profile.total_hours ?? 0}h` },
    { label: "Projects completed", value: profile.completed_projects ?? 0 },
  ];

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">Language Progress</h1>
        <CEFRBadge level={currentLevel} />
      </div>

      {/* CEFR Progress Bar */}
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <h2 className="text-sm font-semibold text-gray-700 mb-4">CEFR Level Journey</h2>
        <CEFRProgress current={currentLevel} />
      </div>

      {/* Stats grid */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        {stats.map(({ label, value }) => (
          <div key={label} className="bg-white rounded-lg border border-gray-200 p-4">
            <div className="text-xl font-bold text-gray-900">{value}</div>
            <div className="text-xs text-gray-500 mt-1">{label}</div>
          </div>
        ))}
      </div>

      {/* Level history */}
      {levelHistory.length > 0 && (
        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <h2 className="text-sm font-semibold text-gray-700 mb-4">Level history</h2>
          <div className="space-y-2">
            {levelHistory.map((h) => (
              <div
                key={h.id}
                className="flex items-center justify-between text-sm py-2 border-b border-gray-50 last:border-0"
              >
                <div className="flex items-center gap-2">
                  <CEFRBadge level={h.previous_level as CEFRLevel} />
                  <span className="text-gray-400">→</span>
                  <CEFRBadge level={h.new_level as CEFRLevel} />
                </div>
                <span className="text-xs text-gray-400">
                  {new Date(h.changed_at).toLocaleDateString()}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Recent sessions */}
      {recentSessions.length > 0 && (
        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <h2 className="text-sm font-semibold text-gray-700 mb-4">Recent sessions</h2>
          <div className="space-y-2">
            {recentSessions.map((s) => (
              <div
                key={s.id}
                className="flex items-center justify-between text-sm py-2 border-b border-gray-50 last:border-0"
              >
                <div className="flex items-center gap-3">
                  <span className="text-gray-700 font-medium">{s.duration}h</span>
                  <span className="text-gray-500">
                    {s.vocabulary_learned?.length ?? 0} words learned
                  </span>
                </div>
                <div className="flex items-center gap-3">
                  <ConversationQuality score={s.conversation_quality} />
                  <span className="text-xs text-gray-400">
                    {new Date(s.recorded_at).toLocaleDateString()}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Vocabulary */}
      {vocabulary.length > 0 && (
        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <h2 className="text-sm font-semibold text-gray-700 mb-4">
            Recent vocabulary ({vocabulary.length} shown)
          </h2>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {vocabulary.map((v) => (
              <div
                key={v.id}
                className="flex items-center justify-between p-2.5 rounded-md bg-gray-50"
              >
                <div>
                  <span className="font-medium text-gray-900 text-sm">{v.word}</span>
                  <span className="text-gray-400 text-sm mx-2">→</span>
                  <span className="text-gray-600 text-sm">{v.translation}</span>
                </div>
                <MasteryDots level={v.mastery_level} />
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function ConversationQuality({ score }: { score: number | null }) {
  if (score == null) return null;
  const stars = Math.round(score);
  return (
    <span className="text-xs text-yellow-500">{"★".repeat(stars)}{"☆".repeat(5 - stars)}</span>
  );
}

function MasteryDots({ level }: { level: number }) {
  const filled = Math.round((level / 100) * 5);
  return (
    <div className="flex gap-0.5">
      {Array.from({ length: 5 }).map((_, i) => (
        <div
          key={i}
          className={`w-2 h-2 rounded-full ${i < filled ? "bg-blue-500" : "bg-gray-200"}`}
        />
      ))}
    </div>
  );
}
