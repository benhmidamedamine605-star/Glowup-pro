import React, { useEffect, useState } from 'react';
import { Play, Pause, RotateCcw, CheckCircle2, Clock, Flame, X, ChevronLeft } from 'lucide-react';
import { WORKOUT_PROGRAMS, WEEKLY_SCHEDULE, WorkoutProgram } from '../data/programs';
import { WorkoutLog } from '../types/app';
import { ExerciseDiagram } from './ExerciseDiagram';
import { formatArabicDate } from '../utils/calculations';

interface WorkoutsViewProps {
  workoutLogs: WorkoutLog[];
  onLogWorkout: (log: WorkoutLog) => void;
}

const CATEGORIES: Array<{ id: string; label: string }> = [
  { id: 'all', label: 'الكل' },
  { id: 'chest_arms', label: 'صدر وذراعين' },
  { id: 'core', label: 'بطن وجذع' },
  { id: 'legs', label: 'ساقين' },
  { id: 'back', label: 'ظهر وقوام' },
  { id: 'fat_burn', label: 'حرق دهون' },
];

export const WorkoutsView: React.FC<WorkoutsViewProps> = ({ workoutLogs, onLogWorkout }) => {
  const [filter, setFilter] = useState('all');
  const [activeProgram, setActiveProgram] = useState<WorkoutProgram | null>(null);
  const [exerciseIdx, setExerciseIdx] = useState(0);
  const [currentSet, setCurrentSet] = useState(1);
  const [phase, setPhase] = useState<'work' | 'rest'>('work');
  const [secondsLeft, setSecondsLeft] = useState(45);
  const [running, setRunning] = useState(false);

  const visiblePrograms =
    filter === 'all' ? WORKOUT_PROGRAMS : WORKOUT_PROGRAMS.filter((p) => p.category === filter);

  const startProgram = (program: WorkoutProgram) => {
    setActiveProgram(program);
    setExerciseIdx(0);
    setCurrentSet(1);
    setPhase('work');
    setSecondsLeft(program.exercises[0].durationSeconds);
    setRunning(false);
  };

  const currentExercise = activeProgram ? activeProgram.exercises[exerciseIdx] : null;

  useEffect(() => {
    if (!running || !activeProgram || !currentExercise) return;
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev > 1) return prev - 1;
        // Phase transition
        if (phase === 'work') {
          if (currentSet < currentExercise.sets) {
            setPhase('rest');
            return currentExercise.restSeconds;
          }
          // Move to next exercise
          if (exerciseIdx + 1 < activeProgram.exercises.length) {
            const nextEx = activeProgram.exercises[exerciseIdx + 1];
            setExerciseIdx(exerciseIdx + 1);
            setCurrentSet(1);
            setPhase('work');
            return nextEx.durationSeconds;
          }
          // Finished entire workout
          setRunning(false);
          return 0;
        } else {
          setCurrentSet((s) => s + 1);
          setPhase('work');
          return currentExercise.durationSeconds;
        }
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [running, activeProgram, currentExercise, phase, currentSet, exerciseIdx]);

  const handleCompleteSet = () => {
    if (!activeProgram || !currentExercise) return;
    if (currentSet < currentExercise.sets) {
      setPhase('rest');
      setSecondsLeft(currentExercise.restSeconds);
      setRunning(true);
    } else if (exerciseIdx + 1 < activeProgram.exercises.length) {
      const nextIdx = exerciseIdx + 1;
      setExerciseIdx(nextIdx);
      setCurrentSet(1);
      setPhase('work');
      setSecondsLeft(activeProgram.exercises[nextIdx].durationSeconds);
      setRunning(false);
    } else {
      handleFinishWorkout();
    }
  };

  const handleFinishWorkout = () => {
    if (!activeProgram) return;
    onLogWorkout({
      id: `wo_${Date.now()}`,
      programId: activeProgram.id,
      programTitle: activeProgram.title,
      durationMinutes: activeProgram.durationMinutes,
      caloriesBurned: activeProgram.caloriesBurned,
      xpEarned: activeProgram.xpReward,
      completedAt: new Date().toISOString(),
    });
    setActiveProgram(null);
    setRunning(false);
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#F8FAFC]">تمارين منزلية دون معدات</h1>
          <p className="text-sm text-[#94A3B8] mt-1">
            برامج يومية وأسبوعية بوزن الجسم فقط · شرح الوضعية · التكرارات · مؤقت العمل والراحة
          </p>
        </div>
        <div className="text-xs text-[#94A3B8] tabular-nums">
          إجمالي الجلسات المكتملة: <span className="text-[#D4A853] font-semibold">{workoutLogs.length}</span>
        </div>
      </div>

      {/* Category Filters */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
        {CATEGORIES.map((cat) => (
          <button
            key={cat.id}
            onClick={() => setFilter(cat.id)}
            className={`px-4 py-2 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              filter === cat.id
                ? 'bg-[#D4A853] text-[#090C10]'
                : 'bg-[#11161D] border border-white/[0.08] text-[#CBD5E1] hover:bg-white/[0.06]'
            }`}
          >
            {cat.label}
          </button>
        ))}
      </div>

      {/* Active Guided Player */}
      {activeProgram && currentExercise && (
        <section className="rounded-2xl border border-[#D4A853]/40 bg-[#11161D] p-6 space-y-6">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-xs text-[#D4A853] font-medium">
                {activeProgram.title} · التمرين {exerciseIdx + 1} من {activeProgram.exercises.length}
              </p>
              <h2 className="text-xl font-bold text-[#F8FAFC] mt-1">{currentExercise.name}</h2>
              <p className="text-xs text-[#94A3B8] mt-1">{currentExercise.muscles}</p>
            </div>
            <button
              onClick={() => {
                setRunning(false);
                setActiveProgram(null);
              }}
              aria-label="إغلاق التمرين"
              className="w-9 h-9 rounded-lg border border-white/10 hover:bg-white/5 flex items-center justify-center text-[#94A3B8] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="grid md:grid-cols-12 gap-6 items-center">
            <div className="md:col-span-6 space-y-3">
              <ExerciseDiagram type={currentExercise.diagramType} />
              <p className="text-sm text-[#CBD5E1] leading-relaxed">{currentExercise.formGuide}</p>
              <div className="flex flex-wrap items-center gap-3 text-xs text-[#94A3B8] tabular-nums">
                <span>المجموعة {currentSet} من {currentExercise.sets}</span>
                <span aria-hidden="true">·</span>
                <span>التكرارات: {currentExercise.reps}</span>
                <span aria-hidden="true">·</span>
                <span>الراحة: {currentExercise.restSeconds} ثانية</span>
              </div>
            </div>

            <div className="md:col-span-6 flex flex-col items-center justify-center gap-4 rounded-xl bg-[#090C10] border border-white/[0.08] p-6">
              <span
                className={`text-xs font-medium ${
                  phase === 'rest' ? 'text-[#38BDF8]' : 'text-[#D4A853]'
                }`}
              >
                {phase === 'rest' ? 'فترة راحة — تنفس بعمق' : 'وقت الأداء — تحكم بالحركة'}
              </span>
              <span className="font-mono text-5xl font-bold text-[#F8FAFC] tabular-nums" dir="ltr">
                00:{String(secondsLeft).padStart(2, '0')}
              </span>
              <div className="flex items-center gap-2.5">
                <button
                  onClick={() => setRunning((r) => !r)}
                  className="min-h-[44px] px-5 rounded-xl bg-[#D4A853] hover:bg-[#E0BA6B] text-[#090C10] text-sm font-semibold inline-flex items-center gap-2 cursor-pointer"
                >
                  {running ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                  <span>{running ? 'إيقاف مؤقت' : 'تشغيل المؤقت'}</span>
                </button>
                <button
                  onClick={() => {
                    setRunning(false);
                    setSecondsLeft(
                      phase === 'work' ? currentExercise.durationSeconds : currentExercise.restSeconds
                    );
                  }}
                  aria-label="إعادة ضبط المؤقت"
                  className="min-h-[44px] min-w-[44px] rounded-xl border border-white/15 hover:bg-white/5 flex items-center justify-center text-[#F1F5F9] cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4" />
                </button>
              </div>
              <div className="flex flex-wrap items-center justify-center gap-2 pt-2">
                <button
                  onClick={handleCompleteSet}
                  className="px-4 py-2 rounded-lg border border-white/15 hover:bg-white/5 text-xs text-[#F1F5F9] cursor-pointer"
                >
                  إنهاء المجموعة والانتقال
                </button>
                <button
                  onClick={handleFinishWorkout}
                  className="px-4 py-2 rounded-lg bg-[#22C55E]/15 hover:bg-[#22C55E]/25 text-xs text-[#22C55E] font-medium inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>إتمام التمرين (+{activeProgram.xpReward} XP)</span>
                </button>
              </div>
            </div>
          </div>

          <div className="pt-3 border-t border-white/[0.06] grid sm:grid-cols-2 lg:grid-cols-3 gap-2">
            {activeProgram.exercises.map((ex, i) => (
              <button
                key={ex.id}
                onClick={() => {
                  setExerciseIdx(i);
                  setCurrentSet(1);
                  setPhase('work');
                  setSecondsLeft(ex.durationSeconds);
                  setRunning(false);
                }}
                className={`p-3 rounded-xl text-right border transition-colors cursor-pointer ${
                  i === exerciseIdx
                    ? 'border-[#D4A853]/60 bg-[#D4A853]/10 text-[#F8FAFC]'
                    : 'border-white/[0.06] bg-white/[0.02] text-[#94A3B8] hover:text-[#F1F5F9]'
                }`}
              >
                <p className="text-xs font-medium truncate">
                  {i + 1}. {ex.name}
                </p>
                <p className="text-[11px] text-[#64748B] mt-0.5 tabular-nums">
                  {ex.sets} × {ex.reps}
                </p>
              </button>
            ))}
          </div>
        </section>
      )}

      {/* Program Cards Grid */}
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
        {visiblePrograms.map((program) => (
          <article
            key={program.id}
            className="rounded-2xl border border-white/[0.08] bg-[#11161D] overflow-hidden flex flex-col justify-between"
          >
            <div>
              {program.image ? (
                <div className="aspect-[16/10] w-full overflow-hidden relative bg-[#090C10]">
                  <img
                    src={program.image}
                    alt={program.title}
                    referrerPolicy="no-referrer"
                    className={`w-full h-full object-cover ${
                      program.id === 'legs-power-home' ? 'scale-105' : ''
                    }`}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#11161D] via-transparent to-transparent" />
                </div>
              ) : (
                <div className="p-4 bg-[#0D1117] border-b border-white/[0.06]">
                  <ExerciseDiagram type={program.exercises[0].diagramType} />
                </div>
              )}

              <div className="p-5 space-y-3">
                <div className="flex items-center gap-2 text-xs text-[#94A3B8] tabular-nums">
                  <span className="text-[#D4A853]">{program.categoryLabel}</span>
                  <span aria-hidden="true">·</span>
                  <span>{program.level}</span>
                  <span aria-hidden="true">·</span>
                  <span>{program.weeklyDay}</span>
                </div>
                <h3 className="text-base font-semibold text-[#F8FAFC]">{program.title}</h3>
                <p className="text-xs text-[#94A3B8] leading-relaxed">{program.subtitle}</p>
                <div className="flex items-center gap-4 text-xs text-[#CBD5E1] tabular-nums pt-1">
                  <span className="inline-flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5 text-[#94A3B8]" />
                    {program.durationMinutes} دقيقة
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Flame className="w-3.5 h-3.5 text-[#D4A853]" />
                    ~{program.caloriesBurned} سعرة
                  </span>
                  <span>{program.exercises.length} تمارين</span>
                </div>
              </div>
            </div>

            <div className="px-5 pb-5">
              <button
                onClick={() => startProgram(program)}
                className="w-full min-h-[44px] rounded-xl bg-[#D4A853] hover:bg-[#E0BA6B] text-[#090C10] text-sm font-semibold flex items-center justify-center gap-2 cursor-pointer transition-colors"
              >
                <Play className="w-4 h-4" />
                <span>بدء الجلسة (+{program.xpReward} XP)</span>
              </button>
            </div>
          </article>
        ))}
      </div>

      {/* Weekly Schedule */}
      <section className="rounded-2xl border border-white/[0.08] bg-[#11161D] p-6 space-y-4">
        <h2 className="text-lg font-semibold text-[#F8FAFC]">الجدول الأسبوعي المقترح</h2>
        <div className="divide-y divide-white/[0.06]">
          {WEEKLY_SCHEDULE.map((slot) => {
            const linked = slot.programId
              ? WORKOUT_PROGRAMS.find((p) => p.id === slot.programId)
              : null;
            return (
              <div key={slot.day} className="py-3 flex items-center justify-between gap-4">
                <div className="flex items-center gap-4 min-w-0">
                  <span className="text-sm font-semibold text-[#D4A853] w-16 shrink-0">{slot.day}</span>
                  <span className="text-sm text-[#CBD5E1] truncate">{slot.focus}</span>
                </div>
                {linked ? (
                  <button
                    onClick={() => startProgram(linked)}
                    className="inline-flex items-center gap-1 text-xs text-[#F1F5F9] hover:text-[#D4A853] cursor-pointer whitespace-nowrap shrink-0"
                  >
                    <span>ابدأ</span>
                    <ChevronLeft className="w-3.5 h-3.5" />
                  </button>
                ) : (
                  <span className="text-xs text-[#64748B] whitespace-nowrap shrink-0">استشفاء</span>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Recent Workout Logs */}
      {workoutLogs.length > 0 && (
        <section className="rounded-2xl border border-white/[0.08] bg-[#11161D] p-6 space-y-4">
          <h2 className="text-lg font-semibold text-[#F8FAFC]">آخر الجلسات المكتملة</h2>
          <div className="divide-y divide-white/[0.06]">
            {workoutLogs.slice(0, 6).map((log) => (
              <div key={log.id} className="py-3 flex items-center justify-between gap-4">
                <div>
                  <p className="text-sm font-medium text-[#F1F5F9]">{log.programTitle}</p>
                  <p className="text-xs text-[#94A3B8] tabular-nums">
                    {formatArabicDate(log.completedAt)} · {log.durationMinutes} دقيقة · {log.caloriesBurned} سعرة
                  </p>
                </div>
                <span className="font-mono text-xs text-[#22C55E] tabular-nums">+{log.xpEarned} XP</span>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
};
