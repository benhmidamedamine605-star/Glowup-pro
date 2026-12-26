import { useCallback, useEffect, useRef, useState } from 'react';
import {
  AppDataState,
  CoachMessage,
  DailyLog,
  FaceScanRecord,
  MealPlan,
  ProgressPhoto,
  UserProfile,
  WorkoutLog,
} from '../types/app';
import { ACHIEVEMENTS } from '../data/programs';
import { getTodayKey } from '../utils/calculations';

const LOCAL_STORAGE_KEY = 'glowup_pro_state_v1';
const TOKEN_KEY = 'glowup_pro_token_v1';

export function createDefaultState(): AppDataState {
  const today = getTodayKey();
  return {
    profile: {
      id: 'local_guest',
      name: 'بطل GLOWUP',
      email: '',
      age: 24,
      weightKg: 76,
      heightCm: 178,
      goal: 'recomp',
      activityLevel: 'moderate',
      skinType: 'combination',
      targetSleepHours: 8,
      waterGoalLiters: 2.9,
      createdAt: new Date().toISOString(),
    },
    xp: 0,
    streakDays: 1,
    lastActiveDate: today,
    faceScans: [],
    workoutLogs: [],
    dailyLogs: {
      [today]: {
        date: today,
        completedMissions: [],
        groomingDone: [],
        waterLiters: 0,
        sleepHours: 7.5,
        caloriesLogged: 0,
        proteinLogged: 0,
      },
    },
    mealPlan: null,
    progressPhotos: [],
    coachMessages: [],
    unlockedAchievements: [],
  };
}

function getEmptyDailyLog(date: string): DailyLog {
  return {
    date,
    completedMissions: [],
    groomingDone: [],
    waterLiters: 0,
    sleepHours: 7.5,
    caloriesLogged: 0,
    proteinLogged: 0,
  };
}

function loadLocalState(): AppDataState {
  try {
    const raw = localStorage.getItem(LOCAL_STORAGE_KEY);
    if (!raw) return createDefaultState();
    const parsed = JSON.parse(raw) as Partial<AppDataState>;
    const fallback = createDefaultState();
    return {
      ...fallback,
      ...parsed,
      profile: { ...fallback.profile, ...(parsed.profile || {}) },
      dailyLogs: parsed.dailyLogs || fallback.dailyLogs,
      faceScans: Array.isArray(parsed.faceScans) ? parsed.faceScans : [],
      workoutLogs: Array.isArray(parsed.workoutLogs) ? parsed.workoutLogs : [],
      progressPhotos: Array.isArray(parsed.progressPhotos) ? parsed.progressPhotos : [],
      coachMessages: Array.isArray(parsed.coachMessages) ? parsed.coachMessages : [],
      unlockedAchievements: Array.isArray(parsed.unlockedAchievements) ? parsed.unlockedAchievements : [],
    };
  } catch {
    return createDefaultState();
  }
}

function saveLocalState(state: AppDataState) {
  try {
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Handle storage quota gracefully if user saves many large photos
  }
}

function getAuthHeaders(): Record<string, string> {
  const token = localStorage.getItem(TOKEN_KEY);
  return token
    ? { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` }
    : { 'Content-Type': 'application/json' };
}

function checkAchievements(next: AppDataState): AppDataState {
  const newlyUnlocked: string[] = [];
  let bonusXp = 0;
  for (const ach of ACHIEVEMENTS) {
    if (!next.unlockedAchievements.includes(ach.id) && ach.check(next)) {
      newlyUnlocked.push(ach.id);
      bonusXp += ach.xpBonus;
    }
  }
  if (!newlyUnlocked.length) return next;
  return {
    ...next,
    xp: next.xp + bonusXp,
    unlockedAchievements: [...next.unlockedAchievements, ...newlyUnlocked],
  };
}

function updateStreak(state: AppDataState): AppDataState {
  const today = getTodayKey();
  if (state.lastActiveDate === today) return state;
  const last = new Date(`${state.lastActiveDate}T00:00:00`);
  const now = new Date(`${today}T00:00:00`);
  const diffDays = Math.round((now.getTime() - last.getTime()) / (1000 * 60 * 60 * 24));
  const nextStreak = diffDays === 1 ? state.streakDays + 1 : 1;
  return { ...state, streakDays: nextStreak, lastActiveDate: today };
}

export function useGlowUpStore() {
  const [state, setState] = useState<AppDataState>(() => loadLocalState());
  const [authUser, setAuthUser] = useState<{ id: string; name: string; email: string; createdAt: string } | null>(null);
  const [authChecked, setAuthChecked] = useState(false);
  const [syncStatus, setSyncStatus] = useState<'idle' | 'syncing' | 'synced' | 'error'>('idle');
  const [toast, setToast] = useState<string | null>(null);
  const syncTimerRef = useRef<number | null>(null);

  const showToast = useCallback((message: string) => {
    setToast(message);
    window.setTimeout(() => {
      setToast((prev) => (prev === message ? null : prev));
    }, 3200);
  }, []);

  // Persist locally & schedule debounced server sync if authenticated
  const commitState = useCallback(
    (updater: (prev: AppDataState) => AppDataState, shouldSync = true) => {
      setState((prev) => {
        const updatedBase = updater(prev);
        const withAchievements = checkAchievements(updatedBase);
        saveLocalState(withAchievements);

        if (shouldSync && localStorage.getItem(TOKEN_KEY)) {
          if (syncTimerRef.current) window.clearTimeout(syncTimerRef.current);
          setSyncStatus('syncing');
          syncTimerRef.current = window.setTimeout(async () => {
            try {
              const res = await fetch('/api/sync', {
                method: 'PUT',
                headers: getAuthHeaders(),
                credentials: 'include',
                body: JSON.stringify({ data: withAchievements }),
              });
              setSyncStatus(res.ok ? 'synced' : 'error');
            } catch {
              setSyncStatus('error');
            }
          }, 700);
        }
        return withAchievements;
      });
    },
    []
  );

  // Restore session on mount
  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const res = await fetch('/api/auth/me', {
          headers: getAuthHeaders(),
          credentials: 'include',
        });
        if (!res.ok) return;
        const json = await res.json();
        if (!active) return;
        if (json.authenticated && json.user) {
          setAuthUser(json.user);
          if (json.data) {
            const merged: AppDataState = {
              ...createDefaultState(),
              ...json.data,
              profile: {
                ...createDefaultState().profile,
                ...(json.data.profile || {}),
                id: json.user.id,
                name: json.data.profile?.name || json.user.name,
                email: json.user.email,
              },
            };
            saveLocalState(merged);
            setState(merged);
          }
          setSyncStatus('synced');
        }
      } catch {
        // Offline / local mode still works seamlessly
      } finally {
        if (active) setAuthChecked(true);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const todayKey = getTodayKey();
  const todayLog: DailyLog = state.dailyLogs[todayKey] || getEmptyDailyLog(todayKey);

  // Auth actions
  const register = useCallback(
    async (name: string, email: string, password: string) => {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          name,
          email,
          password,
          initialData: {
            ...state,
            profile: { ...state.profile, name, email },
          },
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'تعذر إنشاء الحساب.');
      if (json.token) localStorage.setItem(TOKEN_KEY, json.token);
      setAuthUser(json.user);
      commitState(
        (prev) => ({
          ...prev,
          profile: {
            ...prev.profile,
            id: json.user.id,
            name: json.user.name,
            email: json.user.email,
            createdAt: json.user.createdAt,
          },
        }),
        false
      );
      setSyncStatus('synced');
      showToast('تم إنشاء حسابك ومزامنة بياناتك بنجاح');
    },
    [commitState, showToast, state]
  );

  const login = useCallback(
    async (email: string, password: string) => {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ email, password }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'فشل تسجيل الدخول.');
      if (json.token) localStorage.setItem(TOKEN_KEY, json.token);
      setAuthUser(json.user);
      if (json.data) {
        const next: AppDataState = {
          ...createDefaultState(),
          ...json.data,
          profile: {
            ...createDefaultState().profile,
            ...(json.data.profile || {}),
            id: json.user.id,
            email: json.user.email,
            name: json.data.profile?.name || json.user.name,
          },
        };
        saveLocalState(next);
        setState(next);
      }
      setSyncStatus('synced');
      showToast(`مرحباً بعودتك، ${json.user.name}`);
    },
    [showToast]
  );

  const logout = useCallback(async () => {
    try {
      await fetch('/api/auth/logout', { method: 'POST', credentials: 'include' });
    } catch {
      // ignore
    }
    localStorage.removeItem(TOKEN_KEY);
    setAuthUser(null);
    setSyncStatus('idle');
    showToast('تم تسجيل الخروج مع حفظ نسختك المحلية');
  }, [showToast]);

  const deleteAccountPermanently = useCallback(async () => {
    if (authUser) {
      const res = await fetch('/api/auth/account', {
        method: 'DELETE',
        headers: getAuthHeaders(),
        credentials: 'include',
      });
      if (!res.ok) {
        const json = await res.json().catch(() => ({}));
        throw new Error(json.error || 'تعذر حذف الحساب من الخادم.');
      }
    }
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(LOCAL_STORAGE_KEY);
    setAuthUser(null);
    setSyncStatus('idle');
    const fresh = createDefaultState();
    setState(fresh);
    saveLocalState(fresh);
    showToast('تم حذف حسابك وجميع صورك وبياناتك نهائياً');
  }, [authUser, showToast]);

  const clearLocalPhotosOnly = useCallback(() => {
    commitState((prev) => ({
      ...prev,
      progressPhotos: [],
      faceScans: prev.faceScans.map((s) => ({ ...s, imageDataUrl: undefined, savePhoto: false })),
    }));
    showToast('تم حذف جميع الصور المحفوظة مع إبقاء النتائج والإحصائيات');
  }, [commitState, showToast]);

  const updateProfile = useCallback(
    (patch: Partial<UserProfile>) => {
      commitState((prev) => ({
        ...prev,
        profile: { ...prev.profile, ...patch },
      }));
      showToast('تم تحديث ملفك الشخصي');
    },
    [commitState, showToast]
  );

  const addFaceScan = useCallback(
    (scan: FaceScanRecord) => {
      commitState((prev) => {
        const next = updateStreak(prev);
        return {
          ...next,
          xp: next.xp + 50,
          faceScans: [scan, ...next.faceScans],
        };
      });
      showToast('تم حفظ نتيجة مسح الوجه (+50 XP)');
    },
    [commitState, showToast]
  );

  const deleteFaceScan = useCallback(
    (scanId: string) => {
      commitState((prev) => ({
        ...prev,
        faceScans: prev.faceScans.filter((s) => s.id !== scanId),
      }));
      showToast('تم حذف سجل المسح');
    },
    [commitState, showToast]
  );

  const logWorkout = useCallback(
    (log: WorkoutLog) => {
      commitState((prev) => {
        const next = updateStreak(prev);
        const day = next.dailyLogs[todayKey] || getEmptyDailyLog(todayKey);
        const missions = day.completedMissions.includes('mission-workout')
          ? day.completedMissions
          : [...day.completedMissions, 'mission-workout'];
        return {
          ...next,
          xp: next.xp + log.xpEarned,
          workoutLogs: [log, ...next.workoutLogs],
          dailyLogs: {
            ...next.dailyLogs,
            [todayKey]: { ...day, completedMissions: missions },
          },
        };
      });
      showToast(`تم تسجيل التمرين (+${log.xpEarned} XP)`);
    },
    [commitState, showToast, todayKey]
  );

  const toggleMission = useCallback(
    (missionId: string, xpReward: number) => {
      commitState((prev) => {
        const next = updateStreak(prev);
        const day = next.dailyLogs[todayKey] || getEmptyDailyLog(todayKey);
        const done = day.completedMissions.includes(missionId);
        const updatedMissions = done
          ? day.completedMissions.filter((id) => id !== missionId)
          : [...day.completedMissions, missionId];
        return {
          ...next,
          xp: Math.max(0, next.xp + (done ? -xpReward : xpReward)),
          dailyLogs: {
            ...next.dailyLogs,
            [todayKey]: { ...day, completedMissions: updatedMissions },
          },
        };
      });
    },
    [commitState, todayKey]
  );

  const toggleGroomingStep = useCallback(
    (stepId: string, xpReward: number) => {
      commitState((prev) => {
        const next = updateStreak(prev);
        const day = next.dailyLogs[todayKey] || getEmptyDailyLog(todayKey);
        const done = day.groomingDone.includes(stepId);
        const updated = done
          ? day.groomingDone.filter((id) => id !== stepId)
          : [...day.groomingDone, stepId];
        return {
          ...next,
          xp: Math.max(0, next.xp + (done ? -xpReward : xpReward)),
          dailyLogs: {
            ...next.dailyLogs,
            [todayKey]: { ...day, groomingDone: updated },
          },
        };
      });
    },
    [commitState, todayKey]
  );

  const updateDailyMetrics = useCallback(
    (patch: Partial<DailyLog>) => {
      commitState((prev) => {
        const next = updateStreak(prev);
        const day = next.dailyLogs[todayKey] || getEmptyDailyLog(todayKey);
        const nextProfileWeight = patch.weightKg ?? next.profile.weightKg;
        return {
          ...next,
          profile: { ...next.profile, weightKg: nextProfileWeight },
          dailyLogs: {
            ...next.dailyLogs,
            [todayKey]: { ...day, ...patch },
          },
        };
      });
    },
    [commitState, todayKey]
  );

  const setMealPlan = useCallback(
    (plan: MealPlan) => {
      commitState((prev) => ({
        ...prev,
        mealPlan: plan,
        xp: prev.xp + 25,
      }));
      showToast('تم حفظ خطة وجباتك المخصصة (+25 XP)');
    },
    [commitState, showToast]
  );

  const addProgressPhoto = useCallback(
    (photo: ProgressPhoto) => {
      commitState((prev) => ({
        ...prev,
        progressPhotos: [photo, ...prev.progressPhotos],
        xp: prev.xp + 20,
      }));
      showToast('تم حفظ صورة التطور في ألبومك المحمي (+20 XP)');
    },
    [commitState, showToast]
  );

  const deleteProgressPhoto = useCallback(
    (id: string) => {
      commitState((prev) => ({
        ...prev,
        progressPhotos: prev.progressPhotos.filter((p) => p.id !== id),
      }));
      showToast('تم حذف الصورة نهائياً');
    },
    [commitState, showToast]
  );

  const appendCoachMessages = useCallback(
    (msgs: CoachMessage[]) => {
      commitState((prev) => ({
        ...prev,
        coachMessages: [...prev.coachMessages, ...msgs].slice(-40),
      }));
    },
    [commitState]
  );

  const clearCoachMessages = useCallback(() => {
    commitState((prev) => ({ ...prev, coachMessages: [] }));
    showToast('تم مسح سجل المحادثة');
  }, [commitState, showToast]);

  const forceSyncNow = useCallback(async () => {
    if (!authUser) return;
    setSyncStatus('syncing');
    try {
      const res = await fetch('/api/sync', {
        method: 'PUT',
        headers: getAuthHeaders(),
        credentials: 'include',
        body: JSON.stringify({ data: state }),
      });
      setSyncStatus(res.ok ? 'synced' : 'error');
      if (res.ok) showToast('تمت مزامنة بياناتك بنجاح');
    } catch {
      setSyncStatus('error');
    }
  }, [authUser, showToast, state]);

  return {
    state,
    todayKey,
    todayLog,
    authUser,
    authChecked,
    syncStatus,
    toast,
    showToast,
    register,
    login,
    logout,
    deleteAccountPermanently,
    clearLocalPhotosOnly,
    updateProfile,
    addFaceScan,
    deleteFaceScan,
    logWorkout,
    toggleMission,
    toggleGroomingStep,
    updateDailyMetrics,
    setMealPlan,
    addProgressPhoto,
    deleteProgressPhoto,
    appendCoachMessages,
    clearCoachMessages,
    forceSyncNow,
  };
}
