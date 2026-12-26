import React from 'react';
import {
  Camera,
  Dumbbell,
  Utensils,
  Droplets,
  Moon,
  Check,
  ArrowLeft,
  Bot,
  Sparkles,
  Plus,
  Minus,
} from 'lucide-react';
import { ResponsiveContainer, AreaChart, Area, Tooltip } from 'recharts';
import { AppDataState, AppTab, DailyLog } from '../types/app';
import { ASSETS, DAILY_MISSIONS, GROOMING_ROUTINES, WORKOUT_PROGRAMS } from '../data/programs';
import { calculateNutritionTargets, formatArabicDate, getLevelInfo, getScanCooldown } from '../utils/calculations';

interface OverviewViewProps {
  state: AppDataState;
  todayLog: DailyLog;
  onNavigate: (tab: AppTab) => void;
  onToggleMission: (id: string, xp: number) => void;
  onUpdateDaily: (patch: Partial<DailyLog>) => void;
}

export const OverviewView: React.FC<OverviewViewProps> = ({
  state,
  todayLog,
  onNavigate,
  onToggleMission,
  onUpdateDaily,
}) => {
  const level = getLevelInfo(state.xp);
  const targets = calculateNutritionTargets(state.profile);
  const latestScan = state.faceScans[0] || null;
  const cooldown = getScanCooldown(latestScan?.createdAt);
  const completedCount = todayLog.completedMissions.length;
  const groomingCount = todayLog.groomingDone.length;

  const scanChartData = [...state.faceScans]
    .slice(0, 7)
    .reverse()
    .map((s) => ({
      date: formatArabicDate(s.createdAt),
      score: s.overallScore,
    }));

  const featuredWorkout = WORKOUT_PROGRAMS[0];

  return (
    <div className="space-y-8">
      {/* Editorial Hero Split */}
      <section className="relative overflow-hidden rounded-2xl border border-white/[0.08] bg-[#11161D]">
        <div className="grid lg:grid-cols-12 items-stretch min-h-[300px]">
          <div className="relative z-10 lg:col-span-7 p-6 sm:p-10 flex flex-col justify-between gap-6">
            <div className="space-y-4">
              <div className="flex flex-wrap items-center gap-2 text-xs text-[#94A3B8]">
                <span className="text-[#D4A853] font-medium">مجاني بالكامل دون اشتراكات أو إعلانات</span>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">المستوى {level.level}</span>
                <span aria-hidden="true">·</span>
                <span>{level.title}</span>
              </div>
              <h1
                className="text-3xl sm:text-4xl font-bold leading-tight text-[#F8FAFC] max-w-xl"
                style={{ textWrap: 'balance' }}
              >
                ارتقِ بمظهرك ولياقتك بخطة يومية هادئة ومقاسة
              </h1>
              <p className="text-sm sm:text-base text-[#94A3B8] leading-relaxed max-w-xl">
                مرحباً {state.profile.name}. حلّل ملامح وجهك بالكاميرا، التزم بتمارين المنزل دون معدات، وتابع تقدم بشرتك وتغذيتك ونومك في مكان واحد.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button
                onClick={() => onNavigate('scanner')}
                className="inline-flex items-center gap-2.5 min-h-[46px] px-6 py-2.5 rounded-xl bg-[#D4A853] hover:bg-[#E0BA6B] text-[#090C10] text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <Camera className="w-4 h-4" />
                <span>{cooldown.canScan ? 'ابدأ مسح الوجه اليوم' : 'عرض آخر نتيجة مسح'}</span>
              </button>
              <button
                onClick={() => onNavigate('workouts')}
                className="inline-flex items-center gap-2 min-h-[46px] px-5 py-2.5 rounded-xl border border-white/15 bg-white/[0.03] hover:bg-white/[0.07] text-[#F1F5F9] text-sm font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <Dumbbell className="w-4 h-4 text-[#D4A853]" />
                <span>تمارين اليوم المنزلية</span>
              </button>
            </div>
          </div>

          <div className="relative lg:col-span-5 min-h-[220px] lg:min-h-full overflow-hidden">
            <img
              src={ASSETS.hero}
              alt="بورتريه تحريري لرجل مهتم بمظهره وعنايته الشخصية"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover object-top"
            />
            <div className="absolute inset-0 bg-gradient-to-t lg:bg-gradient-to-l from-[#11161D] via-[#11161D]/45 to-transparent" />
          </div>
        </div>
      </section>

      {/* Full-Width 4-Column Metric Strip */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-2xl border border-white/[0.08] bg-[#11161D] p-5 flex flex-col justify-between gap-2">
          <span className="text-xs text-[#94A3B8]">آخر تقييم للوجه</span>
          <div className="flex items-baseline gap-1.5 tabular-nums">
            <span className="font-mono text-3xl font-bold text-[#F8FAFC]">
              {latestScan ? latestScan.overallScore : '--'}
            </span>
            <span className="text-xs text-[#64748B]">/ 100</span>
          </div>
          <span className="text-xs text-[#94A3B8] truncate">
            {latestScan ? formatArabicDate(latestScan.createdAt) : 'لم يُجرَ مسح بعد'}
          </span>
        </div>

        <div className="rounded-2xl border border-white/[0.08] bg-[#11161D] p-5 flex flex-col justify-between gap-2">
          <span className="text-xs text-[#94A3B8]">نقاط الخبرة والمستوى</span>
          <div className="flex items-baseline gap-2 tabular-nums">
            <span className="font-mono text-3xl font-bold text-[#D4A853]">{level.xp}</span>
            <span className="text-xs text-[#94A3B8]">XP · م{level.level}</span>
          </div>
          <div className="w-full h-1.5 rounded-full bg-white/[0.08] overflow-hidden">
            <div
              className="h-full bg-[#D4A853] transition-transform duration-300 origin-right"
              style={{ transform: `scaleX(${level.progressPercent / 100})` }}
            />
          </div>
        </div>

        <div className="rounded-2xl border border-white/[0.08] bg-[#11161D] p-5 flex flex-col justify-between gap-2">
          <span className="text-xs text-[#94A3B8]">سلسلة الانضباط</span>
          <div className="flex items-baseline gap-1.5 tabular-nums">
            <span className="font-mono text-3xl font-bold text-[#F8FAFC]">{state.streakDays}</span>
            <span className="text-xs text-[#94A3B8]">يوم</span>
          </div>
          <span className="text-xs text-[#94A3B8]">
            {state.workoutLogs.length} جلسة تمرين مسجلة
          </span>
        </div>

        <div className="rounded-2xl border border-white/[0.08] bg-[#11161D] p-5 flex flex-col justify-between gap-2">
          <span className="text-xs text-[#94A3B8]">إنجاز اليوم</span>
          <div className="flex items-baseline gap-1.5 tabular-nums">
            <span className="font-mono text-3xl font-bold text-[#22C55E]">
              {completedCount}/{DAILY_MISSIONS.length}
            </span>
            <span className="text-xs text-[#94A3B8]">مهام</span>
          </div>
          <span className="text-xs text-[#94A3B8]">
            العناية: {groomingCount}/{GROOMING_ROUTINES.length} خطوة
          </span>
        </div>
      </section>

      {/* Main Split Workspace */}
      <div className="grid lg:grid-cols-12 gap-6 items-start">
        {/* Primary Column (7 cols): Daily Missions + Quick Modules */}
        <div className="lg:col-span-7 space-y-6">
          <section className="rounded-2xl border border-white/[0.08] bg-[#11161D] p-6">
            <div className="flex items-center justify-between gap-4 mb-5">
              <div>
                <h2 className="text-lg font-semibold text-[#F8FAFC]">المهام اليومية</h2>
                <p className="text-xs text-[#94A3B8] mt-1">
                  اضغط لإكمال كل مهمة وكسب نقاط XP فورية
                </p>
              </div>
              <span className="font-mono text-xs text-[#D4A853] tabular-nums whitespace-nowrap shrink-0">
                {completedCount} من {DAILY_MISSIONS.length}
              </span>
            </div>

            <div className="divide-y divide-white/[0.06]">
              {DAILY_MISSIONS.map((mission) => {
                const done = todayLog.completedMissions.includes(mission.id);
                return (
                  <button
                    key={mission.id}
                    onClick={() => onToggleMission(mission.id, mission.xp)}
                    className="w-full py-3.5 flex items-center justify-between gap-4 text-right hover:bg-white/[0.02] transition-colors rounded-lg px-2 -mx-2 cursor-pointer"
                  >
                    <div className="flex items-center gap-3.5 min-w-0">
                      <span
                        className={`w-6 h-6 rounded-lg flex items-center justify-center shrink-0 transition-colors border ${
                          done
                            ? 'bg-[#22C55E] border-[#22C55E] text-[#090C10]'
                            : 'border-white/20 bg-transparent text-transparent'
                        }`}
                      >
                        <Check className="w-3.5 h-3.5 stroke-[3]" />
                      </span>
                      <div className="min-w-0">
                        <p
                          className={`text-sm font-medium truncate ${
                            done ? 'text-[#94A3B8] line-through' : 'text-[#F1F5F9]'
                          }`}
                        >
                          {mission.title}
                        </p>
                        <p className="text-xs text-[#64748B] mt-0.5 truncate">
                          {mission.category} · {mission.detail}
                        </p>
                      </div>
                    </div>
                    <span
                      className={`font-mono text-xs tabular-nums whitespace-nowrap shrink-0 ${
                        done ? 'text-[#22C55E]' : 'text-[#D4A853]'
                      }`}
                    >
                      +{mission.xp} XP
                    </span>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Featured Home Modules */}
          <div className="grid sm:grid-cols-2 gap-4">
            <button
              onClick={() => onNavigate('workouts')}
              className="group relative overflow-hidden rounded-2xl border border-white/[0.08] bg-[#11161D] text-right cursor-pointer flex flex-col"
            >
              <div className="aspect-[16/10] w-full overflow-hidden relative">
                <img
                  src={ASSETS.chest}
                  alt={featuredWorkout.title}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#11161D] via-[#11161D]/20 to-transparent" />
              </div>
              <div className="p-4 flex items-center justify-between gap-3">
                <div>
                  <h3 className="text-sm font-semibold text-[#F8FAFC]">تمارين منزلية دون معدات</h3>
                  <p className="text-xs text-[#94A3B8] mt-0.5 tabular-nums">
                    5 برامج · 16–25 دقيقة
                  </p>
                </div>
                <ArrowLeft className="w-4 h-4 text-[#D4A853] shrink-0" />
              </div>
            </button>

            <button
              onClick={() => onNavigate('nutrition')}
              className="group relative overflow-hidden rounded-2xl border border-white/[0.08] bg-[#11161D] text-right cursor-pointer flex flex-col"
            >
              <div className="aspect-[16/10] w-full overflow-hidden relative">
                <img
                  src={ASSETS.nutrition}
                  alt="وجبة صحية عالية البروتين"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#11161D] via-[#11161D]/20 to-transparent" />
              </div>
              <div className="p-4 flex items-center justify-between gap-3">
                <div>
                  <h3 className="text-sm font-semibold text-[#F8FAFC]">التغذية وحساب السعرات</h3>
                  <p className="text-xs text-[#94A3B8] mt-0.5 tabular-nums">
                    {targets.targetCalories} سعرة · {targets.proteinGrams} جم بروتين
                  </p>
                </div>
                <ArrowLeft className="w-4 h-4 text-[#D4A853] shrink-0" />
              </div>
            </button>
          </div>
        </div>

        {/* Secondary Column (5 cols): Hydration/Sleep + Evolution Chart + Grooming & Coach */}
        <div className="lg:col-span-5 space-y-6">
          {/* Quick Daily Trackers */}
          <section className="rounded-2xl border border-white/[0.08] bg-[#11161D] p-6 space-y-5">
            <h2 className="text-lg font-semibold text-[#F8FAFC]">متابعة الترطيب والنوم</h2>

            <div className="flex items-center justify-between gap-4 pb-4 border-b border-white/[0.06]">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#38BDF8]/10 text-[#38BDF8] flex items-center justify-center shrink-0">
                  <Droplets className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-sm font-medium text-[#F1F5F9]">شرب الماء</p>
                  <p className="text-xs text-[#94A3B8] tabular-nums">
                    الهدف: {targets.waterLiters} لتر يومياً
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button
                  aria-label="إنقاص الماء"
                  onClick={() =>
                    onUpdateDaily({ waterLiters: Math.max(0, Number((todayLog.waterLiters - 0.25).toFixed(2))) })
                  }
                  className="w-9 h-9 rounded-lg border border-white/10 hover:bg-white/5 flex items-center justify-center text-[#F1F5F9] cursor-pointer"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="font-mono text-sm font-semibold tabular-nums min-w-[54px] text-center">
                  {todayLog.waterLiters.toFixed(2)}L
                </span>
                <button
                  aria-label="إضافة كوب ماء"
                  onClick={() =>
                    onUpdateDaily({ waterLiters: Math.min(7, Number((todayLog.waterLiters + 0.25).toFixed(2))) })
                  }
                  className="w-9 h-9 rounded-lg bg-[#38BDF8]/15 hover:bg-[#38BDF8]/25 text-[#38BDF8] flex items-center justify-center cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#D4A853]/10 text-[#D4A853] flex items-center justify-center shrink-0">
                  <Moon className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-sm font-medium text-[#F1F5F9]">ساعات النوم</p>
                  <p className="text-xs text-[#94A3B8] tabular-nums">
                    المثالي: {state.profile.targetSleepHours} ساعات للحيوية والوجه
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button
                  aria-label="إنقاص النوم"
                  onClick={() =>
                    onUpdateDaily({ sleepHours: Math.max(3, Number((todayLog.sleepHours - 0.5).toFixed(1))) })
                  }
                  className="w-9 h-9 rounded-lg border border-white/10 hover:bg-white/5 flex items-center justify-center text-[#F1F5F9] cursor-pointer"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="font-mono text-sm font-semibold tabular-nums min-w-[54px] text-center">
                  {todayLog.sleepHours.toFixed(1)}h
                </span>
                <button
                  aria-label="زيادة النوم"
                  onClick={() =>
                    onUpdateDaily({ sleepHours: Math.min(12, Number((todayLog.sleepHours + 0.5).toFixed(1))) })
                  }
                  className="w-9 h-9 rounded-lg bg-[#D4A853]/15 hover:bg-[#D4A853]/25 text-[#D4A853] flex items-center justify-center cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
            </div>
          </section>

          {/* Face Score Evolution */}
          <section className="rounded-2xl border border-white/[0.08] bg-[#11161D] p-6 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-lg font-semibold text-[#F8FAFC]">مسار تقييم الوجه</h2>
              <button
                onClick={() => onNavigate('progress')}
                className="text-xs text-[#D4A853] hover:underline cursor-pointer whitespace-nowrap shrink-0"
              >
                عرض التفاصيل
              </button>
            </div>
            {scanChartData.length >= 2 ? (
              <div className="h-[150px] w-full" dir="ltr">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={scanChartData} margin={{ top: 6, right: 8, left: 8, bottom: 0 }}>
                    <defs>
                      <linearGradient id="goldFill" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#D4A853" stopOpacity={0.35} />
                        <stop offset="95%" stopColor="#D4A853" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#171D26',
                        border: '1px solid rgba(255,255,255,0.12)',
                        borderRadius: '10px',
                        fontSize: '12px',
                        color: '#F1F5F9',
                      }}
                    />
                    <Area
                      type="monotone"
                      dataKey="score"
                      stroke="#D4A853"
                      strokeWidth={2}
                      fillOpacity={1}
                      fill="url(#goldFill)"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <div className="py-6 text-center space-y-2 border border-dashed border-white/10 rounded-xl px-4">
                <p className="text-sm text-[#CBD5E1]">
                  {scanChartData.length === 1
                    ? 'تم حفظ أول نتيجة. أجرِ مسحاً بعد 24 ساعة لرؤية منحنى التطور.'
                    : 'أجرِ أول مسح وجه لبدء تتبع تطور ملامحك بالرسوم البيانية.'}
                </p>
                <button
                  onClick={() => onNavigate('scanner')}
                  className="text-xs font-medium text-[#D4A853] hover:underline cursor-pointer"
                >
                  افتح ماسح الوجه
                </button>
              </div>
            )}
          </section>

          {/* Grooming + Personal AI Coach Entry */}
          <div className="grid grid-cols-1 gap-3">
            <button
              onClick={() => onNavigate('grooming')}
              className="rounded-2xl border border-white/[0.08] bg-[#11161D] hover:bg-[#161C24] p-4 flex items-center justify-between gap-4 text-right transition-colors cursor-pointer"
            >
              <div className="flex items-center gap-3.5 min-w-0">
                <div className="w-10 h-10 rounded-xl bg-white/[0.05] text-[#D4A853] flex items-center justify-center shrink-0">
                  <Sparkles className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-[#F8FAFC] truncate">
                    روتين البشرة والشعر واللحية والأناقة
                  </p>
                  <p className="text-xs text-[#94A3B8] mt-0.5 tabular-nums">
                    مكتمل اليوم: {groomingCount} من {GROOMING_ROUTINES.length}
                  </p>
                </div>
              </div>
              <ArrowLeft className="w-4 h-4 text-[#94A3B8] shrink-0" />
            </button>

            <button
              onClick={() => onNavigate('coach')}
              className="rounded-2xl border border-[#D4A853]/30 bg-[#D4A853]/[0.06] hover:bg-[#D4A853]/[0.1] p-4 flex items-center justify-between gap-4 text-right transition-colors cursor-pointer"
            >
              <div className="flex items-center gap-3.5 min-w-0">
                <div className="w-10 h-10 rounded-xl bg-[#D4A853] text-[#090C10] flex items-center justify-center shrink-0">
                  <Bot className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-[#F8FAFC] truncate">
                    مساعد GLOWUP الشخصي (AI)
                  </p>
                  <p className="text-xs text-[#CBD5E1] mt-0.5 truncate">
                    اطلب خطة مخصصة للأسبوع، البشرة، أو التمارين
                  </p>
                </div>
              </div>
              <ArrowLeft className="w-4 h-4 text-[#D4A853] shrink-0" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
