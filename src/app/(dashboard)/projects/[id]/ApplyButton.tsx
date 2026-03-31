"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { projectService } from "@/services/project.service";

export function ApplyButton({
  projectId,
  volunteerId,
  matchScore,
}: {
  projectId: string;
  volunteerId: string;
  matchScore: number;
}) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleApply() {
    setLoading(true);
    setError("");
    try {
      await projectService.assignVolunteer(projectId, volunteerId, matchScore);
      router.refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to apply");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-2">
      {error && <p className="text-sm text-red-600">{error}</p>}
      <button
        onClick={handleApply}
        disabled={loading}
        className="bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white font-medium py-2.5 px-6 rounded-md text-sm transition-colors"
      >
        {loading ? "Applying…" : "Apply to this project"}
      </button>
    </div>
  );
}
