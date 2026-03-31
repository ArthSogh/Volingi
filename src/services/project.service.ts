import { createClient } from "@/lib/supabase/client";
import type {
  Project,
  Assignment,
  ProfessionalSkill,
  CEFRLevel,
  Location,
  Schedule,
  ProjectStatus,
} from "@/types";

export interface ProjectData {
  title: string;
  description: string;
  scope: string;
  duration: number;
  requiredSkills: ProfessionalSkill[];
  requiredLanguageLevel: CEFRLevel;
  location: Location;
  schedule: Schedule;
  maxVolunteers: number;
  startDate: Date;
  endDate: Date;
}

export interface ProjectFilters {
  status?: ProjectStatus;
  requiredLanguageLevel?: CEFRLevel;
  city?: string;
  nonprofitId?: string;
}

export const projectService = {
  async createProject(nonprofitId: string, data: ProjectData): Promise<Project> {
    const supabase = createClient();
    const { data: created, error } = await supabase
      .from("projects")
      .insert({
        nonprofit_id: nonprofitId,
        ...data,
        status: "draft",
        current_volunteers: 0,
        preparation_materials: [],
      })
      .select()
      .single();

    if (error) throw new Error(error.message);
    return created as unknown as Project;
  },

  async updateProject(
    projectId: string,
    updates: Partial<ProjectData>
  ): Promise<Project> {
    const supabase = createClient();
    const { data, error } = await supabase
      .from("projects")
      .update(updates)
      .eq("id", projectId)
      .select()
      .single();

    if (error) throw new Error(error.message);
    return data as unknown as Project;
  },

  async getProject(projectId: string): Promise<Project> {
    const supabase = createClient();
    const { data, error } = await supabase
      .from("projects")
      .select("*")
      .eq("id", projectId)
      .single();

    if (error) throw new Error(error.message);
    return data as unknown as Project;
  },

  async listProjects(filters: ProjectFilters = {}): Promise<Project[]> {
    const supabase = createClient();
    let query = supabase.from("projects").select("*");

    if (filters.status) query = query.eq("status", filters.status);
    if (filters.requiredLanguageLevel)
      query = query.eq("required_language_level", filters.requiredLanguageLevel);
    if (filters.nonprofitId) query = query.eq("nonprofit_id", filters.nonprofitId);

    const { data, error } = await query;
    if (error) throw new Error(error.message);
    return (data ?? []) as unknown as Project[];
  },

  async assignVolunteer(
    projectId: string,
    volunteerId: string,
    matchScore: number
  ): Promise<Assignment> {
    const supabase = createClient();
    const { data, error } = await supabase
      .from("assignments")
      .insert({
        project_id: projectId,
        volunteer_id: volunteerId,
        status: "pending",
        match_score: matchScore,
      })
      .select()
      .single();

    if (error) throw new Error(error.message);
    return data as unknown as Assignment;
  },

  async completeAssignment(assignmentId: string): Promise<void> {
    const supabase = createClient();
    const { error } = await supabase
      .from("assignments")
      .update({ status: "completed", completed_at: new Date().toISOString() })
      .eq("id", assignmentId);

    if (error) throw new Error(error.message);
  },
};
