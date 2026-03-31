import { redirect, notFound } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { CEFRBadge, Badge } from "@/components/ui/Badge";
import { MatchScore } from "@/components/ui/MatchScore";
import { calculateMatchScore } from "@/services/matching.service";
import { ApplyButton } from "./ApplyButton";
import type { UserType, CEFRLevel, Project, VolunteerProfile } from "@/types";

export default async function ProjectDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/auth/login");

  const { data: project, error } = await supabase
    .from("projects")
    .select("*, nonprofit_profiles(business_name, location, organization_type)")
    .eq("id", id)
    .single();

  if (error || !project) notFound();

  const userType = (user.user_metadata?.userType ?? "volunteer") as UserType;
  let profile: VolunteerProfile | null = null;
  let matchScore: number | undefined;
  let existingAssignment: { id: string; status: string } | null = null;

  if (userType === "volunteer") {
    const [profileRes, assignmentRes] = await Promise.all([
      supabase.from("volunteer_profiles").select("*").eq("user_id", user.id).maybeSingle(),
      supabase
        .from("assignments")
        .select("id, status")
        .eq("project_id", id)
        .eq("volunteer_id", user.id)
        .maybeSingle(),
    ]);
    profile = profileRes.data as VolunteerProfile | null;
    existingAssignment = assignmentRes.data;
    if (profile) {
      matchScore = calculateMatchScore(profile, project as unknown as Project);
    }
  }

  const org = project.nonprofit_profiles as { business_name: string; location: { city: string }; organization_type: string } | null;

  return (
    <div className="space-y-6 max-w-3xl">
      <div className="flex items-center gap-2 text-sm text-gray-500">
        <Link href="/projects" className="hover:text-blue-600">Projects</Link>
        <span>/</span>
        <span className="text-gray-700 font-medium truncate">{project.title}</span>
      </div>

      <div className="bg-white rounded-lg border border-gray-200 p-6 space-y-5">
        {/* Header */}
        <div className="flex items-start justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 flex-wrap mb-2">
              <h1 className="text-xl font-bold text-gray-900">{project.title}</h1>
              <CEFRBadge level={(project.required_language_level as CEFRLevel) ?? "A1"} />
              <Badge
                variant={project.status === "open" ? "success" : project.status === "cancelled" ? "danger" : "default"}
              >
                {project.status?.replace("_", " ")}
              </Badge>
            </div>
            {org && (
              <p className="text-sm text-gray-500">
                {org.business_name} · {org.location?.city} ·{" "}
                <span className="capitalize">{org.organization_type?.replace("_", " ")}</span>
              </p>
            )}
          </div>
          {matchScore !== undefined && <MatchScore score={matchScore} />}
        </div>

        {/* Meta */}
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <MetaStat label="Duration" value={`${project.duration} weeks`} />
          <MetaStat label="Volunteers" value={`${project.current_volunteers}/${project.max_volunteers}`} />
          <MetaStat label="Language" value={project.required_language_level} />
          <MetaStat label="Location" value={project.location?.city ?? "—"} />
        </div>

        {/* Description */}
        <div>
          <h2 className="text-sm font-semibold text-gray-700 mb-2">About the project</h2>
          <p className="text-sm text-gray-600 whitespace-pre-wrap leading-relaxed">
            {project.description}
          </p>
        </div>

        {/* Scope */}
        {project.scope && (
          <div>
            <h2 className="text-sm font-semibold text-gray-700 mb-2">Scope of work</h2>
            <p className="text-sm text-gray-600 whitespace-pre-wrap leading-relaxed">
              {project.scope}
            </p>
          </div>
        )}

        {/* Required skills */}
        {project.required_skills?.length > 0 && (
          <div>
            <h2 className="text-sm font-semibold text-gray-700 mb-2">Required skills</h2>
            <div className="flex flex-wrap gap-2">
              {project.required_skills.map(
                (skill: { name: string; category: string }, i: number) => (
                  <span
                    key={i}
                    className="inline-flex items-center px-2.5 py-1 rounded-md text-xs bg-gray-100 text-gray-700"
                  >
                    {skill.name}
                    <span className="ml-1 text-gray-400 capitalize">({skill.category})</span>
                  </span>
                )
              )}
            </div>
          </div>
        )}

        {/* Preparation materials */}
        {project.preparation_materials?.length > 0 && (
          <div>
            <h2 className="text-sm font-semibold text-gray-700 mb-2">Preparation materials</h2>
            <div className="space-y-2">
              {project.preparation_materials.map(
                (m: { title: string; type: string; url: string; description: string }, i: number) => (
                  <a
                    key={i}
                    href={m.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 text-sm text-blue-600 hover:underline"
                  >
                    <MaterialIcon type={m.type} />
                    {m.title}
                  </a>
                )
              )}
            </div>
          </div>
        )}

        {/* CTA */}
        {userType === "volunteer" && project.status === "open" && (
          <div className="pt-2 border-t border-gray-100">
            {existingAssignment ? (
              <div className="flex items-center gap-3">
                <Badge
                  variant={
                    existingAssignment.status === "active"
                      ? "success"
                      : existingAssignment.status === "cancelled"
                      ? "danger"
                      : "info"
                  }
                >
                  {existingAssignment.status.replace("_", " ")}
                </Badge>
                <span className="text-sm text-gray-500">You&apos;ve already applied to this project.</span>
                {existingAssignment.status === "active" && (
                  <Link
                    href={`/session/${existingAssignment.id}`}
                    className="ml-auto bg-green-600 hover:bg-green-700 text-white text-sm font-medium px-4 py-2 rounded-md transition-colors"
                  >
                    Start session →
                  </Link>
                )}
              </div>
            ) : (
              <ApplyButton
                projectId={project.id}
                volunteerId={user.id}
                matchScore={matchScore ?? 0}
              />
            )}
          </div>
        )}
      </div>
    </div>
  );
}

function MetaStat({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="bg-gray-50 rounded-md p-3">
      <div className="text-xs text-gray-500 mb-0.5">{label}</div>
      <div className="text-sm font-medium text-gray-900">{value}</div>
    </div>
  );
}

function MaterialIcon({ type }: { type: string }) {
  if (type === "video") return <span>🎬</span>;
  if (type === "vocabulary_list") return <span>📝</span>;
  return <span>📄</span>;
}
