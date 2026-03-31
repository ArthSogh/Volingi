// ─── Enums & Shared Types ───────────────────────────────────────────────────

export type CEFRLevel = "A1" | "A2" | "B1" | "B2" | "C1" | "C2";

export type UserType = "volunteer" | "nonprofit";

export type SubscriptionTier = "free" | "basic" | "enterprise";

export type OrganizationType =
  | "nonprofit"
  | "social_enterprise"
  | "public_institution"
  | "ngo";

export type VerificationStatus = "pending" | "verified" | "rejected";

export type ProjectStatus =
  | "draft"
  | "open"
  | "in_progress"
  | "completed"
  | "cancelled";

export type AssignmentStatus =
  | "pending"
  | "accepted"
  | "active"
  | "completed"
  | "cancelled";

export type SkillCategory =
  | "medical"
  | "education"
  | "technology"
  | "legal"
  | "administrative"
  | "other";

export type ScheduleType = "flexible" | "fixed";

export type SessionRecurrence = "weekly" | "biweekly" | "monthly" | "once";

export type AssessmentSkill = "listening" | "speaking" | "reading" | "writing";

export type MaterialType = "document" | "video" | "vocabulary_list";

// ─── Supporting Structures ───────────────────────────────────────────────────

export interface Location {
  address: string;
  city: string;
  postalCode: string;
  country: string;
  coordinates: {
    latitude: number;
    longitude: number;
  };
}

export interface ProfessionalSkill {
  category: SkillCategory;
  name: string;
  experienceYears: number;
}

export interface Availability {
  daysOfWeek: number[];
  hoursPerWeek: number;
  startDate: Date;
}

export interface Schedule {
  type: ScheduleType;
  sessions: VolunteerSession[];
}

export interface VolunteerSession {
  dayOfWeek: number;
  startTime: string;
  endTime: string;
  recurrence: SessionRecurrence;
}

export interface PreparationMaterial {
  type: MaterialType;
  title: string;
  url: string;
  description: string;
}

// ─── Core Models ─────────────────────────────────────────────────────────────

export interface User {
  id: string;
  email: string;
  passwordHash: string;
  userType: UserType;
  emailVerified: boolean;
  createdAt: Date;
  lastLoginAt: Date;
  subscriptionTier: SubscriptionTier;
}

export interface VolunteerProfile {
  userId: string;
  name: string;
  age: number;
  frenchLevel: CEFRLevel;
  otherLanguages: string[];
  location: Location;
  skills: ProfessionalSkill[];
  bio: string;
  availability: Availability;
  completedProjects: number;
  totalHours: number;
}

export interface NonprofitProfile {
  userId: string;
  businessName: string;
  website: string;
  location: Location;
  description: string;
  organizationType: OrganizationType;
  verificationStatus: VerificationStatus;
  activeProjects: number;
  totalVolunteersEngaged: number;
}

export interface Project {
  id: string;
  nonprofitId: string;
  title: string;
  description: string;
  scope: string;
  duration: number;
  requiredSkills: ProfessionalSkill[];
  requiredLanguageLevel: CEFRLevel;
  location: Location;
  schedule: Schedule;
  status: ProjectStatus;
  maxVolunteers: number;
  currentVolunteers: number;
  createdAt: Date;
  startDate: Date;
  endDate: Date;
  preparationMaterials: PreparationMaterial[];
}

export interface AssignmentFeedback {
  rating: number;
  comment: string;
  languagePracticeQuality: number;
  projectImpact: number;
  wouldRecommend: boolean;
}

export interface Assignment {
  id: string;
  projectId: string;
  volunteerId: string;
  status: AssignmentStatus;
  matchScore: number;
  acceptedAt?: Date;
  startedAt?: Date;
  completedAt?: Date;
  cancelledAt?: Date;
  cancellationReason?: string;
  feedback?: AssignmentFeedback;
}

export interface AssessmentScore {
  skill: AssessmentSkill;
  score: number;
  assessedAt: Date;
}

export interface ProgressRecord {
  id: string;
  volunteerId: string;
  recordedAt: Date;
  cefrLevel: CEFRLevel;
  vocabularyCount: number;
  totalSessionHours: number;
  projectsCompleted: number;
  conversationQualityAvg: number;
  assessmentScores: AssessmentScore[];
}

export interface VocabularyProgress {
  volunteerId: string;
  word: string;
  translation: string;
  context: string;
  addedAt: Date;
  lastPracticedAt: Date;
  masteryLevel: number;
  timesEncountered: number;
}
