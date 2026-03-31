import { createClient } from "@/lib/supabase/client";
import type { CEFRLevel } from "@/types";

export interface Translation {
  originalText: string;
  translatedText: string;
  sourceLang: string;
  targetLang: string;
  confidence: number;
}

export interface Phrase {
  french: string;
  translation: string;
  context: string;
  difficulty: CEFRLevel;
}

export const translationService = {
  async translate(
    text: string,
    sourceLang: string,
    targetLang: string
  ): Promise<Translation> {
    const apiKey = process.env.NEXT_PUBLIC_TRANSLATION_API_KEY;
    if (!apiKey) throw new Error("Translation API key not configured");

    const response = await fetch(
      `https://translation.googleapis.com/language/translate/v2?key=${apiKey}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          q: text,
          source: sourceLang,
          target: targetLang,
          format: "text",
        }),
      }
    );

    if (!response.ok) throw new Error("Translation request failed");

    const result = await response.json();
    const translated = result.data?.translations?.[0]?.translatedText ?? "";

    return {
      originalText: text,
      translatedText: translated,
      sourceLang,
      targetLang,
      confidence: 1.0,
    };
  },

  async getContextualPhrases(
    projectType: string,
    cefrLevel: CEFRLevel
  ): Promise<Phrase[]> {
    const supabase = createClient();
    const { data, error } = await supabase
      .from("contextual_phrases")
      .select("*")
      .eq("project_type", projectType)
      .eq("difficulty", cefrLevel);

    if (error) throw new Error(error.message);
    return (data ?? []) as unknown as Phrase[];
  },

  async recordTranslationUsage(
    volunteerId: string,
    translation: Translation
  ): Promise<void> {
    const supabase = createClient();
    const { error } = await supabase.from("translation_usage").insert({
      volunteer_id: volunteerId,
      original_text: translation.originalText,
      translated_text: translation.translatedText,
      source_lang: translation.sourceLang,
      target_lang: translation.targetLang,
      used_at: new Date().toISOString(),
    });

    if (error) throw new Error(error.message);
  },
};
