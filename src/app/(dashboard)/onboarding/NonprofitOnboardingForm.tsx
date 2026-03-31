"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { profileService } from "@/services/profile.service";

const ORG_TYPES = [
  { value: "nonprofit", label: "Nonprofit" },
  { value: "social_enterprise", label: "Social enterprise" },
  { value: "public_institution", label: "Public institution" },
  { value: "ngo", label: "NGO" },
] as const;

export function NonprofitOnboardingForm({ userId }: { userId: string }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [form, setForm] = useState({
    businessName: "",
    website: "",
    description: "",
    organizationType: "nonprofit",
    city: "",
    country: "France",
  });

  function set(key: keyof typeof form, value: string) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    const validation = profileService.validateNonprofitProfile({
      businessName: form.businessName,
      website: form.website,
      description: form.description,
      location: {
        address: "",
        city: form.city,
        postalCode: "",
        country: form.country,
        coordinates: { latitude: 0, longitude: 0 },
      },
    });

    if (!validation.isValid) {
      setError(validation.errors[0]);
      return;
    }

    setLoading(true);
    try {
      await profileService.createNonprofitProfile({
        businessName: form.businessName,
        website: form.website,
        description: form.description,
        location: {
          address: "",
          city: form.city,
          postalCode: "",
          country: form.country,
          coordinates: { latitude: 0, longitude: 0 },
        },
      });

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

      <Field label="Organisation name">
        <input
          type="text"
          required
          value={form.businessName}
          onChange={(e) => set("businessName", e.target.value)}
          className={inputCls}
          placeholder="Association Solidarité Paris"
        />
      </Field>

      <Field label="Website">
        <input
          type="url"
          required
          value={form.website}
          onChange={(e) => set("website", e.target.value)}
          className={inputCls}
          placeholder="https://yourorg.fr"
        />
      </Field>

      <Field label="Organisation type">
        <div className="grid grid-cols-2 gap-2">
          {ORG_TYPES.map(({ value, label }) => (
            <button
              key={value}
              type="button"
              onClick={() => set("organizationType", value)}
              className={`p-2.5 rounded-md border-2 text-sm font-medium transition-colors ${
                form.organizationType === value
                  ? "border-blue-500 bg-blue-50 text-blue-700"
                  : "border-gray-200 text-gray-700 hover:border-blue-300"
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </Field>

      <Field label="Description" hint="Min 100 characters — describe your mission and the kind of help you need">
        <textarea
          required
          rows={4}
          value={form.description}
          onChange={(e) => set("description", e.target.value)}
          className={`${inputCls} resize-none`}
          placeholder="We are a nonprofit focused on…"
        />
        <span className="text-xs text-gray-400">{form.description.length}/100</span>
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
