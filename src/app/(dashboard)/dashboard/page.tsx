import { redirect } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { CEFRBadge, Badge } from "@/components/ui/Badge";
import type { UserType, CEFRLevel, AssignmentStatus } from "@/types";

export default async function DashboardPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/auth/login");

  const userType = (user.user_metadata?.userType ?? "volunteer") as UserType;

  if (userType === "volunteer") {
    return <VolunteerDashboard userId={user.id} />;
  }
  return <NonprofitDashboard userId={user.id} />;
}

async function VolunteerDashboard({ userId }: { userId: string }) {
  const supabase = await createClient();

  const [profileRes, assignmentsRes, progressRes] = await Promise.all([
    supabase.from("volunteer_profiles").select("*").eq("user_id", userId).maybeSingle(),
    supabase
      .from("assignments")
      .select("*, projects(title, required_language_level)")
      .eq("volunteer_id", userId)
      .in("status", ["active", "accepted"])
      .limit(3),
    supabase
      .from("progress_records")
      .select("*")
      .eq("volunteer_id", userId)
      .order("recorded_at", { ascending: false })
      .limit(1)
      .maybeSingle(),
  ]);

  const profile = profileRes.data;
  const assignments = assignmentsRes.data ?? [];
  const latestProgress = progressRes.data;

  if (!profile) {
    return (
      <div className="text-center py-16">
        <h2 className="text-2xl font-bold text-gray-900 mb-3">Welcome to Volingi!</h2>
        <p className="text-gray-600 mb-6">Complete your profile to start finding volunteer projects.</p>
        <Link
          href="/onboarding"
          className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-medium py-2.5 px-5 rounded-md text-sm transition-colors"
        >
          Complete profile →
        </Link>
      </div>
    );
  }

  const stats = [
    { label: "Projects completed", value: profile.completed_projects ?? 0 },
    { label: "Total hours", value: `${profile.total_hours ?? 0}h` },
    { label: "Vocabulary", value: latestProgress?.vocabulary_count ?? 0 },
  ];

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            Bonjour, {profile.name} 👋
          </h1>
          <p className="text-gray-500 text-sm mt-1">
            Your French journey continues.
          </p>
        </div>
        <CEFRBadge level={(profile.french_level as CEFRLevel) ?? "A1"} />
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4">
        {stats.map(({ label, value }) => (
          <div key={label} className="bg-white rounded-lg border border-gray-200 p-5">
            <div className="text-2xl font-bold text-gray-900">{value}</div>
            <div className="text-sm text-gray-500 mt-1">{label}</div>
          </div>
        ))}
      </div>

      {/* Active assignments */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-base font-semibold text-gray-900">Active assignments</h2>
          <Link href="/assignments" className="text-sm text-blue-600 hover:underline">
            View all
          </Link>
        </div>
        {assignments.length === 0 ? (
          <div className="bg-white rounded-lg border border-dashed border-gray-200 p-8 text-center">
            <p className="text-gray-500 text-sm">No active assignments.</p>
            <Link
              href="/projects"
              className="mt-3 inline-flex text-sm text-blue-600 hover:underline"
            >
              Browse projects →
            </Link>
          </div>
        ) : (
          <div className="space-y-3">
            {assignments.map((a) => {
              const project = a.projects as { title: string; required_language_level: string } | null;
              return (
                <div
                  key={a.id}
                  className="bg-white rounded-lg border border-gray-200 p-4 flex items-center justify-between"
                >
                  <div>
                    <div className="font-medium text-gray-900 text-sm">
                      {project?.title ?? "Unknown project"}
                    </div>
                    <div className="text-xs text-gray-500 mt-0.5">
                      {project?.required_language_level && (
                        <CEFRBadge level={project.required_language_level as CEFRLevel} />
                      )}
                    </div>
                  </div>
                  <AssignmentStatusBadge status={a.status as AssignmentStatus} />
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Quick actions */}
      <div>
        <h2 className="text-base font-semibold text-gray-900 mb-3">Quick actions</h2>
        <div className="grid grid-cols-2 gap-3">
          <Link
            href="/projects"
            className="bg-white border border-gray-200 hover:border-blue-400 rounded-lg p-4 text-sm font-medium text-gray-700 hover:text-blue-700 transition-colors"
          >
            🔍 Find matching projects
          </Link>
          <Link
            href="/progress"
            className="bg-white border border-gray-200 hover:border-blue-400 rounded-lg p-4 text-sm font-medium text-gray-700 hover:text-blue-700 transition-colors"
          >
            📈 View language progress
          </Link>
        </div>
      </div>
    </div>
  );
}

async function NonprofitDashboard({ userId }: { userId: string }) {
  const supabase = await createClient();

  const [profileRes, projectsRes] = await Promise.all([
    supabase
      .from("nonprofit_profiles")
      .select("*")
      .eq("user_id", userId)
      .maybeSingle(),
    supabase
      .from("projects")
      .select("id, title, status, current_volunteers, max_volunteers")
      .eq("nonprofit_id", userId)
      .limit(5),
  ]);

  const profile = profileRes.data;
  const projects = projectsRes.data ?? [];

  if (!profile) {
    return (
      <div className="text-center py-16">
        <h2 className="text-2xl font-bold text-gray-900 mb-3">Welcome to Volingi!</h2>
        <p className="text-gray-600 mb-6">Set up your organisation profile to start posting projects.</p>
        <Link
          href="/onboarding"
          className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-medium py-2.5 px-5 rounded-md text-sm transition-colors"
        >
          Set up profile →
        </Link>
      </div>
    );
  }

  const openProjects = projects.filter((p) => p.status === "open").length;
  const totalVolunteers = projects.reduce((sum, p) => sum + (p.current_volunteers ?? 0), 0);

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">{profile.business_name}</h1>
          <p className="text-gray-500 text-sm mt-1 capitalize">{profile.organization_type?.replace("_", " ")}</p>
        </div>
        <VerificationBadge status={profile.verification_status} />
      </div>

      <div className="grid grid-cols-3 gap-4">
        <div className="bg-white rounded-lg border border-gray-200 p-5">
          <div className="text-2xl font-bold text-gray-900">{projects.length}</div>
          <div className="text-sm text-gray-500 mt-1">Total projects</div>
        </div>
        <div className="bg-white rounded-lg border border-gray-200 p-5">
          <div className="text-2xl font-bold text-gray-900">{openProjects}</div>
          <div className="text-sm text-gray-500 mt-1">Open projects</div>
        </div>
        <div className="bg-white rounded-lg border border-gray-200 p-5">
          <div className="text-2xl font-bold text-gray-900">{totalVolunteers}</div>
          <div className="text-sm text-gray-500 mt-1">Active volunteers</div>
        </div>
      </div>

      <div>
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-base font-semibold text-gray-900">Recent projects</h2>
          <Link href="/projects" className="text-sm text-blue-600 hover:underline">View all</Link>
        </div>
        {projects.length === 0 ? (
          <div className="bg-white rounded-lg border border-dashed border-gray-200 p-8 text-center">
            <p className="text-gray-500 text-sm">No projects yet.</p>
            <Link
              href="/projects/new"
              className="mt-3 inline-flex text-sm text-blue-600 hover:underline"
            >
              Post your first project →
            </Link>
          </div>
        ) : (
          <div className="space-y-3">
            {projects.map((p) => (
              <Link
                key={p.id}
                href={`/projects/${p.id}`}
                className="flex items-center justify-between bg-white rounded-lg border border-gray-200 p-4 hover:border-blue-300 transition-colors"
              >
                <span className="font-medium text-gray-900 text-sm">{p.title}</span>
                <div className="flex items-center gap-3">
                  <span className="text-xs text-gray-500">
                    {p.current_volunteers}/{p.max_volunteers} volunteers
                  </span>
                  <ProjectStatusBadge status={p.status} />
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>

      <div>
        <h2 className="text-base font-semibold text-gray-900 mb-3">Quick actions</h2>
        <Link
          href="/projects/new"
          className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-medium py-2.5 px-5 rounded-md text-sm transition-colors"
        >
          ➕ Post a new project
        </Link>
      </div>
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

function ProjectStatusBadge({ status }: { status: string }) {
  const map: Record<string, { label: string; variant: "default" | "success" | "warning" | "danger" | "info" }> = {
    draft: { label: "Draft", variant: "default" },
    open: { label: "Open", variant: "success" },
    in_progress: { label: "In progress", variant: "info" },
    completed: { label: "Completed", variant: "default" },
    cancelled: { label: "Cancelled", variant: "danger" },
  };
  const { label, variant } = map[status] ?? { label: status, variant: "default" };
  return <Badge variant={variant}>{label}</Badge>;
}

function VerificationBadge({ status }: { status: string }) {
  if (status === "verified") return <Badge variant="success">Verified</Badge>;
  if (status === "rejected") return <Badge variant="danger">Rejected</Badge>;
  return <Badge variant="warning">Pending verification</Badge>;
}
