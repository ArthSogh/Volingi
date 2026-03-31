import { NextResponse } from "next/server";

export async function POST(request: Request) {
  const { text, sourceLang, targetLang } = await request.json();

  if (!text || !sourceLang || !targetLang) {
    return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
  }

  const apiKey = process.env.TRANSLATION_API_KEY;
  if (!apiKey) {
    return NextResponse.json({ error: "Translation API not configured" }, { status: 503 });
  }

  const res = await fetch(
    `https://translation.googleapis.com/language/translate/v2?key=${apiKey}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ q: text, source: sourceLang, target: targetLang, format: "text" }),
    }
  );

  if (!res.ok) {
    return NextResponse.json({ error: "Translation request failed" }, { status: 502 });
  }

  const data = await res.json();
  const translatedText = data.data?.translations?.[0]?.translatedText ?? "";

  return NextResponse.json({ originalText: text, translatedText, sourceLang, targetLang, confidence: 1.0 });
}
