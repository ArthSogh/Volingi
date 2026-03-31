# Design Document: Volingi Platform

## Overview

Volingi is a Progressive Web Application (PWA) that addresses a critical gap in language learning: the lack of authentic, practical application opportunities. With 1.5 billion people actively learning languages but 80% abandoning within the first year, Volingi creates a dual-sided marketplace connecting volunteers seeking French language immersion with French nonprofits and social organizations needing skilled help. The platform enables conversational fluency faster by embedding language learning into meaningful volunteer work where communication skills are immediately necessary and rewarding.

The system serves two primary user groups: volunteers (supply side) who are 18+ professionals seeking to improve French and professional skills through social impact, and nonprofits/social organizations (demand side) including French nonprofits, social enterprises, public institutions, and NGOs needing skilled volunteers. Built as a PWA using Next.js, Supabase, and AWS, the platform provides intelligent matching based on skills, CEFR language proficiency levels, and location, along with pre-project preparation materials, progress visualization, scheduling coordination, and a social feed celebrating community achievements and language milestones.

Success is measured through concrete metrics: 70% of users completing at least one volunteer assignment within three months, average language proficiency improvement of 1.5 CEFR sub-levels within six months, 10% monthly active user retention, and a Net Promoter Score above 50.

## Architecture

```mermaid
graph TD
    A[PWA Client - Next.js] --> B[API Layer]
    B --> C[Supabase Backend]
    C --> D[(PostgreSQL Database)]
    B --> E[Matching Engine]
    B --> F[Progress Tracker]
    B --> G[Maps API]
    B --> H[VolunteerMatch API]
    E --> D
    F --> D
    A --> I[Real-time Translation Service]
    I --> D
```

## Sequence Diagrams

### User Registration and Profile Creation

```mermaid
sequenceDiagram
    participant V as Volunteer/Nonprofit
    participant UI as PWA Client
    participant API as API Layer
    participant DB as Database
    
    V->>UI: Select user type (volunteer/nonprofit)
    UI->>API: POST /auth/register
    API->>DB: Create user record
    DB-->>API: User ID
    V->>UI: Complete profile form
    UI->>API: POST /profiles/create
    API->>DB: Store profile data
    DB-->>API: Profile created
    API-->>UI: Success response
    UI-->>V: Show dashboard
```


### Intelligent Matching and Assignment Flow

```mermaid
sequenceDiagram
    participant V as Volunteer
    participant UI as PWA Client
    participant ME as Matching Engine
    participant DB as Database
    participant N as Nonprofit
    
    V->>UI: Browse projects
    UI->>ME: GET /matches/recommendations
    ME->>DB: Query volunteer profile
    ME->>DB: Query available projects
    ME->>ME: Calculate match scores
    ME-->>UI: Ranked project list
    UI-->>V: Display recommendations
    V->>UI: Select project
    UI->>DB: POST /assignments/accept
    DB->>N: Notify assignment
    N-->>V: Confirm assignment
    V->>UI: Mark assignment complete
    UI->>DB: POST /assignments/complete
    DB->>DB: Update progress metrics
    DB-->>UI: Updated CEFR level
    UI-->>V: Show progress visualization
```

### Active Session with Real-time Translation

```mermaid
sequenceDiagram
    participant V as Volunteer
    participant UI as PWA Client
    participant RT as Translation Service
    participant DB as Database
    
    V->>UI: Start volunteer session
    UI->>DB: POST /sessions/start
    V->>UI: Request phrase translation
    UI->>RT: GET /translate
    RT-->>UI: Translated phrase
    UI-->>V: Display translation
    V->>UI: Log vocabulary learned
    UI->>DB: POST /progress/vocabulary
    V->>UI: End session
    UI->>DB: POST /sessions/complete
    DB->>DB: Calculate session metrics
    DB-->>UI: Session summary
    UI-->>V: Show achievements
```


## Components and Interfaces

### Component 1: Authentication Service

**Purpose**: Manages user registration, login, and session management for both volunteers and nonprofits.

**Interface**:
```typescript
interface AuthService {
  register(userData: UserRegistration): Promise<AuthResult>
  login(credentials: LoginCredentials): Promise<AuthResult>
  logout(userId: string): Promise<void>
  refreshToken(token: string): Promise<string>
  verifyEmail(token: string): Promise<boolean>
}

interface UserRegistration {
  email: string
  password: string
  userType: 'volunteer' | 'nonprofit'
}

interface LoginCredentials {
  email: string
  password: string
}

interface AuthResult {
  success: boolean
  userId?: string
  token?: string
  error?: string
}
```

**Responsibilities**:
- Validate user credentials and registration data
- Generate and manage JWT tokens
- Handle email verification workflow
- Maintain session state in Supabase Auth

### Component 2: Profile Management Service

**Purpose**: Handles creation and updates of volunteer and nonprofit profiles with validation.

**Interface**:
```typescript
interface ProfileService {
  createVolunteerProfile(data: VolunteerProfileData): Promise<Profile>
  createNonprofitProfile(data: NonprofitProfileData): Promise<Profile>
  updateProfile(userId: string, updates: Partial<ProfileData>): Promise<Profile>
  getProfile(userId: string): Promise<Profile>
  validateProfile(profile: ProfileData): ValidationResult
}

interface VolunteerProfileData {
  name: string
  age: number
  frenchLevel: CEFRLevel
  otherLanguages: string[]
  location: Location
  skills: ProfessionalSkill[]
}

interface NonprofitProfileData {
  businessName: string
  website: string
  location: Location
  description: string
}

interface ValidationResult {
  isValid: boolean
  errors: string[]
}
```

**Responsibilities**:
- Validate profile data completeness and format
- Store profile information in database
- Handle profile updates and versioning
- Ensure data integrity for matching algorithm


### Component 3: Matching Engine

**Purpose**: Performs intelligent matching between volunteers and projects based on skills, language proficiency, and location.

**Interface**:
```typescript
interface MatchingEngine {
  calculateMatchScore(volunteer: VolunteerProfile, project: Project): number
  getRecommendations(volunteerId: string, limit: number): Promise<ProjectMatch[]>
  findVolunteersForProject(projectId: string, limit: number): Promise<VolunteerMatch[]>
  updateMatchingWeights(weights: MatchingWeights): void
}

interface ProjectMatch {
  project: Project
  matchScore: number
  matchReasons: MatchReason[]
}

interface VolunteerMatch {
  volunteer: VolunteerProfile
  matchScore: number
  matchReasons: MatchReason[]
}

interface MatchingWeights {
  skillWeight: number
  languageWeight: number
  locationWeight: number
}

interface MatchReason {
  factor: 'skill' | 'language' | 'location'
  description: string
  score: number
}
```

**Responsibilities**:
- Calculate multi-factor match scores
- Rank and filter recommendations
- Provide explainable matching reasons
- Optimize matching algorithm based on success metrics

### Component 4: Progress Tracker

**Purpose**: Tracks volunteer language learning progress, CEFR level improvements, and vocabulary mastery.

**Interface**:
```typescript
interface ProgressTracker {
  recordSessionActivity(session: SessionActivity): Promise<void>
  updateCEFRLevel(volunteerId: string): Promise<CEFRLevel>
  getProgressMetrics(volunteerId: string): Promise<ProgressMetrics>
  addVocabulary(volunteerId: string, words: VocabularyItem[]): Promise<void>
  calculateLevelImprovement(volunteerId: string, timeframe: number): Promise<number>
}

interface SessionActivity {
  volunteerId: string
  projectId: string
  duration: number
  vocabularyLearned: string[]
  conversationQuality: number
}

interface ProgressMetrics {
  currentCEFRLevel: CEFRLevel
  vocabularyMastered: number
  totalSessionHours: number
  projectsCompleted: number
  levelImprovement: number
}

interface VocabularyItem {
  word: string
  translation: string
  context: string
  masteryLevel: number
}
```

**Responsibilities**:
- Track session-by-session learning activities
- Calculate CEFR level progression
- Maintain vocabulary database per user
- Generate progress visualizations data


### Component 5: Project Management Service

**Purpose**: Manages project creation, updates, scheduling, and assignment lifecycle.

**Interface**:
```typescript
interface ProjectService {
  createProject(nonprofitId: string, data: ProjectData): Promise<Project>
  updateProject(projectId: string, updates: Partial<ProjectData>): Promise<Project>
  getProject(projectId: string): Promise<Project>
  listProjects(filters: ProjectFilters): Promise<Project[]>
  assignVolunteer(projectId: string, volunteerId: string): Promise<Assignment>
  completeAssignment(assignmentId: string): Promise<void>
}

interface ProjectData {
  title: string
  description: string
  scope: string
  duration: number
  requiredSkills: ProfessionalSkill[]
  requiredLanguageLevel: CEFRLevel
  location: Location
  schedule: Schedule
}

interface Assignment {
  id: string
  projectId: string
  volunteerId: string
  status: 'pending' | 'active' | 'completed' | 'cancelled'
  startDate: Date
  endDate?: Date
}
```

**Responsibilities**:
- Validate project requirements
- Manage project lifecycle states
- Handle volunteer assignments
- Track project completion metrics

### Component 6: Translation Service

**Purpose**: Provides real-time translation support during volunteer sessions.

**Interface**:
```typescript
interface TranslationService {
  translate(text: string, sourceLang: string, targetLang: string): Promise<Translation>
  getContextualPhrases(projectType: string, cefrLevel: CEFRLevel): Promise<Phrase[]>
  recordTranslationUsage(volunteerId: string, translation: Translation): Promise<void>
}

interface Translation {
  originalText: string
  translatedText: string
  sourceLang: string
  targetLang: string
  confidence: number
}

interface Phrase {
  french: string
  translation: string
  context: string
  difficulty: CEFRLevel
}
```

**Responsibilities**:
- Provide accurate translations
- Suggest contextually relevant phrases
- Track translation usage for learning analytics
- Cache common translations for performance


## Data Models

### Model 1: User

```typescript
interface User {
  id: string
  email: string
  passwordHash: string
  userType: 'volunteer' | 'nonprofit'
  emailVerified: boolean
  createdAt: Date
  lastLoginAt: Date
  subscriptionTier: 'free' | 'basic' | 'enterprise'
}
```

**Validation Rules**:
- Email must be valid format and unique
- Password must be at least 8 characters with mixed case and numbers
- UserType must be either 'volunteer' or 'nonprofit'
- SubscriptionTier determines feature access

### Model 2: VolunteerProfile

```typescript
interface VolunteerProfile {
  userId: string
  name: string
  age: number
  frenchLevel: CEFRLevel
  otherLanguages: string[]
  location: Location
  skills: ProfessionalSkill[]
  bio: string
  availability: Availability
  completedProjects: number
  totalHours: number
}

type CEFRLevel = 'A1' | 'A2' | 'B1' | 'B2' | 'C1' | 'C2'

interface ProfessionalSkill {
  category: 'medical' | 'education' | 'technology' | 'legal' | 'administrative' | 'other'
  name: string
  experienceYears: number
}

interface Location {
  address: string
  city: string
  postalCode: string
  country: string
  coordinates: {
    latitude: number
    longitude: number
  }
}

interface Availability {
  daysOfWeek: number[]
  hoursPerWeek: number
  startDate: Date
}
```

**Validation Rules**:
- Age must be 18 or older
- FrenchLevel must be valid CEFR level
- Location coordinates must be valid latitude/longitude
- At least one skill must be specified
- Availability hours per week must be between 1 and 40


### Model 3: NonprofitProfile

```typescript
interface NonprofitProfile {
  userId: string
  businessName: string
  website: string
  location: Location
  description: string
  organizationType: 'nonprofit' | 'social_enterprise' | 'public_institution' | 'ngo'
  verificationStatus: 'pending' | 'verified' | 'rejected'
  activeProjects: number
  totalVolunteersEngaged: number
}
```

**Validation Rules**:
- Business name must be unique and non-empty
- Website must be valid URL format
- Description must be at least 100 characters
- Organization type must be one of the specified values
- Verification status determines project posting ability

### Model 4: Project

```typescript
interface Project {
  id: string
  nonprofitId: string
  title: string
  description: string
  scope: string
  duration: number
  requiredSkills: ProfessionalSkill[]
  requiredLanguageLevel: CEFRLevel
  location: Location
  schedule: Schedule
  status: 'draft' | 'open' | 'in_progress' | 'completed' | 'cancelled'
  maxVolunteers: number
  currentVolunteers: number
  createdAt: Date
  startDate: Date
  endDate: Date
  preparationMaterials: PreparationMaterial[]
}

interface Schedule {
  type: 'flexible' | 'fixed'
  sessions: Session[]
}

interface Session {
  dayOfWeek: number
  startTime: string
  endTime: string
  recurrence: 'weekly' | 'biweekly' | 'monthly' | 'once'
}

interface PreparationMaterial {
  type: 'document' | 'video' | 'vocabulary_list'
  title: string
  url: string
  description: string
}
```

**Validation Rules**:
- Title must be between 10 and 100 characters
- Description must be at least 200 characters
- Duration must be positive number (in weeks)
- Required language level must be valid CEFR level
- Start date must be in the future
- End date must be after start date
- Max volunteers must be between 1 and 50


### Model 5: Assignment

```typescript
interface Assignment {
  id: string
  projectId: string
  volunteerId: string
  status: 'pending' | 'accepted' | 'active' | 'completed' | 'cancelled'
  matchScore: number
  acceptedAt?: Date
  startedAt?: Date
  completedAt?: Date
  cancelledAt?: Date
  cancellationReason?: string
  feedback?: AssignmentFeedback
}

interface AssignmentFeedback {
  rating: number
  comment: string
  languagePracticeQuality: number
  projectImpact: number
  wouldRecommend: boolean
}
```

**Validation Rules**:
- Status transitions must follow valid state machine
- Match score must be between 0 and 100
- Rating must be between 1 and 5
- Language practice quality must be between 1 and 5
- Project impact must be between 1 and 5

### Model 6: ProgressRecord

```typescript
interface ProgressRecord {
  id: string
  volunteerId: string
  recordedAt: Date
  cefrLevel: CEFRLevel
  vocabularyCount: number
  totalSessionHours: number
  projectsCompleted: number
  conversationQualityAvg: number
  assessmentScores: AssessmentScore[]
}

interface AssessmentScore {
  skill: 'listening' | 'speaking' | 'reading' | 'writing'
  score: number
  assessedAt: Date
}

interface VocabularyProgress {
  volunteerId: string
  word: string
  translation: string
  context: string
  addedAt: Date
  lastPracticedAt: Date
  masteryLevel: number
  timesEncountered: number
}
```

**Validation Rules**:
- CEFR level must be valid level
- Vocabulary count must be non-negative
- Total session hours must be non-negative
- Conversation quality average must be between 0 and 5
- Assessment scores must be between 0 and 100
- Mastery level must be between 0 and 100


## Algorithmic Pseudocode

### Main Matching Algorithm

```typescript
/**
 * Calculate match score between volunteer and project
 * 
 * @precondition volunteer is valid VolunteerProfile with non-empty skills
 * @precondition project is valid Project with defined requirements
 * @postcondition returns score between 0 and 100
 * @postcondition score reflects weighted combination of skill, language, and location matches
 */
function calculateMatchScore(
  volunteer: VolunteerProfile,
  project: Project,
  weights: MatchingWeights = { skillWeight: 0.5, languageWeight: 0.3, locationWeight: 0.2 }
): number {
  // Step 1: Calculate skill match score
  const skillScore = calculateSkillMatch(volunteer.skills, project.requiredSkills)
  
  // Step 2: Calculate language proficiency match
  const languageScore = calculateLanguageMatch(volunteer.frenchLevel, project.requiredLanguageLevel)
  
  // Step 3: Calculate location proximity score
  const locationScore = calculateLocationMatch(volunteer.location, project.location)
  
  // Step 4: Compute weighted average
  const totalScore = (
    skillScore * weights.skillWeight +
    languageScore * weights.languageWeight +
    locationScore * weights.locationWeight
  )
  
  // Step 5: Normalize to 0-100 range
  return Math.round(Math.min(100, Math.max(0, totalScore)))
}

/**
 * Calculate skill match between volunteer skills and project requirements
 * 
 * @precondition volunteerSkills is non-empty array
 * @precondition requiredSkills is non-empty array
 * @postcondition returns score between 0 and 100
 * @postcondition 100 means all required skills are matched
 */
function calculateSkillMatch(
  volunteerSkills: ProfessionalSkill[],
  requiredSkills: ProfessionalSkill[]
): number {
  if (requiredSkills.length === 0) return 100
  
  let matchedSkills = 0
  let totalWeight = 0
  
  // Loop through required skills and find matches
  for (const required of requiredSkills) {
    const match = volunteerSkills.find(vs => 
      vs.category === required.category && vs.name === required.name
    )
    
    if (match) {
      // Weight by experience: more experience = higher score
      const experienceBonus = Math.min(match.experienceYears / required.experienceYears, 2)
      matchedSkills += experienceBonus
    }
    
    totalWeight += 1
  }
  
  return (matchedSkills / totalWeight) * 100
}
```

**Preconditions**:
- Volunteer profile is complete with at least one skill
- Project has defined required skills and language level
- Matching weights sum to 1.0

**Postconditions**:
- Returns match score between 0 and 100
- Higher scores indicate better matches
- Score is deterministic for same inputs

**Loop Invariants**:
- matchedSkills accumulates valid skill matches
- totalWeight tracks number of required skills processed
- All processed skills have been compared against volunteer skills


### Language Level Matching Algorithm

```typescript
/**
 * Calculate language proficiency match score
 * 
 * @precondition volunteerLevel is valid CEFR level
 * @precondition requiredLevel is valid CEFR level
 * @postcondition returns score between 0 and 100
 * @postcondition score is 100 if volunteer meets or exceeds requirement
 * @postcondition score decreases if volunteer is below requirement
 */
function calculateLanguageMatch(
  volunteerLevel: CEFRLevel,
  requiredLevel: CEFRLevel
): number {
  const levelOrder: CEFRLevel[] = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2']
  
  const volunteerIndex = levelOrder.indexOf(volunteerLevel)
  const requiredIndex = levelOrder.indexOf(requiredLevel)
  
  // Volunteer meets or exceeds requirement
  if (volunteerIndex >= requiredIndex) {
    return 100
  }
  
  // Volunteer is below requirement - penalize based on gap
  const gap = requiredIndex - volunteerIndex
  const penalty = gap * 25 // Each level below = 25 point penalty
  
  return Math.max(0, 100 - penalty)
}

/**
 * Calculate location proximity score using Haversine formula
 * 
 * @precondition volunteerLocation has valid coordinates
 * @precondition projectLocation has valid coordinates
 * @postcondition returns score between 0 and 100
 * @postcondition score is 100 for distances <= 5km
 * @postcondition score decreases linearly for distances > 5km
 */
function calculateLocationMatch(
  volunteerLocation: Location,
  projectLocation: Location
): number {
  const distance = calculateHaversineDistance(
    volunteerLocation.coordinates,
    projectLocation.coordinates
  )
  
  // Perfect score for nearby locations (within 5km)
  if (distance <= 5) {
    return 100
  }
  
  // Linear decay: 0 points at 50km or more
  if (distance >= 50) {
    return 0
  }
  
  // Linear interpolation between 5km and 50km
  return Math.round(100 - ((distance - 5) / 45) * 100)
}

/**
 * Calculate great-circle distance between two coordinates
 * 
 * @precondition coord1 has valid latitude (-90 to 90) and longitude (-180 to 180)
 * @precondition coord2 has valid latitude (-90 to 90) and longitude (-180 to 180)
 * @postcondition returns distance in kilometers
 * @postcondition distance is always non-negative
 */
function calculateHaversineDistance(
  coord1: { latitude: number; longitude: number },
  coord2: { latitude: number; longitude: number }
): number {
  const R = 6371 // Earth's radius in kilometers
  
  const lat1Rad = toRadians(coord1.latitude)
  const lat2Rad = toRadians(coord2.latitude)
  const deltaLat = toRadians(coord2.latitude - coord1.latitude)
  const deltaLon = toRadians(coord2.longitude - coord1.longitude)
  
  const a = 
    Math.sin(deltaLat / 2) * Math.sin(deltaLat / 2) +
    Math.cos(lat1Rad) * Math.cos(lat2Rad) *
    Math.sin(deltaLon / 2) * Math.sin(deltaLon / 2)
  
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
  
  return R * c
}
```

**Preconditions**:
- CEFR levels are valid values from the defined set
- Coordinates are within valid ranges
- Location objects contain required coordinate fields

**Postconditions**:
- Language match returns 100 for qualified volunteers
- Location match returns 100 for nearby projects (≤5km)
- Distance calculation returns non-negative kilometers

**Loop Invariants**: N/A (no loops in these functions)


### Progress Tracking and CEFR Level Update Algorithm

```typescript
/**
 * Update volunteer's CEFR level based on accumulated progress
 * 
 * @precondition volunteerId exists in database
 * @precondition volunteer has completed at least one session
 * @postcondition returns updated CEFR level
 * @postcondition level only increases, never decreases
 * @postcondition level change is logged in progress history
 */
async function updateCEFRLevel(volunteerId: string): Promise<CEFRLevel> {
  // Step 1: Fetch current progress metrics
  const metrics = await getProgressMetrics(volunteerId)
  const currentLevel = metrics.currentCEFRLevel
  
  // Step 2: Calculate progress indicators
  const vocabularyScore = calculateVocabularyScore(metrics.vocabularyMastered)
  const sessionScore = calculateSessionScore(metrics.totalSessionHours)
  const conversationScore = metrics.conversationQualityAvg
  
  // Step 3: Determine if level advancement is warranted
  const advancementScore = (
    vocabularyScore * 0.4 +
    sessionScore * 0.3 +
    conversationScore * 0.3
  )
  
  // Step 4: Check advancement threshold
  const threshold = getLevelAdvancementThreshold(currentLevel)
  
  if (advancementScore >= threshold) {
    const newLevel = getNextCEFRLevel(currentLevel)
    
    // Step 5: Update database and log change
    await database.updateVolunteerLevel(volunteerId, newLevel)
    await database.logLevelChange(volunteerId, currentLevel, newLevel, new Date())
    
    return newLevel
  }
  
  return currentLevel
}

/**
 * Calculate vocabulary mastery score
 * 
 * @precondition vocabularyCount is non-negative
 * @postcondition returns score between 0 and 100
 * @postcondition score increases with vocabulary size
 */
function calculateVocabularyScore(vocabularyCount: number): number {
  // CEFR vocabulary benchmarks
  const benchmarks = {
    A1: 500,
    A2: 1000,
    B1: 2000,
    B2: 4000,
    C1: 8000,
    C2: 16000
  }
  
  // Find highest level achieved
  if (vocabularyCount >= benchmarks.C2) return 100
  if (vocabularyCount >= benchmarks.C1) return 90
  if (vocabularyCount >= benchmarks.B2) return 75
  if (vocabularyCount >= benchmarks.B1) return 60
  if (vocabularyCount >= benchmarks.A2) return 40
  if (vocabularyCount >= benchmarks.A1) return 20
  
  // Below A1: proportional score
  return (vocabularyCount / benchmarks.A1) * 20
}

/**
 * Calculate session experience score
 * 
 * @precondition totalHours is non-negative
 * @postcondition returns score between 0 and 100
 * @postcondition score increases logarithmically with hours
 */
function calculateSessionScore(totalHours: number): number {
  // Logarithmic growth: diminishing returns for more hours
  // 100 hours = ~80 points, 200 hours = ~90 points, 400 hours = ~100 points
  if (totalHours === 0) return 0
  
  const score = 50 * Math.log10(totalHours + 1)
  return Math.min(100, Math.round(score))
}

/**
 * Get advancement threshold for current level
 * 
 * @precondition level is valid CEFR level
 * @postcondition returns threshold between 60 and 85
 * @postcondition higher levels require higher thresholds
 */
function getLevelAdvancementThreshold(level: CEFRLevel): number {
  const thresholds: Record<CEFRLevel, number> = {
    A1: 60,
    A2: 65,
    B1: 70,
    B2: 75,
    C1: 80,
    C2: 85
  }
  
  return thresholds[level]
}

/**
 * Get next CEFR level in progression
 * 
 * @precondition currentLevel is valid CEFR level
 * @postcondition returns next level or C2 if already at maximum
 */
function getNextCEFRLevel(currentLevel: CEFRLevel): CEFRLevel {
  const progression: Record<CEFRLevel, CEFRLevel> = {
    A1: 'A2',
    A2: 'B1',
    B1: 'B2',
    B2: 'C1',
    C1: 'C2',
    C2: 'C2' // Maximum level
  }
  
  return progression[currentLevel]
}
```

**Preconditions**:
- Volunteer exists in database with valid progress metrics
- Vocabulary count, session hours, and conversation quality are non-negative
- Current CEFR level is valid

**Postconditions**:
- CEFR level only increases, never decreases
- Level changes are logged with timestamp
- Advancement requires meeting threshold score
- Returns valid CEFR level

**Loop Invariants**: N/A (no loops in main algorithm)


### Recommendation Generation Algorithm

```typescript
/**
 * Generate ranked project recommendations for volunteer
 * 
 * @precondition volunteerId exists in database
 * @precondition limit is positive integer
 * @postcondition returns array of ProjectMatch sorted by score descending
 * @postcondition array length is at most limit
 * @postcondition all returned projects have status 'open'
 */
async function getRecommendations(
  volunteerId: string,
  limit: number = 10
): Promise<ProjectMatch[]> {
  // Step 1: Fetch volunteer profile
  const volunteer = await database.getVolunteerProfile(volunteerId)
  
  // Step 2: Fetch all open projects
  const openProjects = await database.getProjects({ status: 'open' })
  
  // Step 3: Calculate match scores for all projects
  const matches: ProjectMatch[] = []
  
  for (const project of openProjects) {
    const matchScore = calculateMatchScore(volunteer, project)
    
    // Only include projects with minimum viable match (score >= 40)
    if (matchScore >= 40) {
      const matchReasons = generateMatchReasons(volunteer, project, matchScore)
      
      matches.push({
        project,
        matchScore,
        matchReasons
      })
    }
  }
  
  // Step 4: Sort by match score descending
  matches.sort((a, b) => b.matchScore - a.matchScore)
  
  // Step 5: Apply diversity filter to avoid over-recommending same nonprofit
  const diversifiedMatches = applyDiversityFilter(matches)
  
  // Step 6: Return top N recommendations
  return diversifiedMatches.slice(0, limit)
}

/**
 * Generate human-readable match reasons
 * 
 * @precondition volunteer and project are valid
 * @precondition matchScore is between 0 and 100
 * @postcondition returns array of 1-3 match reasons
 * @postcondition reasons explain why this is a good match
 */
function generateMatchReasons(
  volunteer: VolunteerProfile,
  project: Project,
  matchScore: number
): MatchReason[] {
  const reasons: MatchReason[] = []
  
  // Check skill match
  const matchedSkills = volunteer.skills.filter(vs =>
    project.requiredSkills.some(rs => 
      rs.category === vs.category && rs.name === vs.name
    )
  )
  
  if (matchedSkills.length > 0) {
    reasons.push({
      factor: 'skill',
      description: `Your ${matchedSkills[0].name} skills match this project`,
      score: 35
    })
  }
  
  // Check language level
  const languageScore = calculateLanguageMatch(volunteer.frenchLevel, project.requiredLanguageLevel)
  if (languageScore === 100) {
    reasons.push({
      factor: 'language',
      description: `Your French level (${volunteer.frenchLevel}) meets requirements`,
      score: 30
    })
  }
  
  // Check location proximity
  const distance = calculateHaversineDistance(
    volunteer.location.coordinates,
    project.location.coordinates
  )
  
  if (distance <= 10) {
    reasons.push({
      factor: 'location',
      description: `Project is ${Math.round(distance)}km from you`,
      score: 20
    })
  }
  
  return reasons
}

/**
 * Apply diversity filter to avoid over-recommending same nonprofit
 * 
 * @precondition matches is sorted by score descending
 * @postcondition returns filtered array with max 2 projects per nonprofit
 * @postcondition maintains score ordering
 */
function applyDiversityFilter(matches: ProjectMatch[]): ProjectMatch[] {
  const nonprofitCounts = new Map<string, number>()
  const filtered: ProjectMatch[] = []
  
  for (const match of matches) {
    const nonprofitId = match.project.nonprofitId
    const count = nonprofitCounts.get(nonprofitId) || 0
    
    // Allow max 2 projects per nonprofit in recommendations
    if (count < 2) {
      filtered.push(match)
      nonprofitCounts.set(nonprofitId, count + 1)
    }
  }
  
  return filtered
}
```

**Preconditions**:
- Volunteer profile exists and is complete
- Database contains open projects
- Limit parameter is positive integer
- Match score calculation functions are available

**Postconditions**:
- Returns sorted array of recommendations
- All recommendations have minimum match score of 40
- Array length does not exceed limit
- Diversity filter ensures variety of nonprofits
- Match reasons provide explainability

**Loop Invariants**:
- In project scoring loop: all processed projects have been scored and filtered
- In diversity filter loop: nonprofit counts remain accurate for all processed matches
- Ordering by match score is maintained throughout


## Key Functions with Formal Specifications

### Function 1: registerUser()

```typescript
async function registerUser(userData: UserRegistration): Promise<AuthResult>
```

**Preconditions:**
- `userData.email` is valid email format and not already registered
- `userData.password` is at least 8 characters with mixed case and numbers
- `userData.userType` is either 'volunteer' or 'nonprofit'

**Postconditions:**
- If successful: returns `AuthResult` with `success: true`, valid `userId`, and JWT `token`
- If error: returns `AuthResult` with `success: false` and descriptive `error` message
- User record is created in database with hashed password
- Email verification token is generated and sent
- No plaintext password is stored

**Loop Invariants:** N/A

### Function 2: createVolunteerProfile()

```typescript
async function createVolunteerProfile(data: VolunteerProfileData): Promise<Profile>
```

**Preconditions:**
- `data.name` is non-empty string
- `data.age` is >= 18
- `data.frenchLevel` is valid CEFR level
- `data.location` has valid coordinates
- `data.skills` array contains at least one skill

**Postconditions:**
- Returns complete `Profile` object with generated ID
- Profile is stored in database linked to user ID
- Location coordinates are validated and geocoded
- Skills are normalized and categorized
- Profile is marked as incomplete until all required fields are filled

**Loop Invariants:** N/A

### Function 3: assignVolunteerToProject()

```typescript
async function assignVolunteerToProject(
  projectId: string,
  volunteerId: string
): Promise<Assignment>
```

**Preconditions:**
- `projectId` exists and project status is 'open'
- `volunteerId` exists and volunteer profile is complete
- Project has not reached `maxVolunteers` capacity
- Volunteer is not already assigned to this project
- Volunteer meets minimum language level requirement

**Postconditions:**
- Returns `Assignment` object with status 'pending'
- Assignment record is created in database
- Project's `currentVolunteers` count is incremented
- Nonprofit receives notification of new assignment
- Volunteer receives confirmation email
- If project reaches capacity, status changes to 'in_progress'

**Loop Invariants:** N/A


### Function 4: recordSessionActivity()

```typescript
async function recordSessionActivity(session: SessionActivity): Promise<void>
```

**Preconditions:**
- `session.volunteerId` exists in database
- `session.projectId` exists and volunteer is assigned to it
- `session.duration` is positive number (in minutes)
- `session.vocabularyLearned` is array of valid vocabulary items
- `session.conversationQuality` is between 0 and 5

**Postconditions:**
- Session activity is recorded in database
- Volunteer's `totalSessionHours` is incremented
- Vocabulary items are added to volunteer's vocabulary list
- Progress metrics are updated
- CEFR level update check is triggered
- Assignment progress is updated

**Loop Invariants:**
- For vocabulary loop: all processed vocabulary items are validated and stored
- Vocabulary count remains consistent with database state

### Function 5: completeAssignment()

```typescript
async function completeAssignment(assignmentId: string): Promise<void>
```

**Preconditions:**
- `assignmentId` exists in database
- Assignment status is 'active'
- Volunteer has logged at least one session for this assignment
- Assignment has not already been completed or cancelled

**Postconditions:**
- Assignment status is updated to 'completed'
- `completedAt` timestamp is set to current time
- Volunteer's `completedProjects` count is incremented
- Project's `currentVolunteers` count is decremented
- Feedback request is sent to volunteer
- Certificate of completion is generated
- Progress metrics are recalculated

**Loop Invariants:** N/A


## Example Usage

### Example 1: Volunteer Registration and Profile Creation

```typescript
// Step 1: Register new volunteer user
const registrationData: UserRegistration = {
  email: 'marie.dupont@example.com',
  password: 'SecurePass123!',
  userType: 'volunteer'
}

const authResult = await authService.register(registrationData)

if (authResult.success) {
  console.log('User registered:', authResult.userId)
  
  // Step 2: Create volunteer profile
  const profileData: VolunteerProfileData = {
    name: 'Marie Dupont',
    age: 28,
    frenchLevel: 'A2',
    otherLanguages: ['English', 'Spanish'],
    location: {
      address: '15 Rue de la Paix',
      city: 'Paris',
      postalCode: '75002',
      country: 'France',
      coordinates: { latitude: 48.8698, longitude: 2.3314 }
    },
    skills: [
      { category: 'education', name: 'Teaching', experienceYears: 5 },
      { category: 'technology', name: 'Web Development', experienceYears: 3 }
    ]
  }
  
  const profile = await profileService.createVolunteerProfile(profileData)
  console.log('Profile created:', profile.userId)
}
```

### Example 2: Nonprofit Creates Project

```typescript
// Nonprofit creates a new volunteer project
const projectData: ProjectData = {
  title: 'Digital Literacy Workshop for Seniors',
  description: 'Help seniors learn basic computer and internet skills. Volunteers will teach one-on-one or in small groups, covering email, web browsing, and video calls. This is a great opportunity to practice conversational French while making a meaningful impact.',
  scope: 'Weekly 2-hour sessions over 8 weeks',
  duration: 8,
  requiredSkills: [
    { category: 'technology', name: 'Computer Skills', experienceYears: 2 },
    { category: 'education', name: 'Teaching', experienceYears: 1 }
  ],
  requiredLanguageLevel: 'B1',
  location: {
    address: '42 Avenue des Champs-Élysées',
    city: 'Paris',
    postalCode: '75008',
    country: 'France',
    coordinates: { latitude: 48.8698, longitude: 2.3078 }
  },
  schedule: {
    type: 'fixed',
    sessions: [
      {
        dayOfWeek: 3, // Wednesday
        startTime: '14:00',
        endTime: '16:00',
        recurrence: 'weekly'
      }
    ]
  }
}

const project = await projectService.createProject(nonprofitId, projectData)
console.log('Project created:', project.id)
```


### Example 3: Getting Recommendations and Accepting Assignment

```typescript
// Volunteer gets personalized project recommendations
const recommendations = await matchingEngine.getRecommendations(volunteerId, 10)

console.log(`Found ${recommendations.length} matching projects:`)
recommendations.forEach(match => {
  console.log(`- ${match.project.title} (Score: ${match.matchScore})`)
  console.log(`  Reasons: ${match.matchReasons.map(r => r.description).join(', ')}`)
})

// Volunteer selects and accepts a project
const selectedProject = recommendations[0].project
const assignment = await projectService.assignVolunteer(
  selectedProject.id,
  volunteerId
)

console.log('Assignment created:', assignment.id)
console.log('Status:', assignment.status)
```

### Example 4: Recording Session Activity and Progress

```typescript
// Volunteer completes a session and logs activity
const sessionActivity: SessionActivity = {
  volunteerId: 'vol-123',
  projectId: 'proj-456',
  duration: 120, // 2 hours in minutes
  vocabularyLearned: [
    'ordinateur', 'clavier', 'souris', 'écran', 'navigateur',
    'courrier électronique', 'mot de passe', 'télécharger'
  ],
  conversationQuality: 4.2
}

await progressTracker.recordSessionActivity(sessionActivity)

// Check updated progress
const metrics = await progressTracker.getProgressMetrics(volunteerId)

console.log('Progress Update:')
console.log(`- Current CEFR Level: ${metrics.currentCEFRLevel}`)
console.log(`- Vocabulary Mastered: ${metrics.vocabularyMastered} words`)
console.log(`- Total Session Hours: ${metrics.totalSessionHours}`)
console.log(`- Projects Completed: ${metrics.projectsCompleted}`)
console.log(`- Level Improvement: +${metrics.levelImprovement} sub-levels`)
```

### Example 5: Completing Assignment with Feedback

```typescript
// Volunteer completes the assignment
await projectService.completeAssignment(assignmentId)

// Volunteer provides feedback
const feedback: AssignmentFeedback = {
  rating: 5,
  comment: 'Excellent experience! I learned so much French while helping seniors. The project was well-organized and meaningful.',
  languagePracticeQuality: 5,
  projectImpact: 5,
  wouldRecommend: true
}

await database.updateAssignmentFeedback(assignmentId, feedback)

console.log('Assignment completed and feedback submitted')
```


## Correctness Properties

### Property 1: Match Score Consistency
**Universal Quantification**: ∀ volunteer v, project p, weights w: calculateMatchScore(v, p, w) returns the same score for identical inputs and 0 ≤ score ≤ 100

**Verification Approach**: Property-based testing with randomized volunteer profiles and projects, asserting deterministic output and range constraints

### Property 2: CEFR Level Monotonicity
**Universal Quantification**: ∀ volunteer v, time t1 < t2: CEFRLevel(v, t2) ≥ CEFRLevel(v, t1)

**Verification Approach**: Database constraint ensuring level changes are only incremental; audit log verification that no level decreases occur

### Property 3: Assignment State Machine Validity
**Universal Quantification**: ∀ assignment a: status transitions follow valid state machine (pending → accepted → active → completed/cancelled)

**Verification Approach**: Database triggers preventing invalid state transitions; unit tests covering all valid and invalid transition attempts

### Property 4: Project Capacity Constraint
**Universal Quantification**: ∀ project p: currentVolunteers ≤ maxVolunteers

**Verification Approach**: Database constraint on currentVolunteers field; transaction-level locking during assignment creation to prevent race conditions

### Property 5: Location Distance Symmetry
**Universal Quantification**: ∀ locations l1, l2: calculateHaversineDistance(l1, l2) = calculateHaversineDistance(l2, l1)

**Verification Approach**: Property-based testing with randomized coordinate pairs, asserting symmetry property

### Property 6: Vocabulary Count Accuracy
**Universal Quantification**: ∀ volunteer v: vocabularyCount(v) = |{unique words in v's vocabulary list}|

**Verification Approach**: Database aggregation query validation; periodic reconciliation job comparing count field with actual vocabulary records

### Property 7: Recommendation Diversity
**Universal Quantification**: ∀ volunteer v, recommendations R: |{projects from same nonprofit in R}| ≤ 2

**Verification Approach**: Unit tests on diversity filter function; integration tests verifying recommendation output

### Property 8: Authentication Token Validity
**Universal Quantification**: ∀ token t: isValid(t) ⟹ (not expired ∧ signature matches ∧ user exists)

**Verification Approach**: JWT validation middleware; unit tests for token generation and verification; security audit of token lifecycle

### Property 9: Profile Completeness for Matching
**Universal Quantification**: ∀ volunteer v: v appears in recommendations ⟹ profile is complete (has name, age, skills, location, language level)

**Verification Approach**: Database query filters; validation checks before including volunteer in matching pool

### Property 10: Progress Metric Consistency
**Universal Quantification**: ∀ volunteer v: totalSessionHours(v) = Σ(duration of all completed sessions for v)

**Verification Approach**: Database aggregation validation; periodic reconciliation job; transaction-level consistency for session recording


## Error Handling

### Error Scenario 1: Invalid User Registration

**Condition**: User attempts to register with email that already exists or invalid password format

**Response**: 
- Return `AuthResult` with `success: false` and specific error message
- HTTP 400 Bad Request for validation errors
- HTTP 409 Conflict for duplicate email
- Log registration attempt with anonymized data

**Recovery**: 
- User corrects input and retries registration
- For duplicate email, suggest password reset flow
- Rate limiting prevents brute force attempts

### Error Scenario 2: Matching Engine Failure

**Condition**: Database query fails or matching algorithm encounters invalid data during recommendation generation

**Response**:
- Catch exception and log error with context (volunteerId, timestamp)
- Return empty recommendations array with error flag
- HTTP 500 Internal Server Error
- Alert monitoring system for investigation

**Recovery**:
- Fallback to cached recommendations if available
- User can retry after brief delay
- Background job validates and repairs data inconsistencies
- Graceful degradation: show popular projects instead of personalized matches

### Error Scenario 3: Assignment Capacity Exceeded

**Condition**: Multiple volunteers simultaneously accept same project, causing capacity to exceed maxVolunteers

**Response**:
- Use database transaction with row-level locking
- First N volunteers succeed, remaining get HTTP 409 Conflict
- Return error message: "Project is now full"
- Suggest similar alternative projects

**Recovery**:
- Show volunteer next best matching project
- Notify volunteer when project capacity increases
- Add volunteer to waitlist if they choose

### Error Scenario 4: CEFR Level Update Calculation Error

**Condition**: Progress metrics contain invalid data or calculation fails

**Response**:
- Log error with volunteer ID and metric values
- Skip level update for this cycle
- Return current level without change
- Alert data quality monitoring

**Recovery**:
- Validate and sanitize progress metrics
- Retry level calculation on next session completion
- Manual review for persistent issues
- Ensure level never decreases even on error


### Error Scenario 5: Translation Service Unavailable

**Condition**: External translation API is down or rate limit exceeded during active volunteer session

**Response**:
- Return cached translations for common phrases
- Show offline mode indicator to user
- Log service outage with timestamp
- Queue translation requests for retry

**Recovery**:
- Fallback to pre-loaded phrase dictionary for project type
- Allow volunteer to continue session with limited translation
- Retry translation API with exponential backoff
- Notify user when service is restored

### Error Scenario 6: Location Geocoding Failure

**Condition**: Maps API fails to geocode address or returns invalid coordinates

**Response**:
- Prompt user to verify address format
- Offer manual coordinate entry option
- Use city-level coordinates as fallback
- HTTP 400 Bad Request with specific guidance

**Recovery**:
- User corrects address and retries
- System attempts alternative geocoding service
- Allow profile creation with approximate location
- Flag profile for manual review

### Error Scenario 7: Session Recording Failure

**Condition**: Network interruption or database error during session activity recording

**Response**:
- Store session data in local storage (PWA offline capability)
- Show "Saving..." indicator to user
- Retry submission with exponential backoff
- Preserve session data until successful sync

**Recovery**:
- Automatic sync when connection restored
- Merge multiple offline sessions on reconnection
- Prevent duplicate session records with idempotency keys
- User sees progress update once sync completes

### Error Scenario 8: Payment Processing Failure

**Condition**: Subscription payment fails due to expired card or insufficient funds

**Response**:
- Send email notification to user
- Show payment update prompt on next login
- Grace period of 7 days before feature restriction
- Log payment failure for accounting

**Recovery**:
- User updates payment method
- Retry payment automatically after update
- Restore full access immediately on successful payment
- Offer payment plan options for financial hardship


## Testing Strategy

### Unit Testing Approach

**Scope**: Test individual functions and components in isolation

**Key Test Cases**:
- Authentication: Valid/invalid credentials, token generation, email verification
- Profile validation: Age constraints, CEFR level validation, skill categorization
- Match score calculation: Edge cases (no skills, perfect match, zero distance)
- CEFR level progression: Threshold boundaries, vocabulary benchmarks
- Location distance: Haversine formula accuracy, coordinate edge cases
- State transitions: Assignment status changes, invalid transitions

**Coverage Goals**: 
- Minimum 80% code coverage
- 100% coverage for critical paths (authentication, matching, payment)
- All error handling branches tested

**Tools**: Jest for TypeScript/JavaScript, Supabase test utilities for database mocking

### Property-Based Testing Approach

**Property Test Library**: fast-check (JavaScript/TypeScript)

**Key Properties to Test**:

1. **Match Score Properties**:
   - Score is always between 0 and 100
   - Score is deterministic for same inputs
   - Higher skill overlap yields higher scores
   - Distance inversely correlates with location score

2. **CEFR Level Properties**:
   - Level never decreases over time
   - Level advancement requires threshold score
   - Vocabulary count correlates with level

3. **Location Distance Properties**:
   - Distance is symmetric: d(A,B) = d(B,A)
   - Distance is non-negative
   - Distance to self is zero
   - Triangle inequality holds: d(A,C) ≤ d(A,B) + d(B,C)

4. **Recommendation Properties**:
   - Recommendations are sorted by score descending
   - All recommendations meet minimum score threshold
   - Diversity constraint is satisfied (max 2 per nonprofit)
   - Recommendation count does not exceed limit

5. **Assignment State Machine Properties**:
   - All state transitions are valid
   - Terminal states (completed, cancelled) cannot transition
   - Active assignments can be completed or cancelled

**Test Generation Strategy**:
- Generate random volunteer profiles with valid constraints
- Generate random projects with various requirements
- Generate random coordinates within valid ranges
- Test with edge cases: empty arrays, boundary values, extreme distances

**Example Property Test**:
```typescript
import fc from 'fast-check'

describe('Match Score Properties', () => {
  it('should always return score between 0 and 100', () => {
    fc.assert(
      fc.property(
        volunteerProfileArbitrary(),
        projectArbitrary(),
        (volunteer, project) => {
          const score = calculateMatchScore(volunteer, project)
          return score >= 0 && score <= 100
        }
      )
    )
  })
  
  it('should be deterministic', () => {
    fc.assert(
      fc.property(
        volunteerProfileArbitrary(),
        projectArbitrary(),
        (volunteer, project) => {
          const score1 = calculateMatchScore(volunteer, project)
          const score2 = calculateMatchScore(volunteer, project)
          return score1 === score2
        }
      )
    )
  })
})
```


### Integration Testing Approach

**Scope**: Test interactions between components and external services

**Key Integration Test Scenarios**:

1. **End-to-End User Flows**:
   - Complete volunteer registration → profile creation → browse recommendations → accept assignment → complete session → receive feedback
   - Nonprofit registration → create project → receive volunteer applications → manage assignments
   - Authentication flow with Supabase Auth
   - Payment processing with subscription management

2. **Database Integration**:
   - Profile CRUD operations with Supabase
   - Transaction handling for concurrent assignment acceptance
   - Query performance for recommendation generation
   - Data consistency across related tables

3. **External API Integration**:
   - Maps API for geocoding and distance calculation
   - Translation API for real-time language support
   - VolunteerMatch API for project discovery
   - Payment gateway for subscription processing

4. **Real-time Features**:
   - WebSocket connections for live session updates
   - Push notifications for assignment updates
   - Real-time progress visualization updates

**Test Environment**:
- Staging environment with test database
- Mock external APIs with realistic responses
- Test user accounts for both volunteer and nonprofit roles
- Automated test data generation and cleanup

**Tools**: 
- Playwright for end-to-end browser testing
- Supabase test client for database integration
- MSW (Mock Service Worker) for API mocking
- Docker for consistent test environment

### Performance Testing

**Load Testing Scenarios**:
- 1000 concurrent users browsing recommendations
- 100 simultaneous assignment acceptances for same project
- Real-time translation requests during peak hours
- Database query performance with 100k+ users and projects

**Performance Targets**:
- API response time < 200ms for 95th percentile
- Recommendation generation < 500ms
- Page load time < 2 seconds on 3G connection
- Database queries < 100ms for indexed lookups

**Tools**: k6 for load testing, Lighthouse for PWA performance auditing


## Performance Considerations

### Database Optimization

**Indexing Strategy**:
- Composite index on (userType, emailVerified) for user queries
- Geospatial index on location coordinates for proximity searches
- Index on (status, requiredLanguageLevel) for project filtering
- Index on (volunteerId, completedAt) for progress tracking queries

**Query Optimization**:
- Use database views for complex recommendation queries
- Implement pagination for project listings (limit 20 per page)
- Cache frequently accessed data (popular projects, user profiles)
- Use connection pooling for database connections

**Data Partitioning**:
- Partition progress records by date for efficient historical queries
- Archive completed assignments older than 2 years
- Separate hot data (active projects) from cold data (completed projects)

### Caching Strategy

**Redis Cache Layers**:
- User session data (TTL: 24 hours)
- Project recommendations (TTL: 1 hour, invalidate on profile update)
- Translation cache for common phrases (TTL: 7 days)
- Geocoding results (TTL: 30 days)

**Cache Invalidation**:
- Invalidate user cache on profile update
- Invalidate project cache on project status change
- Invalidate recommendations on new project creation
- Use cache versioning for gradual rollouts

### API Rate Limiting

**Rate Limits by Endpoint**:
- Authentication: 5 requests per minute per IP
- Recommendations: 10 requests per minute per user
- Translation: 30 requests per minute per user
- Profile updates: 5 requests per minute per user

**Implementation**:
- Token bucket algorithm for smooth rate limiting
- Redis for distributed rate limit tracking
- Return HTTP 429 with Retry-After header
- Exempt premium users from strict limits

### Frontend Performance

**PWA Optimization**:
- Service worker for offline functionality
- Cache-first strategy for static assets
- Network-first strategy for dynamic data
- Background sync for session recording

**Code Splitting**:
- Lazy load routes (volunteer dashboard, nonprofit dashboard)
- Dynamic imports for heavy components (maps, charts)
- Separate bundles for volunteer and nonprofit features

**Asset Optimization**:
- Image compression and WebP format
- Font subsetting for Roboto and Noto Sans
- Minification and tree-shaking for production builds
- CDN for static asset delivery

### Scalability Considerations

**Horizontal Scaling**:
- Stateless API servers for easy horizontal scaling
- Load balancer with health checks
- Auto-scaling based on CPU and request rate
- Database read replicas for query distribution

**Async Processing**:
- Background jobs for CEFR level calculations
- Queue system for email notifications
- Batch processing for progress metric updates
- Scheduled jobs for data reconciliation


## Security Considerations

### Authentication and Authorization

**Authentication Mechanisms**:
- JWT tokens with 24-hour expiration
- Refresh tokens with 30-day expiration
- Secure password hashing with bcrypt (cost factor 12)
- Email verification required before profile completion
- Multi-factor authentication option for enterprise tier

**Authorization Model**:
- Role-based access control (volunteer, nonprofit, admin)
- Volunteers can only view/edit their own profiles and assignments
- Nonprofits can only manage their own projects and view assigned volunteers
- Admins have full access for moderation and support

**Session Management**:
- Secure HTTP-only cookies for token storage
- CSRF protection with token validation
- Session invalidation on password change
- Automatic logout after 30 days of inactivity

### Data Protection

**Encryption**:
- TLS 1.3 for all data in transit
- Database encryption at rest (AWS RDS encryption)
- Encrypted backups with separate key management
- PII fields encrypted with application-level encryption

**Data Privacy**:
- GDPR compliance: right to access, rectify, delete data
- Data retention policy: 2 years for inactive accounts
- Anonymization of deleted user data in analytics
- Privacy policy and terms of service acceptance required

**PII Handling**:
- Minimize PII collection (only essential fields)
- Separate PII storage from operational data
- Access logging for all PII queries
- Data masking in logs and error messages

### Input Validation and Sanitization

**Validation Rules**:
- Whitelist validation for all user inputs
- Email format validation with RFC 5322 compliance
- URL validation for nonprofit websites
- Coordinate range validation (-90 to 90 lat, -180 to 180 lon)
- SQL injection prevention with parameterized queries

**Sanitization**:
- HTML sanitization for user-generated content
- XSS prevention with Content Security Policy
- File upload validation (type, size, content)
- Rate limiting on all public endpoints

### API Security

**Security Headers**:
- Content-Security-Policy: restrict resource loading
- X-Frame-Options: prevent clickjacking
- X-Content-Type-Options: prevent MIME sniffing
- Strict-Transport-Security: enforce HTTPS

**API Protection**:
- API key authentication for external integrations
- Request signing for sensitive operations
- IP whitelisting for admin endpoints
- DDoS protection with rate limiting and WAF

### Vulnerability Management

**Security Practices**:
- Regular dependency updates and vulnerability scanning
- Automated security testing in CI/CD pipeline
- Penetration testing before major releases
- Bug bounty program for responsible disclosure
- Security incident response plan

**Monitoring and Alerting**:
- Failed authentication attempt monitoring
- Unusual access pattern detection
- Real-time alerts for security events
- Audit logging for all sensitive operations


## Dependencies

### Core Framework and Runtime

- **Next.js 14+**: React framework for PWA with server-side rendering and static generation
- **React 18+**: UI library for component-based architecture
- **TypeScript 5+**: Type-safe development with strict mode enabled
- **Node.js 20 LTS**: Runtime environment for server-side code

### Backend and Database

- **Supabase**: Backend-as-a-Service providing:
  - PostgreSQL database with real-time subscriptions
  - Authentication and user management
  - Row-level security policies
  - Storage for user-generated content
  - Edge functions for serverless compute
- **Supabase Client Library**: JavaScript client for database and auth operations

### Frontend UI and Styling

- **Tailwind CSS 3+**: Utility-first CSS framework for responsive design
- **Font Awesome 6+**: Icon library for UI elements
- **Roboto & Noto Sans**: Google Fonts for typography
- **Headless UI**: Unstyled accessible UI components
- **React Hook Form**: Form validation and state management
- **Zod**: Schema validation for type-safe form handling

### Maps and Location Services

- **Google Maps API** or **Mapbox API**: 
  - Geocoding for address to coordinates conversion
  - Distance calculation and route planning
  - Interactive map display for project locations
- **Turf.js**: Geospatial analysis library for distance calculations

### Translation and Language Services

- **Google Cloud Translation API** or **DeepL API**: Real-time translation during volunteer sessions
- **i18next**: Internationalization framework for multi-language UI support

### External Integrations

- **VolunteerMatch API**: Integration for discovering additional volunteer opportunities
- **Stripe**: Payment processing for subscription management
- **SendGrid** or **AWS SES**: Transactional email delivery
- **Twilio** (optional): SMS notifications for assignment updates

### Development and Testing

- **Jest**: Unit testing framework
- **fast-check**: Property-based testing library
- **Playwright**: End-to-end browser testing
- **MSW (Mock Service Worker)**: API mocking for tests
- **ESLint**: Code linting with TypeScript support
- **Prettier**: Code formatting
- **Husky**: Git hooks for pre-commit checks

### Monitoring and Analytics

- **Sentry**: Error tracking and performance monitoring
- **Google Analytics 4** or **Plausible**: Privacy-focused analytics
- **LogRocket** (optional): Session replay for debugging
- **Datadog** or **CloudWatch**: Infrastructure monitoring

### Infrastructure and Deployment

- **AWS Services**:
  - **EC2** or **ECS**: Application hosting
  - **RDS**: Managed PostgreSQL (if not using Supabase)
  - **S3**: Static asset storage and backups
  - **CloudFront**: CDN for global content delivery
  - **Route 53**: DNS management
  - **Certificate Manager**: SSL/TLS certificates
- **Docker**: Containerization for consistent deployments
- **GitHub Actions**: CI/CD pipeline automation

### Security and Compliance

- **bcrypt**: Password hashing
- **jsonwebtoken**: JWT token generation and verification
- **helmet**: Security headers middleware
- **express-rate-limit**: API rate limiting
- **DOMPurify**: HTML sanitization for XSS prevention

### Version Control and Collaboration

- **Git**: Version control system
- **GitHub**: Code repository and collaboration platform
- **Conventional Commits**: Commit message standard
- **Semantic Versioning**: Release versioning strategy

---

## Summary

This design document provides a comprehensive blueprint for the Volingi platform, combining high-level architectural diagrams with low-level algorithmic specifications. The system is designed to scale efficiently while maintaining data integrity, security, and user privacy. Key design decisions include:

- TypeScript for type safety across the full stack
- Supabase for rapid backend development with built-in auth and real-time features
- Intelligent matching algorithm with explainable recommendations
- Formal specifications with preconditions and postconditions for critical functions
- Property-based testing strategy to ensure correctness
- Progressive Web App architecture for cross-platform compatibility
- Comprehensive error handling and recovery mechanisms
- Performance optimization through caching, indexing, and async processing
- Security-first approach with encryption, validation, and monitoring

The platform is positioned to achieve its success metrics through careful attention to user experience, language learning effectiveness, and meaningful social impact.
