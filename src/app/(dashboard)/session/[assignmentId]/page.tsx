import { redirect, notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { SessionClient } from "./SessionClient";

export default async function SessionPage({
  params,
}: {
  params: Promise<{ assignmentId: string }>;
}) {
  const { assignmentId } = await params;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/auth/login");

  const { data: assignment, error } = await supabase
    .from("assignments")
    .select("*, projects(id, title, description, required_language_level, nonprofit_profiles(business_name))")
    .eq("id", assignmentId)
    .eq("volunteer_id", user.id)
    .single();

  if (error || !assignment) notFound();
  if (!["active", "accepted"].includes(assignment.status)) redirect("/assignments");

  const project = assignment.projects as {
    id: string;
    title: string;
    description: string;
    required_language_level: string;
    nonprofit_profiles: { business_name: string } | null;
  } | null;

  return (
    <SessionClient
      assignmentId={assignmentId}
      volunteerId={user.id}
      projectTitle={project?.title ?? "Session"}
      orgName={project?.nonprofit_profiles?.business_name ?? ""}
      cefrLevel={project?.required_language_level ?? "B1"}
    />
  );
}
