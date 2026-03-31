import { createClient } from "@/lib/supabase/client";
import type {
  VolunteerProfile,
  Project,
  ProfessionalSkill,
  CEFRLevel,
  Location,
} from "@/types";

export interface MatchingWeights {
  skillWeight: number;
  languageWeight: number;
  locationWeight: number;
}

export interface MatchReason {
  factor: "skill" | "language" | "location";
  description: string;
  score: number;
}

export interface ProjectMatch {
  project: Project;
  matchScore: number;
  matchReasons: MatchReason[];
}

export interface VolunteerMatch {
  volunteer: VolunteerProfile;
  matchScore: number;
  matchReasons: MatchReason[];
}

const DEFAULT_WEIGHTS: MatchingWeights = {
  skillWeight: 0.5,
  languageWeight: 0.3,
  locationWeight: 0.2,
};

const CEFR_ORDER: CEFRLevel[] = ["A1", "A2", "B1", "B2", "C1", "C2"];

function calculateSkillMatch(
  volunteerSkills: ProfessionalSkill[],
  requiredSkills: ProfessionalSkill[]
): number {
  if (requiredSkills.length === 0) return 100;

  let matchedSkills = 0;
  let totalWeight = 0;

  for (const required of requiredSkills) {
    const match = volunteerSkills.find(
      (vs) => vs.category === required.category && vs.name === required.name
    );

    if (match) {
      const experienceBonus = Math.min(
        match.experienceYears / required.experienceYears,
        2
      );
      matchedSkills += experienceBonus;
    }

    totalWeight += 1;
  }

  return (matchedSkills / totalWeight) * 100;
}

function calculateLanguageMatch(
  volunteerLevel: CEFRLevel,
  requiredLevel: CEFRLevel
): number {
  const volunteerIndex = CEFR_ORDER.indexOf(volunteerLevel);
  const requiredIndex = CEFR_ORDER.indexOf(requiredLevel);

  if (volunteerIndex >= requiredIndex) return 100;

  const gap = requiredIndex - volunteerIndex;
  return Math.max(0, 100 - gap * 25);
}

function toRadians(degrees: number): number {
  return (degrees * Math.PI) / 180;
}

function calculateHaversineDistance(
  coord1: { latitude: number; longitude: number },
  coord2: { latitude: number; longitude: number }
): number {
  const R = 6371;
  const lat1Rad = toRadians(coord1.latitude);
  const lat2Rad = toRadians(coord2.latitude);
  const deltaLat = toRadians(coord2.latitude - coord1.latitude);
  const deltaLon = toRadians(coord2.longitude - coord1.longitude);

  const a =
    Math.sin(deltaLat / 2) * Math.sin(deltaLat / 2) +
    Math.cos(lat1Rad) *
      Math.cos(lat2Rad) *
      Math.sin(deltaLon / 2) *
      Math.sin(deltaLon / 2);

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

function calculateLocationMatch(
  volunteerLocation: Location,
  projectLocation: Location
): number {
  const distance = calculateHaversineDistance(
    volunteerLocation.coordinates,
    projectLocation.coordinates
  );

  if (distance <= 5) return 100;
  if (distance >= 50) return 0;
  return Math.round(100 - ((distance - 5) / 45) * 100);
}

export function calculateMatchScore(
  volunteer: VolunteerProfile,
  project: Project,
  weights: MatchingWeights = DEFAULT_WEIGHTS
): number {
  const skillScore = calculateSkillMatch(volunteer.skills, project.requiredSkills);
  const languageScore = calculateLanguageMatch(
    volunteer.frenchLevel,
    project.requiredLanguageLevel
  );
  const locationScore = calculateLocationMatch(volunteer.location, project.location);

  const total =
    skillScore * weights.skillWeight +
    languageScore * weights.languageWeight +
    locationScore * weights.locationWeight;

  return Math.round(Math.min(100, Math.max(0, total)));
}

export const matchingService = {
  calculateMatchScore,

  async getRecommendations(
    volunteerId: string,
    limit = 10
  ): Promise<ProjectMatch[]> {
    const supabase = createClient();

    const [profileRes, projectsRes] = await Promise.all([
      supabase.from("volunteer_profiles").select("*").eq("user_id", volunteerId).single(),
      supabase.from("projects").select("*").eq("status", "open"),
    ]);

    if (profileRes.error) throw new Error(profileRes.error.message);
    if (projectsRes.error) throw new Error(projectsRes.error.message);

    const volunteer = profileRes.data as unknown as VolunteerProfile;
    const projects = (projectsRes.data ?? []) as unknown as Project[];

    const matches: ProjectMatch[] = projects.map((project) => {
      const skillScore = calculateSkillMatch(volunteer.skills, project.requiredSkills);
      const languageScore = calculateLanguageMatch(
        volunteer.frenchLevel,
        project.requiredLanguageLevel
      );
      const locationScore = calculateLocationMatch(volunteer.location, project.location);
      const matchScore = calculateMatchScore(volunteer, project);

      const matchReasons: MatchReason[] = [
        { factor: "skill", description: "Skill compatibility", score: skillScore },
        { factor: "language", description: "Language level match", score: languageScore },
        { factor: "location", description: "Location proximity", score: locationScore },
      ];

      return { project, matchScore, matchReasons };
    });

    return matches
      .sort((a, b) => b.matchScore - a.matchScore)
      .slice(0, limit);
  },

  async findVolunteersForProject(
    projectId: string,
    limit = 10
  ): Promise<VolunteerMatch[]> {
    const supabase = createClient();

    const [projectRes, volunteersRes] = await Promise.all([
      supabase.from("projects").select("*").eq("id", projectId).single(),
      supabase.from("volunteer_profiles").select("*"),
    ]);

    if (projectRes.error) throw new Error(projectRes.error.message);
    if (volunteersRes.error) throw new Error(volunteersRes.error.message);

    const project = projectRes.data as unknown as Project;
    const volunteers = (volunteersRes.data ?? []) as unknown as VolunteerProfile[];

    const matches: VolunteerMatch[] = volunteers.map((volunteer) => {
      const matchScore = calculateMatchScore(volunteer, project);
      const matchReasons: MatchReason[] = [
        {
          factor: "skill",
          description: "Skill compatibility",
          score: calculateSkillMatch(volunteer.skills, project.requiredSkills),
        },
        {
          factor: "language",
          description: "Language level match",
          score: calculateLanguageMatch(volunteer.frenchLevel, project.requiredLanguageLevel),
        },
        {
          factor: "location",
          description: "Location proximity",
          score: calculateLocationMatch(volunteer.location, project.location),
        },
      ];

      return { volunteer, matchScore, matchReasons };
    });

    return matches
      .sort((a, b) => b.matchScore - a.matchScore)
      .slice(0, limit);
  },
};
