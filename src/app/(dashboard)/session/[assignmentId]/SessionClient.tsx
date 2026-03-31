"use client";

import { useState, useRef, useEffect } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

interface LoggedWord {
  word: string;
  translation: string;
}

interface TranslationResult {
  translatedText: string;
  confidence: number;
}

export function SessionClient({
  assignmentId,
  volunteerId,
  projectTitle,
  orgName,
  cefrLevel,
}: {
  assignmentId: string;
  volunteerId: string;
  projectTitle: string;
  orgName: string;
  cefrLevel: string;
}) {
  const router = useRouter();
  const [sessionStarted, setSessionStarted] = useState(false);
  const [startTime, setStartTime] = useState<Date | null>(null);
  const [elapsed, setElapsed] = useState(0);

  const [translateInput, setTranslateInput] = useState("");
  const [translation, setTranslation] = useState<TranslationResult | null>(null);
  const [translating, setTranslating] = useState(false);
  const [translateError, setTranslateError] = useState("");

  const [loggedWords, setLoggedWords] = useState<LoggedWord[]>([]);
  const [conversationQuality, setConversationQuality] = useState(3);
  const [ending, setEnding] = useState(false);

  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    if (sessionStarted) {
      timerRef.current = setInterval(() => {
        setElapsed((prev) => prev + 1);
      }, 1000);
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [sessionStarted]);

  function startSession() {
    setSessionStarted(true);
    setStartTime(new Date());
  }

  async function handleTranslate(e: React.FormEvent) {
    e.preventDefault();
    if (!translateInput.trim()) return;
    setTranslateError("");
    setTranslating(true);
    try {
      const res = await fetch("/api/translate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: translateInput, sourceLang: "en", targetLang: "fr" }),
      });
      if (!res.ok) throw new Error("Translation failed");
      const data = await res.json();
      setTranslation(data);
    } catch {
      setTranslateError("Translation unavailable. Check your API key configuration.");
    } finally {
      setTranslating(false);
    }
  }

  function logWord() {
    if (!translation) return;
    setLoggedWords((prev) => [
      { word: translateInput, translation: translation.translatedText },
      ...prev,
    ]);
    setTranslateInput("");
    setTranslation(null);
  }

  async function endSession() {
    if (!startTime) return;
    setEnding(true);
    const durationHours = elapsed / 3600;
    const supabase = createClient();

    try {
      await supabase.from("session_activities").insert({
        volunteer_id: volunteerId,
        project_id: assignmentId,
        duration: Math.max(0.1, durationHours),
        vocabulary_learned: loggedWords.map((w) => w.word),
        conversation_quality: conversationQuality,
        recorded_at: new Date().toISOString(),
      });

      if (loggedWords.length > 0) {
        await supabase.from("vocabulary_progress").upsert(
          loggedWords.map((w) => ({
            volunteer_id: volunteerId,
            word: w.word,
            translation: w.translation,
            context: projectTitle,
            added_at: new Date().toISOString(),
            last_practiced_at: new Date().toISOString(),
            mastery_level: 20,
            times_encountered: 1,
          })),
          { onConflict: "volunteer_id,word", ignoreDuplicates: false }
        );
      }

      await supabase
        .from("volunteer_profiles")
        .update({
          total_hours: supabase.rpc as unknown as number,
        });

      router.push(`/session/${assignmentId}/complete?words=${loggedWords.length}&minutes=${Math.round(elapsed / 60)}`);
    } catch {
      setEnding(false);
    }
  }

  function formatElapsed(s: number) {
    const h = Math.floor(s / 3600);
    const m = Math.floor((s % 3600) / 60);
    const sec = s % 60;
    if (h > 0) return `${h}:${String(m).padStart(2, "0")}:${String(sec).padStart(2, "0")}`;
    return `${String(m).padStart(2, "0")}:${String(sec).padStart(2, "0")}`;
  }

  if (!sessionStarted) {
    return (
      <div className="max-w-xl mx-auto text-center py-20 space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">{projectTitle}</h1>
          <p className="text-gray-500 mt-1">{orgName} · Level {cefrLevel}</p>
        </div>
        <p className="text-gray-600 text-sm leading-relaxed">
          When you start a session, your time will be tracked and you can log French words
          you encounter during your volunteer work.
        </p>
        <button
          onClick={startSession}
          className="bg-green-600 hover:bg-green-700 text-white font-medium py-3 px-8 rounded-md text-base transition-colors"
        >
          Start session
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-2xl space-y-6">
      {/* Session header */}
      <div className="bg-green-50 border border-green-200 rounded-lg p-4 flex items-center justify-between">
        <div>
          <div className="font-semibold text-gray-900">{projectTitle}</div>
          <div className="text-sm text-gray-500">{orgName}</div>
        </div>
        <div className="text-right">
          <div className="text-2xl font-mono font-bold text-green-700">
            {formatElapsed(elapsed)}
          </div>
          <div className="text-xs text-green-600">Session running</div>
        </div>
      </div>

      {/* Translation widget */}
      <div className="bg-white rounded-lg border border-gray-200 p-5 space-y-4">
        <h2 className="text-base font-semibold text-gray-900">Real-time translation</h2>

        <form onSubmit={handleTranslate} className="flex gap-2">
          <input
            type="text"
            value={translateInput}
            onChange={(e) => setTranslateInput(e.target.value)}
            placeholder="Type a word or phrase in English…"
            className="flex-1 border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <button
            type="submit"
            disabled={translating || !translateInput.trim()}
            className="bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white text-sm font-medium px-4 py-2 rounded-md transition-colors"
          >
            {translating ? "…" : "Translate"}
          </button>
        </form>

        {translateError && (
          <p className="text-sm text-red-600">{translateError}</p>
        )}

        {translation && (
          <div className="bg-blue-50 border border-blue-100 rounded-md p-4 space-y-3">
            <div className="flex items-start justify-between gap-4">
              <div>
                <div className="text-xs text-gray-400 mb-1">English</div>
                <div className="text-sm text-gray-700">{translateInput}</div>
              </div>
              <div className="text-blue-400">→</div>
              <div className="flex-1">
                <div className="text-xs text-gray-400 mb-1">French</div>
                <div className="text-lg font-semibold text-blue-900">
                  {translation.translatedText}
                </div>
              </div>
            </div>
            <button
              onClick={logWord}
              className="text-sm text-blue-600 hover:text-blue-800 font-medium"
            >
              + Log this word
            </button>
          </div>
        )}
      </div>

      {/* Logged words */}
      {loggedWords.length > 0 && (
        <div className="bg-white rounded-lg border border-gray-200 p-5">
          <h2 className="text-base font-semibold text-gray-900 mb-3">
            Words logged ({loggedWords.length})
          </h2>
          <div className="space-y-1.5 max-h-48 overflow-y-auto">
            {loggedWords.map((w, i) => (
              <div key={i} className="flex items-center gap-2 text-sm py-1">
                <span className="text-gray-700 font-medium">{w.word}</span>
                <span className="text-gray-400">→</span>
                <span className="text-gray-600">{w.translation}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* End session */}
      <div className="bg-white rounded-lg border border-gray-200 p-5 space-y-4">
        <h2 className="text-base font-semibold text-gray-900">End session</h2>

        <div>
          <label className="block text-sm text-gray-700 mb-2">
            How was the conversation quality?
          </label>
          <div className="flex gap-2">
            {[1, 2, 3, 4, 5].map((n) => (
              <button
                key={n}
                type="button"
                onClick={() => setConversationQuality(n)}
                className={`w-9 h-9 rounded-full text-sm font-medium border-2 transition-colors ${
                  conversationQuality === n
                    ? "border-blue-600 bg-blue-600 text-white"
                    : "border-gray-200 text-gray-500 hover:border-blue-300"
                }`}
              >
                {n}
              </button>
            ))}
          </div>
        </div>

        <button
          onClick={endSession}
          disabled={ending}
          className="bg-gray-900 hover:bg-gray-800 disabled:opacity-50 text-white font-medium py-2.5 px-6 rounded-md text-sm transition-colors"
        >
          {ending ? "Saving…" : "End session & save"}
        </button>
      </div>
    </div>
  );
}
