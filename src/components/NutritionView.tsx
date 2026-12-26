import React, { useState } from 'react';
import { RefreshCw, Plus, AlertCircle, Utensils } from 'lucide-react';
import {
  ActivityLevel,
  DailyLog,
  FitnessGoal,
  MealPlan,
  UserProfile,
} from '../types/app';
import { ASSETS } from '../data/programs';
import {
  ACTIVITY_LABELS,
  calculateNutritionTargets,
  formatArabicDate,
  GOAL_LABELS,
} from '../utils/calculations';

interface NutritionViewProps {
  profile: UserProfile;
  todayLog: DailyLog;
  mealPlan: MealPlan | null;
  onUpdateProfile: (patch: Partial<UserProfile>) => void;
  onUpdateDaily: (patch: Partial<DailyLog>) => void;
  onSaveMealPlan: (plan: MealPlan) => void;
}

export const NutritionView: React.FC<NutritionViewProps> = ({
  profile,
  todayLog,
  mealPlan,
  onUpdateProfile,
  onUpdateDaily,
  onSaveMealPlan,
}) => {
  const [dietaryNote, setDietaryNote] = useState('');
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const targets = calculateNutritionTargets(profile);
  const calPercent = Math.min(100, Math.round((todayLog.caloriesLogged / targets.targetCalories) * 100));
  const proPercent = Math.min(100, Math.round((todayLog.proteinLogged / targets.proteinGrams) * 100));

  const generateMealPlan = async () => {
    setGenerating(true);
    setError(null);
    try {
      const res = await fetch('/api/nutrition/plan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          targetCalories: targets.targetCalories,
          targetProtein: targets.proteinGrams,
          goal: profile.goal,
          dietaryNote,
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'تعذّر توليد خطة الوجبات.');
      onSaveMealPlan(json);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'حدث خطأ أثناء إنشاء خطة الوجبات.');
    } finally {
      setGenerating(false);
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold text-[#F8FAFC]">نظام التغذية وحساب السعرات</h1>
        <p className="text-sm text-[#94A3B8] mt-1">
          احسب احتياجك اليومي من السعرات والبروتين بدقة، وولّد خطة وجبات منزلية مخصصة لهدفك
        </p>
      </div>

      {/* Editorial Nutrition Banner + Macro Targets */}
      <div className="grid lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-5 rounded-2xl border border-white/[0.08] bg-[#11161D] overflow-hidden relative min-h-[260px]">
          <img
            src={ASSETS.nutrition}
            alt="وجبة صحية عالية البروتين من الدجاج والأفوكادو والبيض والأرز"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#090C10] via-[#090C10]/35 to-transparent p-6 flex flex-col justify-end">
            <span className="text-xs text-[#D4A853] font-medium">الأهداف اليومية المحسوبة</span>
            <p className="font-mono text-4xl font-bold text-[#F8FAFC] tabular-nums mt-1">
              {targets.targetCalories} <span className="text-sm font-sans font-normal text-[#CBD5E1]">سعرة حرارية</span>
            </p>
            <p className="text-xs text-[#CBD5E1] mt-1 tabular-nums">
              الحرق الأساسي BMR: {targets.bmr} · الإجمالي TDEE: {targets.tdee}
            </p>
          </div>
        </div>

        <div className="lg:col-span-7 rounded-2xl border border-white/[0.08] bg-[#11161D] p-6 space-y-5">
          <h2 className="text-lg font-semibold text-[#F8FAFC]">تعديل بيانات الجسم والهدف</h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
            <label className="space-y-1.5 text-xs text-[#94A3B8]">
              <span>الوزن (كجم)</span>
              <input
                type="number"
                min={40}
                max={200}
                value={profile.weightKg}
                onChange={(e) => onUpdateProfile({ weightKg: Number(e.target.value) || 75 })}
                className="w-full h-11 rounded-xl bg-[#090C10] border border-white/10 px-3 text-sm text-[#F8FAFC] font-mono tabular-nums focus:border-[#D4A853] outline-none"
              />
            </label>
            <label className="space-y-1.5 text-xs text-[#94A3B8]">
              <span>الطول (سم)</span>
              <input
                type="number"
                min={140}
                max={220}
                value={profile.heightCm}
                onChange={(e) => onUpdateProfile({ heightCm: Number(e.target.value) || 178 })}
                className="w-full h-11 rounded-xl bg-[#090C10] border border-white/10 px-3 text-sm text-[#F8FAFC] font-mono tabular-nums focus:border-[#D4A853] outline-none"
              />
            </label>
            <label className="space-y-1.5 text-xs text-[#94A3B8]">
              <span>العمر</span>
              <input
                type="number"
                min={15}
                max={80}
                value={profile.age}
                onChange={(e) => onUpdateProfile({ age: Number(e.target.value) || 24 })}
                className="w-full h-11 rounded-xl bg-[#090C10] border border-white/10 px-3 text-sm text-[#F8FAFC] font-mono tabular-nums focus:border-[#D4A853] outline-none"
              />
            </label>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <label className="space-y-1.5 text-xs text-[#94A3B8]">
              <span>الهدف</span>
              <select
                value={profile.goal}
                onChange={(e) => onUpdateProfile({ goal: e.target.value as FitnessGoal })}
                className="w-full h-11 rounded-xl bg-[#090C10] border border-white/10 px-3 text-sm text-[#F8FAFC] focus:border-[#D4A853] outline-none cursor-pointer"
              >
                {Object.entries(GOAL_LABELS).map(([k, label]) => (
                  <option key={k} value={k}>
                    {label}
                  </option>
                ))}
              </select>
            </label>
            <label className="space-y-1.5 text-xs text-[#94A3B8]">
              <span>مستوى النشاط</span>
              <select
                value={profile.activityLevel}
                onChange={(e) => onUpdateProfile({ activityLevel: e.target.value as ActivityLevel })}
                className="w-full h-11 rounded-xl bg-[#090C10] border border-white/10 px-3 text-sm text-[#F8FAFC] focus:border-[#D4A853] outline-none cursor-pointer"
              >
                {Object.entries(ACTIVITY_LABELS).map(([k, label]) => (
                  <option key={k} value={k}>
                    {label}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <div className="grid grid-cols-3 gap-3 pt-2 border-t border-white/[0.06] tabular-nums">
            <div>
              <p className="text-xs text-[#94A3B8]">البروتين</p>
              <p className="font-mono text-xl font-bold text-[#22C55E] mt-0.5">{targets.proteinGrams}g</p>
            </div>
            <div>
              <p className="text-xs text-[#94A3B8]">الكربوهيدرات</p>
              <p className="font-mono text-xl font-bold text-[#F8FAFC] mt-0.5">{targets.carbGrams}g</p>
            </div>
            <div>
              <p className="text-xs text-[#94A3B8]">الدهون الصحية</p>
              <p className="font-mono text-xl font-bold text-[#D4A853] mt-0.5">{targets.fatGrams}g</p>
            </div>
          </div>
        </div>
      </div>

      {/* Daily Log Tracker */}
      <section className="rounded-2xl border border-white/[0.08] bg-[#11161D] p-6 grid md:grid-cols-2 gap-6">
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-sm font-semibold text-[#F8FAFC]">السعرات المسجلة اليوم</span>
            <span className="font-mono text-sm tabular-nums text-[#D4A853]">
              {todayLog.caloriesLogged} / {targets.targetCalories}
            </span>
          </div>
          <div className="h-2 w-full rounded-full bg-white/[0.08] overflow-hidden">
            <div
              className="h-full bg-[#D4A853] rounded-full transition-transform duration-300 origin-right"
              style={{ transform: `scaleX(${calPercent / 100})` }}
            />
          </div>
          <div className="flex flex-wrap gap-2">
            {[250, 500].map((v) => (
              <button
                key={v}
                onClick={() => onUpdateDaily({ caloriesLogged: todayLog.caloriesLogged + v })}
                className="px-3 py-1.5 rounded-lg border border-white/10 hover:bg-white/5 text-xs text-[#F1F5F9] inline-flex items-center gap-1 cursor-pointer tabular-nums"
              >
                <Plus className="w-3 h-3 text-[#D4A853]" />
                {v} سعرة
              </button>
            ))}
            <button
              onClick={() => onUpdateDaily({ caloriesLogged: 0 })}
              className="px-3 py-1.5 rounded-lg text-xs text-[#94A3B8] hover:text-[#F1F5F9] cursor-pointer"
            >
              تصفير
            </button>
          </div>
        </div>

        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-sm font-semibold text-[#F8FAFC]">البروتين المسجل اليوم</span>
            <span className="font-mono text-sm tabular-nums text-[#22C55E]">
              {todayLog.proteinLogged}g / {targets.proteinGrams}g
            </span>
          </div>
          <div className="h-2 w-full rounded-full bg-white/[0.08] overflow-hidden">
            <div
              className="h-full bg-[#22C55E] rounded-full transition-transform duration-300 origin-right"
              style={{ transform: `scaleX(${proPercent / 100})` }}
            />
          </div>
          <div className="flex flex-wrap gap-2">
            {[20, 35].map((v) => (
              <button
                key={v}
                onClick={() => onUpdateDaily({ proteinLogged: todayLog.proteinLogged + v })}
                className="px-3 py-1.5 rounded-lg border border-white/10 hover:bg-white/5 text-xs text-[#F1F5F9] inline-flex items-center gap-1 cursor-pointer tabular-nums"
              >
                <Plus className="w-3 h-3 text-[#22C55E]" />
                {v} جم بروتين
              </button>
            ))}
            <button
              onClick={() => onUpdateDaily({ proteinLogged: 0 })}
              className="px-3 py-1.5 rounded-lg text-xs text-[#94A3B8] hover:text-[#F1F5F9] cursor-pointer"
            >
              تصفير
            </button>
          </div>
        </div>
      </section>

      {/* AI Meal Plan Generator */}
      <section className="rounded-2xl border border-white/[0.08] bg-[#11161D] p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <h2 className="text-lg font-semibold text-[#F8FAFC]">خطة وجبات يومية ذكية</h2>
            <p className="text-xs text-[#94A3B8] mt-1">
              يُعدّها الذكاء الاصطناعي حسب سعراتك وهدفك ومكوناتك المفضلة
            </p>
          </div>
          {mealPlan && (
            <span className="text-xs text-[#94A3B8]">
              آخر تحديث: {formatArabicDate(mealPlan.generatedAt)}
            </span>
          )}
        </div>

        <div className="flex flex-col sm:flex-row gap-3">
          <input
            type="text"
            value={dietaryNote}
            onChange={(e) => setDietaryNote(e.target.value)}
            placeholder="تفضيلاتك (مثال: وجبات اقتصادية، دجاج وبيض، بدون سمك)..."
            className="flex-1 h-12 rounded-xl bg-[#090C10] border border-white/10 px-4 text-sm text-[#F8FAFC] placeholder:text-[#64748B] focus:border-[#D4A853] outline-none"
          />
          <button
            disabled={generating}
            onClick={generateMealPlan}
            className="min-h-[48px] px-6 rounded-xl bg-[#D4A853] hover:bg-[#E0BA6B] disabled:opacity-60 text-[#090C10] text-sm font-semibold inline-flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap shrink-0"
          >
            {generating ? (
              <>
                <RefreshCw className="w-4 h-4 animate-spin" />
                <span>جارٍ إعداد الخطة</span>
              </>
            ) : (
              <>
                <Utensils className="w-4 h-4" />
                <span>{mealPlan ? 'توليد خطة جديدة' : 'إنشاء خطة الوجبات'}</span>
              </>
            )}
          </button>
        </div>

        {error && (
          <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-3 flex items-start gap-2.5 text-xs text-red-200">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-red-400" />
            <span>{error}</span>
          </div>
        )}

        {mealPlan && mealPlan.meals.length > 0 && (
          <div className="space-y-4 pt-2">
            <div className="grid md:grid-cols-2 gap-4">
              {mealPlan.meals.map((meal, idx) => (
                <div
                  key={idx}
                  className="rounded-xl border border-white/[0.08] bg-[#090C10] p-5 space-y-3"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-xs text-[#D4A853]">{meal.timing}</p>
                      <h3 className="text-base font-semibold text-[#F8FAFC] mt-0.5">{meal.name}</h3>
                    </div>
                    <span className="font-mono text-sm font-bold text-[#F8FAFC] tabular-nums whitespace-nowrap shrink-0">
                      {meal.calories} kcal
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center gap-3 text-xs text-[#94A3B8] tabular-nums">
                    <span className="text-[#22C55E]">بروتين {meal.protein}g</span>
                    <span aria-hidden="true">·</span>
                    <span>كارب {meal.carbs}g</span>
                    <span aria-hidden="true">·</span>
                    <span>دهون {meal.fats}g</span>
                  </div>
                  <ul className="space-y-1 text-xs text-[#CBD5E1] pt-1 border-t border-white/[0.06]">
                    {meal.ingredients.map((ing, i) => (
                      <li key={i}>• {ing}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
            <p className="text-xs text-[#38BDF8] leading-relaxed">{mealPlan.hydrationTip}</p>
          </div>
        )}
      </section>
    </div>
  );
};
