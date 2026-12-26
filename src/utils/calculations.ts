import { ActivityLevel, FitnessGoal, ScanCooldownInfo, SkinType, UserProfile } from '../types/app';
import { LEVEL_TITLES } from '../data/programs';

export function getTodayKey(date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function formatArabicDate(iso: string): string {
  try {
    return new Intl.DateTimeFormat('ar-SA', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    }).format(new Date(iso));
  } catch {
    return iso.slice(0, 10);
  }
}

export function formatArabicDateTime(iso: string): string {
  try {
    return new Intl.DateTimeFormat('ar-SA', {
      day: 'numeric',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date(iso));
  } catch {
    return iso.slice(0, 16);
  }
}

export function calculateNutritionTargets(profile: Pick<UserProfile, 'age' | 'weightKg' | 'heightCm' | 'activityLevel' | 'goal'>) {
  const weight = Math.max(40, Math.min(220, Number(profile.weightKg) || 75));
  const height = Math.max(130, Math.min(230, Number(profile.heightCm) || 178));
  const age = Math.max(14, Math.min(85, Number(profile.age) || 24));

  // Mifflin-St Jeor equation for men
  const bmr = 10 * weight + 6.25 * height - 5 * age + 5;

  const multipliers: Record<ActivityLevel, number> = {
    sedentary: 1.25,
    light: 1.38,
    moderate: 1.55,
    active: 1.72,
  };

  const tdee = Math.round(bmr * (multipliers[profile.activityLevel] || 1.5));

  let targetCalories = tdee;
  let proteinPerKg = 1.8;

  if (profile.goal === 'fat_loss') {
    targetCalories = Math.max(1450, tdee - 450);
    proteinPerKg = 2.0;
  } else if (profile.goal === 'muscle_gain') {
    targetCalories = tdee + 280;
    proteinPerKg = 1.9;
  } else if (profile.goal === 'recomp') {
    targetCalories = tdee - 120;
    proteinPerKg = 2.0;
  }

  const proteinGrams = Math.round(weight * proteinPerKg);
  const fatGrams = Math.round((targetCalories * 0.25) / 9);
  const carbGrams = Math.max(60, Math.round((targetCalories - proteinGrams * 4 - fatGrams * 9) / 4));
  const waterLiters = Number((weight * 0.038).toFixed(1));

  return {
    bmr: Math.round(bmr),
    tdee,
    targetCalories: Math.round(targetCalories),
    proteinGrams,
    fatGrams,
    carbGrams,
    waterLiters: Math.max(2.2, Math.min(4.8, waterLiters)),
  };
}

export function getLevelInfo(xp: number) {
  const safeXp = Math.max(0, Math.floor(xp || 0));
  const xpPerLevel = 250;
  const level = Math.floor(safeXp / xpPerLevel) + 1;
  const currentLevelXp = safeXp % xpPerLevel;
  const progressPercent = Math.min(100, Math.round((currentLevelXp / xpPerLevel) * 100));
  const title = LEVEL_TITLES[Math.min(LEVEL_TITLES.length - 1, level - 1)];
  return {
    level,
    title,
    xp: safeXp,
    currentLevelXp,
    xpForNext: xpPerLevel,
    xpRemaining: xpPerLevel - currentLevelXp,
    progressPercent,
  };
}

export const COOLDOWN_MS = 24 * 60 * 60 * 1000;

export function getScanCooldown(lastScanIso?: string | null): ScanCooldownInfo {
  if (!lastScanIso) {
    return { canScan: true, nextScanAt: null, remainingMs: 0, remainingFormatted: '00:00:00' };
  }
  const lastTime = new Date(lastScanIso).getTime();
  if (Number.isNaN(lastTime)) {
    return { canScan: true, nextScanAt: null, remainingMs: 0, remainingFormatted: '00:00:00' };
  }
  const nextTime = lastTime + COOLDOWN_MS;
  const remaining = Math.max(0, nextTime - Date.now());
  if (remaining === 0) {
    return { canScan: true, nextScanAt: null, remainingMs: 0, remainingFormatted: '00:00:00' };
  }
  const hrs = Math.floor(remaining / (1000 * 60 * 60));
  const mins = Math.floor((remaining % (1000 * 60 * 60)) / (1000 * 60));
  const secs = Math.floor((remaining % (1000 * 60)) / 1000);
  return {
    canScan: false,
    nextScanAt: new Date(nextTime).toISOString(),
    remainingMs: remaining,
    remainingFormatted: `${String(hrs).padStart(2, '0')}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`,
  };
}

export const GOAL_LABELS: Record<FitnessGoal, string> = {
  fat_loss: 'حرق الدهون وتحديد الوجه',
  muscle_gain: 'بناء عضلات صافية',
  recomp: 'بناء عضل وحرق دهون معاً',
  maintenance: 'توازن ولياقة دائمة',
};

export const ACTIVITY_LABELS: Record<ActivityLevel, string> = {
  sedentary: 'قليل الحركة',
  light: 'نشاط خفيف (1-2 أسبوعياً)',
  moderate: 'نشاط متوسط (3-4 أسبوعياً)',
  active: 'نشيط جداً (5+ أسبوعياً)',
};

export const SKIN_TYPE_LABELS: Record<SkinType, string> = {
  oily: 'دهنية',
  dry: 'جافة',
  combination: 'مختلطة',
  normal: 'عادية',
  sensitive: 'حساسة',
};
