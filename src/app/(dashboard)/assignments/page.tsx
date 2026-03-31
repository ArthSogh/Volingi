import { redirect } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { CEFRBadge, Badge } from "@/components/ui/Badge";
import { MatchScore } from "@/components/ui/MatchScore";
import type { CEFRLevel, AssignmentStatus } from "@/types";

export default async function AssignmentsPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/auth/login");

  const { data: assignments } = await supabase
    .from("assignments")
    .select(
      "*, projects(id, title, description, required_language_level, location, duration, nonprofit_profiles(business_name))"
    )
    .eq("volunteer_id", user.id)
    .order("created_at", { ascending: false });

  const groups: Record<string, typeof assignments> = {
    active: [],
    accepted: [],
    pending: [],
    completed: [],
    cancelled: [],
  };

  for (const a of assignments ?? []) {
    const key = a.status as string;
    if (key in groups) groups[key]!.push(a);
  }

  const STATUS_LABELS: Record<string, string> = {
    active: "Active",
    accepted: "Accepted",
    pending: "Pending",
    completed: "Completed",
    cancelled: "Cancelled / Withdrawn",
  };

  const SHOWN_GROUPS = ["active", "accepted", "pending", "completed", "cancelled"];

  return (
    <div className="space-y-8">
      <h1 className="text-2xl font-bold text-gray-900">My Assignments</h1>

      {SHOWN_GROUPS.every((g) => (groups[g]?.length ?? 0) === 0) && (
        <div className="text-center py-16 text-gray-500">
          <p className="mb-3">No assignments yet.</p>
          <Link href="/projects" className="text-blue-600 hover:underline text-sm">
            Browse projects →
          </Link>
        </div>
      )}

      {SHOWN_GROUPS.map((statusKey) => {
        const list = groups[statusKey] ?? [];
        if (list.length === 0) return null;
        return (
          <section key={statusKey}>
            <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-3">
              {STATUS_LABELS[statusKey]} ({list.length})
            </h2>
            <div className="space-y-3">
              {list.map((a) => {
                const project = a.projects as {
                  id: string;
                  title: string;
                  description: string;
                  required_language_level: string;
                  location: { city: string };
                  duration: number;
                  nonprofit_profiles: { business_name: string } | null;
                } | null;
                return (
                  <div
                    key={a.id}
                    className="bg-white rounded-lg border border-gray-200 p-5 flex items-start justify-between gap-4"
                  >
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap mb-1">
                        <Link
                          href={`/projects/${project?.id}`}
                          className="font-semibold text-gray-900 hover:text-blue-700 text-base"
                        >
                          {project?.title ?? "Unknown project"}
                        </Link>
                        {project?.required_language_level && (
                          <CEFRBadge level={project.required_language_level as CEFRLevel} />
                        )}
                        <AssignmentStatusBadge status={a.status as AssignmentStatus} />
                      </div>
                      <p className="text-sm text-gray-500 line-clamp-2">
                        {project?.description}
                      </p>
                      <div className="flex items-center gap-4 mt-2 text-xs text-gray-400">
                        <span>🏢 {project?.nonprofit_profiles?.business_name}</span>
                        <span>📍 {project?.location?.city}</span>
                        <span>⏱ {project?.duration}w</span>
                      </div>
                    </div>
                    <div className="flex flex-col items-end gap-3 shrink-0">
                      <MatchScore score={Math.round(a.match_score ?? 0)} />
                      {a.status === "active" && (
                        <Link
                          href={`/session/${a.id}`}
                          className="text-xs bg-green-600 hover:bg-green-700 text-white font-medium px-3 py-1.5 rounded-md transition-colors"
                        >
                          Start session →
                        </Link>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        );
      })}
    </div>
  );
}

function AssignmentStatusBadge({ status }: { status: AssignmentStatus }) {
  const map: Record<AssignmentStatus, { label: string; variant: "default" | "success" | "warning" | "danger" | "info" }> = {
    pending: { label: "Pending", variant: "warning" },
    accepted: { label: "Accepted", variant: "info" },
    active: { label: "Active", variant: "success" },
    completed: { label: "Completed", variant: "default" },
    cancelled: { label: "Cancelled", variant: "danger" },
  };
  const { label, variant } = map[status] ?? { label: status, variant: "default" };
  return <Badge variant={variant}>{label}</Badge>;
}
