export type AppTab =
  | 'overview'
  | 'scanner'
  | 'workouts'
  | 'nutrition'
  | 'grooming'
  | 'coach'
  | 'progress'
  | 'profile';

export type FitnessGoal = 'fat_loss' | 'muscle_gain' | 'recomp' | 'maintenance';
export type ActivityLevel = 'sedentary' | 'light' | 'moderate' | 'active';
export type SkinType = 'oily' | 'dry' | 'combination' | 'normal' | 'sensitive';

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  age: number;
  weightKg: number;
  heightCm: number;
  goal: FitnessGoal;
  activityLevel: ActivityLevel;
  skinType: SkinType;
  targetSleepHours: number;
  waterGoalLiters: number;
  createdAt: string;
}

export interface FeatureScore {
  score: number;
  summary: string;
  tip: string;
}

export interface FaceScanRecord {
  id: string;
  createdAt: string;
  imageDataUrl?: string;
  savePhoto: boolean;
  overallScore: number;
  faceShape: string;
  features: {
    skin: FeatureScore;
    jawline: FeatureScore;
    eyes: FeatureScore;
    symmetry: FeatureScore;
    hairBeard: FeatureScore;
  };
  strengths: string[];
  topPriorities: string[];
  weeklyActionPlan: string[];
  disclaimer?: string;
}

export interface WorkoutLog {
  id: string;
  programId: string;
  programTitle: string;
  durationMinutes: number;
  xpEarned: number;
  caloriesBurned: number;
  completedAt: string;
}

export interface MealItem {
  name: string;
  calories: number;
  protein: number;
  carbs: number;
  fats: number;
  ingredients: string[];
  timing: string;
}

export interface MealPlan {
  generatedAt: string;
  targetCalories: number;
  targetProtein: number;
  meals: MealItem[];
  hydrationTip: string;
}

export interface DailyLog {
  date: string; // YYYY-MM-DD
  completedMissions: string[];
  groomingDone: string[];
  waterLiters: number;
  sleepHours: number;
  caloriesLogged: number;
  proteinLogged: number;
  weightKg?: number;
}

export interface ProgressPhoto {
  id: string;
  createdAt: string;
  label: string;
  weightKg?: number;
  note?: string;
  imageDataUrl: string;
}

export interface CoachMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  createdAt: string;
}

export interface AppDataState {
  profile: UserProfile;
  xp: number;
  streakDays: number;
  lastActiveDate: string;
  faceScans: FaceScanRecord[];
  workoutLogs: WorkoutLog[];
  dailyLogs: Record<string, DailyLog>;
  mealPlan: MealPlan | null;
  progressPhotos: ProgressPhoto[];
  coachMessages: CoachMessage[];
  unlockedAchievements: string[];
}

export interface AuthSessionResponse {
  authenticated: boolean;
  user: {
    id: string;
    name: string;
    email: string;
    createdAt: string;
  } | null;
  token?: string;
  data: AppDataState | null;
}

export interface ScanCooldownInfo {
  canScan: boolean;
  nextScanAt: string | null;
  remainingMs: number;
  remainingFormatted: string;
}
