"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { profileService } from "@/services/profile.service";
import type { CEFRLevel } from "@/types";

const CEFR_LEVELS: CEFRLevel[] = ["A1", "A2", "B1", "B2", "C1", "C2"];

const CEFR_DESCRIPTIONS: Record<CEFRLevel, string> = {
  A1: "Beginner — basic phrases",
  A2: "Elementary — simple conversations",
  B1: "Intermediate — familiar topics",
  B2: "Upper-intermediate — fluent interaction",
  C1: "Advanced — complex language",
  C2: "Proficient — near-native",
};

export function VolunteerOnboardingForm({ userId }: { userId: string }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [form, setForm] = useState({
    name: "",
    age: "",
    frenchLevel: "B1" as CEFRLevel,
    city: "",
    country: "France",
    bio: "",
    hoursPerWeek: "5",
    skillName: "",
    skillCategory: "other",
    skillYears: "1",
  });

  function set(key: keyof typeof form, value: string) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    const age = Number(form.age);
    if (age < 18) {
      setError("You must be 18 or older to volunteer.");
      return;
    }

    setLoading(true);
    try {
      await profileService.createVolunteerProfile({
        name: form.name,
        age,
        frenchLevel: form.frenchLevel,
        otherLanguages: [],
        location: {
          address: "",
          city: form.city,
          postalCode: "",
          country: form.country,
          coordinates: { latitude: 0, longitude: 0 },
        },
        skills: form.skillName
          ? [
              {
                category: form.skillCategory as never,
                name: form.skillName,
                experienceYears: Number(form.skillYears),
              },
            ]
          : [],
        bio: form.bio,
        availability: {
          daysOfWeek: [1, 2, 3, 4, 5],
          hoursPerWeek: Number(form.hoursPerWeek),
          startDate: new Date(),
        },
      });

      // Create initial user_profile record
      router.push("/dashboard");
      router.refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to save profile");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-white rounded-lg border border-gray-200 p-6 space-y-5"
    >
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded text-sm">
          {error}
        </div>
      )}

      <div className="grid grid-cols-2 gap-4">
        <Field label="Full name">
          <input
            type="text"
            required
            value={form.name}
            onChange={(e) => set("name", e.target.value)}
            className={inputCls}
            placeholder="Marie Dupont"
          />
        </Field>
        <Field label="Age">
          <input
            type="number"
            required
            min={18}
            value={form.age}
            onChange={(e) => set("age", e.target.value)}
            className={inputCls}
            placeholder="25"
          />
        </Field>
      </div>

      <Field label="Current French level">
        <div className="grid grid-cols-3 gap-2">
          {CEFR_LEVELS.map((level) => (
            <button
              key={level}
              type="button"
              onClick={() => set("frenchLevel", level)}
              className={`p-2.5 rounded-md border-2 text-left transition-colors ${
                form.frenchLevel === level
                  ? "border-blue-500 bg-blue-50"
                  : "border-gray-200 hover:border-blue-300"
              }`}
            >
              <div className="font-bold text-sm text-gray-900">{level}</div>
              <div className="text-xs text-gray-500 mt-0.5">{CEFR_DESCRIPTIONS[level]}</div>
            </button>
          ))}
        </div>
      </Field>

      <div className="grid grid-cols-2 gap-4">
        <Field label="City">
          <input
            type="text"
            required
            value={form.city}
            onChange={(e) => set("city", e.target.value)}
            className={inputCls}
            placeholder="Paris"
          />
        </Field>
        <Field label="Country">
          <input
            type="text"
            required
            value={form.country}
            onChange={(e) => set("country", e.target.value)}
            className={inputCls}
            placeholder="France"
          />
        </Field>
      </div>

      <Field label="Bio" hint="Tell organisations a bit about yourself">
        <textarea
          rows={3}
          value={form.bio}
          onChange={(e) => set("bio", e.target.value)}
          className={`${inputCls} resize-none`}
          placeholder="I'm a software engineer passionate about…"
        />
      </Field>

      <Field label="Hours available per week">
        <input
          type="number"
          min={1}
          max={40}
          value={form.hoursPerWeek}
          onChange={(e) => set("hoursPerWeek", e.target.value)}
          className={inputCls}
        />
      </Field>

      <fieldset className="border border-gray-200 rounded-md p-4 space-y-3">
        <legend className="text-sm font-medium text-gray-700 px-1">Primary skill</legend>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Skill name">
            <input
              type="text"
              value={form.skillName}
              onChange={(e) => set("skillName", e.target.value)}
              className={inputCls}
              placeholder="e.g. Project management"
            />
          </Field>
          <Field label="Category">
            <select
              value={form.skillCategory}
              onChange={(e) => set("skillCategory", e.target.value)}
              className={inputCls}
            >
              {["medical", "education", "technology", "legal", "administrative", "other"].map(
                (c) => (
                  <option key={c} value={c} className="capitalize">
                    {c}
                  </option>
                )
              )}
            </select>
          </Field>
        </div>
        <Field label="Years of experience">
          <input
            type="number"
            min={0}
            max={50}
            value={form.skillYears}
            onChange={(e) => set("skillYears", e.target.value)}
            className={`${inputCls} w-32`}
          />
        </Field>
      </fieldset>

      <button
        type="submit"
        disabled={loading}
        className="w-full bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white font-medium py-2.5 px-6 rounded-md text-sm transition-colors"
      >
        {loading ? "Saving…" : "Complete profile"}
      </button>
    </form>
  );
}

const inputCls =
  "w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500";

function Field({
  label,
  hint,
  children,
}: {
  label: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-1">
      <label className="block text-sm font-medium text-gray-700">{label}</label>
      {hint && <p className="text-xs text-gray-400">{hint}</p>}
      {children}
    </div>
  );
}
