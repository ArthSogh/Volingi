import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { CEFRBadge, Badge } from "@/components/ui/Badge";
import type { UserType, CEFRLevel } from "@/types";

export default async function ProfilePage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/auth/login");

  const userType = (user.user_metadata?.userType ?? "volunteer") as UserType;

  if (userType === "volunteer") {
    const { data } = await supabase
      .from("volunteer_profiles")
      .select("*")
      .eq("user_id", user.id)
      .maybeSingle();

    if (!data) redirect("/onboarding");

    return (
      <div className="max-w-2xl space-y-6">
        <h1 className="text-2xl font-bold text-gray-900">My Profile</h1>

        <div className="bg-white rounded-lg border border-gray-200 p-6 space-y-5">
          <div className="flex items-start justify-between">
            <div>
              <h2 className="text-lg font-semibold text-gray-900">{data.name}</h2>
              <p className="text-sm text-gray-500 mt-0.5">{user.email}</p>
            </div>
            <CEFRBadge level={(data.french_level as CEFRLevel) ?? "A1"} />
          </div>

          {data.bio && (
            <p className="text-sm text-gray-600 leading-relaxed">{data.bio}</p>
          )}

          <div className="grid grid-cols-2 gap-4 text-sm">
            <Info label="Location" value={`${data.location?.city}, ${data.location?.country}`} />
            <Info label="Age" value={data.age} />
            <Info label="Hours/week" value={`${data.availability?.hoursPerWeek}h`} />
            <Info label="Projects done" value={data.completed_projects} />
          </div>

          {data.skills?.length > 0 && (
            <div>
              <div className="text-xs font-medium text-gray-500 uppercase tracking-wide mb-2">Skills</div>
              <div className="flex flex-wrap gap-2">
                {data.skills.map((s: { name: string; category: string; experienceYears: number }, i: number) => (
                  <span key={i} className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs bg-gray-100 text-gray-700">
                    {s.name}
                    <span className="text-gray-400">({s.experienceYears}y)</span>
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }

  // Nonprofit
  const { data } = await supabase
    .from("nonprofit_profiles")
    .select("*")
    .eq("user_id", user.id)
    .maybeSingle();

  if (!data) redirect("/onboarding");

  return (
    <div className="max-w-2xl space-y-6">
      <h1 className="text-2xl font-bold text-gray-900">Organisation Profile</h1>

      <div className="bg-white rounded-lg border border-gray-200 p-6 space-y-5">
        <div className="flex items-start justify-between">
          <div>
            <h2 className="text-lg font-semibold text-gray-900">{data.business_name}</h2>
            <p className="text-sm text-gray-500 mt-0.5 capitalize">
              {data.organization_type?.replace("_", " ")}
            </p>
          </div>
          {data.verification_status === "verified" ? (
            <Badge variant="success">Verified</Badge>
          ) : data.verification_status === "rejected" ? (
            <Badge variant="danger">Rejected</Badge>
          ) : (
            <Badge variant="warning">Pending verification</Badge>
          )}
        </div>

        <p className="text-sm text-gray-600 leading-relaxed">{data.description}</p>

        <div className="grid grid-cols-2 gap-4 text-sm">
          <Info label="Location" value={`${data.location?.city}, ${data.location?.country}`} />
          <Info
            label="Website"
            value={
              <a href={data.website} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">
                {data.website}
              </a>
            }
          />
          <Info label="Active projects" value={data.active_projects} />
          <Info label="Total volunteers engaged" value={data.total_volunteers_engaged} />
        </div>
      </div>
    </div>
  );
}

function Info({
  label,
  value,
}: {
  label: string;
  value: React.ReactNode;
}) {
  return (
    <div>
      <div className="text-xs text-gray-400 mb-0.5">{label}</div>
      <div className="text-sm text-gray-900 font-medium">{value}</div>
    </div>
  );
}
