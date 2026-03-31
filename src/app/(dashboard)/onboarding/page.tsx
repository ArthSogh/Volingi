import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { VolunteerOnboardingForm } from "./VolunteerOnboardingForm";
import { NonprofitOnboardingForm } from "./NonprofitOnboardingForm";
import type { UserType } from "@/types";

export default async function OnboardingPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/auth/login");

  const userType = (user.user_metadata?.userType ?? "volunteer") as UserType;

  // Already has profile — redirect to dashboard
  const table =
    userType === "volunteer" ? "volunteer_profiles" : "nonprofit_profiles";
  const { data: existing } = await supabase
    .from(table)
    .select("user_id")
    .eq("user_id", user.id)
    .maybeSingle();

  if (existing) redirect("/dashboard");

  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">
          {userType === "volunteer" ? "Set up your volunteer profile" : "Set up your organisation"}
        </h1>
        <p className="text-gray-500 text-sm mt-1">
          {userType === "volunteer"
            ? "Tell us about yourself so we can find the best projects for you."
            : "Tell us about your organisation so volunteers can find you."}
        </p>
      </div>

      {userType === "volunteer" ? (
        <VolunteerOnboardingForm userId={user.id} />
      ) : (
        <NonprofitOnboardingForm userId={user.id} />
      )}
    </div>
  );
}
