import { redirect } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { CEFRBadge, Badge } from "@/components/ui/Badge";
import { MatchScore } from "@/components/ui/MatchScore";
import { calculateMatchScore } from "@/services/matching.service";
import type { UserType, CEFRLevel, Project, VolunteerProfile } from "@/types";

export default async function ProjectsPage({
  searchParams,
}: {
  searchParams: Promise<{ level?: string; search?: string }>;
}) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/auth/login");

  const userType = (user.user_metadata?.userType ?? "volunteer") as UserType;
  const params = await searchParams;

  if (userType === "nonprofit") {
    return <NonprofitProjectsPage userId={user.id} />;
  }
  return <VolunteerProjectsPage userId={user.id} filters={params} />;
}

async function VolunteerProjectsPage({
  userId,
  filters,
}: {
  userId: string;
  filters: { level?: string; search?: string };
}) {
  const supabase = await createClient();

  const [profileRes, projectsRes] = await Promise.all([
    supabase.from("volunteer_profiles").select("*").eq("user_id", userId).maybeSingle(),
    supabase
      .from("projects")
      .select("*")
      .eq("status", "open")
      .order("created_at", { ascending: false }),
  ]);

  const profile = profileRes.data as VolunteerProfile | null;
  let projects = (projectsRes.data ?? []) as unknown as Project[];

  if (filters.level) {
    projects = projects.filter((p) => p.requiredLanguageLevel === filters.level);
  }
  if (filters.search) {
    const q = filters.search.toLowerCase();
    projects = projects.filter(
      (p) =>
        p.title.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q)
    );
  }

  const projectsWithScores = profile
    ? projects
        .map((p) => ({ project: p, score: calculateMatchScore(profile, p) }))
        .sort((a, b) => b.score - a.score)
    : projects.map((p) => ({ project: p, score: 0 }));

  const LEVELS: CEFRLevel[] = ["A1", "A2", "B1", "B2", "C1", "C2"];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">Find Projects</h1>
        {profile && (
          <div className="text-sm text-gray-500">
            Showing matches for <CEFRBadge level={profile.frenchLevel ?? "A1"} />
          </div>
        )}
      </div>

      {/* Filters */}
      <form className="flex gap-3 flex-wrap">
        <input
          name="search"
          defaultValue={filters.search}
          placeholder="Search projects…"
          className="border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 w-64"
        />
        <select
          name="level"
          defaultValue={filters.level ?? ""}
          className="border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <option value="">All levels</option>
          {LEVELS.map((l) => (
            <option key={l} value={l}>{l}</option>
          ))}
        </select>
        <button
          type="submit"
          className="bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium px-4 py-2 rounded-md transition-colors"
        >
          Filter
        </button>
      </form>

      {projectsWithScores.length === 0 ? (
        <div className="text-center py-16 text-gray-500">No projects found.</div>
      ) : (
        <div className="space-y-4">
          {projectsWithScores.map(({ project, score }) => (
            <ProjectCard key={project.id} project={project} matchScore={profile ? score : undefined} />
          ))}
        </div>
      )}
    </div>
  );
}

async function NonprofitProjectsPage({ userId }: { userId: string }) {
  const supabase = await createClient();
  const { data: projects } = await supabase
    .from("projects")
    .select("*")
    .eq("nonprofit_id", userId)
    .order("created_at", { ascending: false });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">My Projects</h1>
        <Link
          href="/projects/new"
          className="bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium px-4 py-2 rounded-md transition-colors"
        >
          ➕ New project
        </Link>
      </div>

      {(!projects || projects.length === 0) ? (
        <div className="text-center py-16">
          <p className="text-gray-500 mb-4">No projects yet.</p>
          <Link href="/projects/new" className="text-blue-600 hover:underline text-sm">
            Post your first project →
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {projects.map((p) => (
            <ProjectCard key={p.id} project={p as unknown as Project} />
          ))}
        </div>
      )}
    </div>
  );
}

function ProjectCard({
  project,
  matchScore,
}: {
  project: Project;
  matchScore?: number;
}) {
  const statusColors: Record<string, string> = {
    open: "bg-green-50 border-green-200",
    draft: "bg-gray-50 border-gray-200",
    in_progress: "bg-blue-50 border-blue-200",
    completed: "bg-gray-50 border-gray-200",
    cancelled: "bg-red-50 border-red-200",
  };

  return (
    <Link href={`/projects/${project.id}`}>
      <div
        className={`bg-white rounded-lg border p-5 hover:shadow-sm transition-all cursor-pointer ${
          statusColors[project.status] ?? "border-gray-200"
        }`}
      >
        <div className="flex items-start justify-between gap-4">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap mb-1">
              <h3 className="font-semibold text-gray-900 text-base truncate">
                {project.title}
              </h3>
              <CEFRBadge level={project.requiredLanguageLevel ?? "A1"} />
              <Badge
                variant={
                  project.status === "open"
                    ? "success"
                    : project.status === "cancelled"
                    ? "danger"
                    : "default"
                }
              >
                {project.status?.replace("_", " ")}
              </Badge>
            </div>
            <p className="text-sm text-gray-500 line-clamp-2 mt-1">
              {project.description}
            </p>
            <div className="flex items-center gap-4 mt-3 text-xs text-gray-400 flex-wrap">
              <span>📍 {project.location?.city}</span>
              <span>⏱ {project.duration}w</span>
              <span>
                👥 {project.currentVolunteers}/{project.maxVolunteers} volunteers
              </span>
            </div>
          </div>
          {matchScore !== undefined && <MatchScore score={matchScore} />}
        </div>
      </div>
    </Link>
  );
}
