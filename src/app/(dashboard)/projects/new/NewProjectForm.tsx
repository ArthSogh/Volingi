"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { projectService } from "@/services/project.service";
import type { CEFRLevel } from "@/types";

const CEFR_LEVELS: CEFRLevel[] = ["A1", "A2", "B1", "B2", "C1", "C2"];

export function NewProjectForm({ userId }: { userId: string }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [form, setForm] = useState({
    title: "",
    description: "",
    scope: "",
    duration: 4,
    requiredLanguageLevel: "B1" as CEFRLevel,
    maxVolunteers: 2,
    city: "",
    country: "France",
    startDate: "",
    endDate: "",
  });

  function set(key: keyof typeof form, value: string | number) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    if (form.title.length < 10 || form.title.length > 100) {
      setError("Title must be between 10 and 100 characters");
      return;
    }
    if (form.description.length < 200) {
      setError("Description must be at least 200 characters");
      return;
    }

    setLoading(true);
    try {
      const project = await projectService.createProject(userId, {
        title: form.title,
        description: form.description,
        scope: form.scope,
        duration: Number(form.duration),
        requiredSkills: [],
        requiredLanguageLevel: form.requiredLanguageLevel,
        location: {
          address: "",
          city: form.city,
          postalCode: "",
          country: form.country,
          coordinates: { latitude: 0, longitude: 0 },
        },
        schedule: { type: "flexible", sessions: [] },
        maxVolunteers: Number(form.maxVolunteers),
        startDate: new Date(form.startDate),
        endDate: new Date(form.endDate),
      });
      router.push(`/projects/${project.id}`);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to create project");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="bg-white rounded-lg border border-gray-200 p-6 space-y-5">
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded text-sm">
          {error}
        </div>
      )}

      <Field label="Title" hint="10–100 characters">
        <input
          type="text"
          required
          value={form.title}
          onChange={(e) => set("title", e.target.value)}
          className={inputCls}
          placeholder="e.g. French admin support for social housing office"
        />
      </Field>

      <Field label="Description" hint="Min 200 characters — describe the project, its impact, and what volunteers will do">
        <textarea
          required
          rows={5}
          value={form.description}
          onChange={(e) => set("description", e.target.value)}
          className={`${inputCls} resize-none`}
          placeholder="Describe the project in detail…"
        />
        <span className="text-xs text-gray-400">{form.description.length}/200</span>
      </Field>

      <Field label="Scope of work">
        <textarea
          rows={3}
          value={form.scope}
          onChange={(e) => set("scope", e.target.value)}
          className={`${inputCls} resize-none`}
          placeholder="Specific tasks and deliverables…"
        />
      </Field>

      <div className="grid grid-cols-2 gap-4">
        <Field label="Required French level">
          <select
            value={form.requiredLanguageLevel}
            onChange={(e) => set("requiredLanguageLevel", e.target.value as CEFRLevel)}
            className={inputCls}
          >
            {CEFR_LEVELS.map((l) => (
              <option key={l} value={l}>{l}</option>
            ))}
          </select>
        </Field>

        <Field label="Duration (weeks)">
          <input
            type="number"
            min={1}
            value={form.duration}
            onChange={(e) => set("duration", e.target.value)}
            className={inputCls}
          />
        </Field>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <Field label="Max volunteers">
          <input
            type="number"
            min={1}
            max={50}
            value={form.maxVolunteers}
            onChange={(e) => set("maxVolunteers", e.target.value)}
            className={inputCls}
          />
        </Field>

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
      </div>

      <div className="grid grid-cols-2 gap-4">
        <Field label="Start date">
          <input
            type="date"
            required
            value={form.startDate}
            onChange={(e) => set("startDate", e.target.value)}
            className={inputCls}
          />
        </Field>
        <Field label="End date">
          <input
            type="date"
            required
            value={form.endDate}
            onChange={(e) => set("endDate", e.target.value)}
            className={inputCls}
          />
        </Field>
      </div>

      <div className="flex gap-3 pt-2">
        <button
          type="submit"
          disabled={loading}
          className="bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white font-medium py-2.5 px-6 rounded-md text-sm transition-colors"
        >
          {loading ? "Posting…" : "Post project"}
        </button>
        <button
          type="button"
          onClick={() => router.back()}
          className="border border-gray-300 hover:border-gray-400 text-gray-700 font-medium py-2.5 px-6 rounded-md text-sm transition-colors"
        >
          Cancel
        </button>
      </div>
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
