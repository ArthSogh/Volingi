import { createClient } from "@/lib/supabase/client";
import type {
  VolunteerProfile,
  NonprofitProfile,
  Location,
  ProfessionalSkill,
  CEFRLevel,
  Availability,
} from "@/types";

export interface VolunteerProfileData {
  name: string;
  age: number;
  frenchLevel: CEFRLevel;
  otherLanguages: string[];
  location: Location;
  skills: ProfessionalSkill[];
  bio: string;
  availability: Availability;
}

export interface NonprofitProfileData {
  businessName: string;
  website: string;
  location: Location;
  description: string;
}

export interface ValidationResult {
  isValid: boolean;
  errors: string[];
}

export const profileService = {
  async createVolunteerProfile(data: VolunteerProfileData): Promise<VolunteerProfile> {
    const supabase = createClient();
    const { data: user } = await supabase.auth.getUser();
    if (!user.user) throw new Error("Not authenticated");

    const profile = {
      user_id: user.user.id,
      ...data,
      completed_projects: 0,
      total_hours: 0,
    };

    const { data: created, error } = await supabase
      .from("volunteer_profiles")
      .insert(profile)
      .select()
      .single();

    if (error) throw new Error(error.message);
    return created as unknown as VolunteerProfile;
  },

  async createNonprofitProfile(data: NonprofitProfileData): Promise<NonprofitProfile> {
    const supabase = createClient();
    const { data: user } = await supabase.auth.getUser();
    if (!user.user) throw new Error("Not authenticated");

    const profile = {
      user_id: user.user.id,
      ...data,
      organization_type: "nonprofit",
      verification_status: "pending",
      active_projects: 0,
      total_volunteers_engaged: 0,
    };

    const { data: created, error } = await supabase
      .from("nonprofit_profiles")
      .insert(profile)
      .select()
      .single();

    if (error) throw new Error(error.message);
    return created as unknown as NonprofitProfile;
  },

  async updateProfile(
    userId: string,
    updates: Partial<VolunteerProfileData | NonprofitProfileData>
  ): Promise<VolunteerProfile | NonprofitProfile> {
    const supabase = createClient();
    const { data: user } = await supabase.auth.getUser();
    if (!user.user || user.user.id !== userId) throw new Error("Not authorized");

    const userType = user.user.user_metadata?.userType;
    const table = userType === "volunteer" ? "volunteer_profiles" : "nonprofit_profiles";

    const { data, error } = await supabase
      .from(table)
      .update(updates)
      .eq("user_id", userId)
      .select()
      .single();

    if (error) throw new Error(error.message);
    return data as unknown as VolunteerProfile | NonprofitProfile;
  },

  async getVolunteerProfile(userId: string): Promise<VolunteerProfile> {
    const supabase = createClient();
    const { data, error } = await supabase
      .from("volunteer_profiles")
      .select("*")
      .eq("user_id", userId)
      .single();

    if (error) throw new Error(error.message);
    return data as unknown as VolunteerProfile;
  },

  async getNonprofitProfile(userId: string): Promise<NonprofitProfile> {
    const supabase = createClient();
    const { data, error } = await supabase
      .from("nonprofit_profiles")
      .select("*")
      .eq("user_id", userId)
      .single();

    if (error) throw new Error(error.message);
    return data as unknown as NonprofitProfile;
  },

  validateVolunteerProfile(data: VolunteerProfileData): ValidationResult {
    const errors: string[] = [];

    if (data.age < 18) errors.push("Volunteer must be 18 or older");
    if (!data.skills || data.skills.length === 0) errors.push("At least one skill must be specified");
    if (data.availability.hoursPerWeek < 1 || data.availability.hoursPerWeek > 40)
      errors.push("Availability must be between 1 and 40 hours per week");
    if (
      data.location.coordinates.latitude < -90 ||
      data.location.coordinates.latitude > 90
    )
      errors.push("Invalid latitude");
    if (
      data.location.coordinates.longitude < -180 ||
      data.location.coordinates.longitude > 180
    )
      errors.push("Invalid longitude");

    return { isValid: errors.length === 0, errors };
  },

  validateNonprofitProfile(data: NonprofitProfileData): ValidationResult {
    const errors: string[] = [];

    if (!data.businessName || data.businessName.trim() === "")
      errors.push("Business name is required");
    if (!data.website || !/^https?:\/\/.+/.test(data.website))
      errors.push("Website must be a valid URL");
    if (!data.description || data.description.length < 100)
      errors.push("Description must be at least 100 characters");

    return { isValid: errors.length === 0, errors };
  },
};
