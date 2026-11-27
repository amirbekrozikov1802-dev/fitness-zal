export type TabId = 'home' | 'schedule' | 'coach' | 'pass' | 'profile';

export type DayKey = 'Dush' | 'Sesh' | 'Chor' | 'Pay' | 'Jum' | 'Shan' | 'Yak';

export type WorkoutCategory =
  | 'Hammasi'
  | 'CrossFit'
  | 'Yoga'
  | 'Boks'
  | 'Pilates'
  | 'Cycling';

export type WorkoutLevel = 'Boshlang‘ich' | 'O‘rta' | 'Yuqori';

export interface TelegramUser {
  id: number;
  first_name: string;
  last_name?: string;
  username?: string;
  photo_url?: string;
  language_code?: string;
}

export interface RegisteredProfile {
  firstName: string;
  lastName: string;
  phone: string;
  registeredAt: string;
}

export interface SubscriptionPlan {
  id: string;
  title: string;
  subtitle: string;
  durationMonths: number;
  durationDays: number;
  price: number;
  formattedPrice: string;
  features: string[];
  isPopular?: boolean;
  badge?: string;
  freezeDaysAllowed: number;
}

export type MembershipStatus = 'active' | 'frozen' | 'expired' | 'none';

export interface FreezeRecord {
  id: string;
  startedAt: string;
  endsAt: string;
  days: number;
}

export interface UserMembership {
  status: MembershipStatus;
  isActive: boolean;
  planId: string;
  planTitle: string;
  startedAt: string;
  expiresAt: string;
  daysLeft: number;
  totalDays: number;
  isFrozen: boolean;
  frozenAt: string | null;
  frozenUntil: string | null;
  freezeDaysAllowed: number;
  freezeDaysUsed: number;
  freezeHistory: FreezeRecord[];
  qrSeed: string;
}

export interface WorkoutClass {
  id: string;
  day: DayKey;
  dateISO: string;
  startTime: string;
  endTime: string;
  durationMinutes: number;
  title: string;
  category: Exclude<WorkoutCategory, 'Hammasi'>;
  level: WorkoutLevel;
  room: string;
  trainerId: string;
  trainerName: string;
  totalSpots: number;
  bookedSpots: number;
  isUserBooked: boolean;
  reminderEnabled: boolean;
  description: string;
}

export interface Trainer {
  id: string;
  name: string;
  specialty: string;
  experienceYears: number;
  rating: number;
  reviewsCount: number;
  bio: string;
  certifications: string[];
  initials: string;
  accentClass: string;
  pricePerSession: number;
  availableTimes: string[];
}

export interface VisitRecord {
  id: string;
  dateISO: string;
  time: string;
  activity: string;
  zone: string;
}

export interface PersonalTrainingRequest {
  id: string;
  trainerId: string;
  trainerName: string;
  preferredDay: string;
  preferredTime: string;
  goal: string;
  phone: string;
  createdAt: string;
  status: 'yuborildi' | 'tasdiqlandi';
}

export interface TrialBookingRequest {
  id: string;
  fullName: string;
  phone: string;
  preferredGoal: string;
  createdAt: string;
}

export interface ReferralInfo {
  code: string;
  invitedCount: number;
  bonusDaysEarned: number;
  bonusPerInviteDays: number;
}

export interface BmiResult {
  bmi: number;
  category: 'Vazn yetishmovchiligi' | 'Normal vazn' | 'Ortiqcha vazn' | 'Semizlik';
  badgeTone: 'sky' | 'lime' | 'amber' | 'rose';
  idealWeightMinKg: number;
  idealWeightMaxKg: number;
  recommendedCategory: Exclude<WorkoutCategory, 'Hammasi'>;
  recommendationTitle: string;
  recommendationText: string;
}

export type FitnessGoal = 'lose' | 'maintain' | 'gain';

export interface NutritionPlan {
  calories: number;
  proteinGrams: number;
  fatGrams: number;
  carbsGrams: number;
  waterLiters: number;
  waterGlasses: number;
}

export interface StreakState {
  weeklyStreak: number;
  workoutsCompletedForReward: number;
  rewardTargetWorkouts: number;
  rewardClaimed: boolean;
  rewardTitle: string;
  daysSinceLastVisit: number;
}

export interface LeaderboardEntry {
  id: string;
  name: string;
  initials: string;
  visitsThisMonth: number;
  runningKmThisMonth: number;
  streakWeeks: number;
  isCurrentUser?: boolean;
}

export interface MachineGuide {
  id: string;
  qrCode: string;
  name: string;
  muscleGroup: string;
  zone: string;
  durationSec: number;
  steps: string[];
  safetyTip: string;
  motionType: 'press' | 'pull' | 'squat' | 'cardio';
}

export interface ExerciseLogEntry {
  id: string;
  exerciseName: string;
  weightKg: number;
  reps: number;
  sets: number;
  dateISO: string;
}

export interface BarMenuItem {
  id: string;
  name: string;
  category: 'Kokteyl' | 'Kofe' | 'Ichimlik' | 'Snack';
  description: string;
  proteinGrams?: number;
  kcal: number;
  price: number;
}

export interface BarOrder {
  id: string;
  items: { name: string; qty: number; price: number }[];
  totalPrice: number;
  prepMinutes: 10 | 0;
  status: 'tayyorlanmoqda' | 'tayyor';
  createdAt: string;
}

export interface LockerState {
  lockerNumber: string;
  zone: string;
  isLocked: boolean;
  batteryPercent: number;
  lastUpdatedAt: string;
}

export interface TransformationStory {
  id: string;
  memberName: string;
  durationLabel: string;
  resultBadge: string;
  beforeStats: string;
  afterStats: string;
  story: string;
  program: string;
}

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

export interface SmartNotificationPrefs {
  expiryReminder3Days: boolean;
  inactivityNudge5Days: boolean;
  workoutReminder1Hour: boolean;
}
