import React, { useRef, useState } from 'react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  BarChart,
  Bar,
} from 'recharts';
import { Trophy, Upload, Trash2, CheckCircle2, Lock } from 'lucide-react';
import { AppDataState, ProgressPhoto } from '../types/app';
import { ACHIEVEMENTS } from '../data/programs';
import { formatArabicDate, getLevelInfo } from '../utils/calculations';

interface ProgressViewProps {
  state: AppDataState;
  onAddPhoto: (photo: ProgressPhoto) => void;
  onDeletePhoto: (id: string) => void;
}

export const ProgressView: React.FC<ProgressViewProps> = ({
  state,
  onAddPhoto,
  onDeletePhoto,
}) => {
  const fileRef = useRef<HTMLInputElement | null>(null);
  const [label, setLabel] = useState('متابعة أسبوعية');
  const [note, setNote] = useState('');
  const level = getLevelInfo(state.xp);

  const scanHistory = [...state.faceScans]
    .reverse()
    .map((s) => ({
      date: formatArabicDate(s.createdAt),
      المعدل: s.overallScore,
      البشرة: s.features.skin.score,
      الفك: s.features.jawline.score,
      العينين: s.features.eyes.score,
      التناسق: s.features.symmetry.score,
    }));

  // Group recent workouts by date
  const workoutByDayMap: Record<string, number> = {};
  for (const w of state.workoutLogs) {
    const key = formatArabicDate(w.completedAt);
    workoutByDayMap[key] = (workoutByDayMap[key] || 0) + w.durationMinutes;
  }
  const workoutChartData = Object.entries(workoutByDayMap)
    .slice(0, 7)
    .reverse()
    .map(([date, minutes]) => ({ date, دقائق: minutes }));

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const maxDim = 800;
        const scale = Math.max(img.width, img.height) > maxDim ? maxDim / Math.max(img.width, img.height) : 1;
        canvas.width = Math.max(1, Math.round(img.width * scale));
        canvas.height = Math.max(1, Math.round(img.height * scale));
        const ctx = canvas.getContext('2d');
        if (!ctx) return;
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        onAddPhoto({
          id: `ph_${Date.now()}`,
          createdAt: new Date().toISOString(),
          label: label.trim() || 'صورة تطور',
          weightKg: state.profile.weightKg,
          note: note.trim() || undefined,
          imageDataUrl: canvas.toDataURL('image/jpeg', 0.8),
        });
        setNote('');
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold text-[#F8FAFC]">تتبع التقدم والإنجازات</h1>
        <p className="text-sm text-[#94A3B8] mt-1">
          رسوم بيانية لتطور ملامحك ونشاطك · ألبوم صور التقدم المحمي · سجل نقاط XP والإنجازات
        </p>
      </div>

      {/* Level Banner */}
      <section className="rounded-2xl border border-white/[0.08] bg-[#11161D] p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-[#D4A853]/15 text-[#D4A853] flex items-center justify-center shrink-0">
              <Trophy className="w-6 h-6" />
            </div>
            <div>
              <p className="text-xs text-[#94A3B8]">المستوى الحالي</p>
              <h2 className="text-xl font-bold text-[#F8FAFC]">
                المستوى {level.level} · {level.title}
              </h2>
            </div>
          </div>
          <div className="text-left tabular-nums">
            <p className="font-mono text-2xl font-bold text-[#D4A853]">{level.xp} XP</p>
            <p className="text-xs text-[#94A3B8]">متبقٍ {level.xpRemaining} نقطة للمستوى التالي</p>
          </div>
        </div>
        <div className="h-2 w-full rounded-full bg-white/[0.08] overflow-hidden">
          <div
            className="h-full bg-[#D4A853] rounded-full transition-transform duration-500 origin-right"
            style={{ transform: `scaleX(${level.progressPercent / 100})` }}
          />
        </div>
      </section>

      {/* Charts Grid */}
      <div className="grid lg:grid-cols-2 gap-6">
        <section className="rounded-2xl border border-white/[0.08] bg-[#11161D] p-6 space-y-4">
          <h2 className="text-base font-semibold text-[#F8FAFC]">تطور تقييم الوجه والملامح</h2>
          {scanHistory.length >= 2 ? (
            <div className="h-[240px] w-full" dir="ltr">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={scanHistory} margin={{ top: 8, right: 12, left: -16, bottom: 0 }}>
                  <CartesianGrid stroke="rgba(255,255,255,0.06)" strokeDasharray="3 3" />
                  <XAxis dataKey="date" tick={{ fill: '#94A3B8', fontSize: 11 }} />
                  <YAxis domain={[0, 100]} tick={{ fill: '#94A3B8', fontSize: 11 }} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#171D26',
                      border: '1px solid rgba(255,255,255,0.12)',
                      borderRadius: '10px',
                      fontSize: '12px',
                      color: '#F1F5F9',
                    }}
                  />
                  <Line type="monotone" dataKey="المعدل" stroke="#D4A853" strokeWidth={2.5} dot={{ r: 3 }} />
                  <Line type="monotone" dataKey="البشرة" stroke="#22C55E" strokeWidth={1.8} dot={false} />
                  <Line type="monotone" dataKey="الفك" stroke="#38BDF8" strokeWidth={1.8} dot={false} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="h-[220px] flex items-center justify-center border border-dashed border-white/10 rounded-xl p-6 text-center text-sm text-[#94A3B8]">
              يظهر الرسم البياني بعد إجراء مسحين على الأقل (بفارق 24 ساعة) للمقارنة الدقيقة.
            </div>
          )}
        </section>

        <section className="rounded-2xl border border-white/[0.08] bg-[#11161D] p-6 space-y-4">
          <h2 className="text-base font-semibold text-[#F8FAFC]">دقائق التمارين المنزلية</h2>
          {workoutChartData.length >= 1 ? (
            <div className="h-[240px] w-full" dir="ltr">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={workoutChartData} margin={{ top: 8, right: 12, left: -16, bottom: 0 }}>
                  <CartesianGrid stroke="rgba(255,255,255,0.06)" strokeDasharray="3 3" />
                  <XAxis dataKey="date" tick={{ fill: '#94A3B8', fontSize: 11 }} />
                  <YAxis tick={{ fill: '#94A3B8', fontSize: 11 }} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#171D26',
                      border: '1px solid rgba(255,255,255,0.12)',
                      borderRadius: '10px',
                      fontSize: '12px',
                      color: '#F1F5F9',
                    }}
                  />
                  <Bar dataKey="دقائق" fill="#D4A853" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="h-[220px] flex items-center justify-center border border-dashed border-white/10 rounded-xl p-6 text-center text-sm text-[#94A3B8]">
              أتمّ أول جلسة تمرين منزلي لبدء تسجيل نشاطك الأسبوعي هنا.
            </div>
          )}
        </section>
      </div>

      {/* Achievements */}
      <section className="rounded-2xl border border-white/[0.08] bg-[#11161D] p-6 space-y-5">
        <div className="flex items-center justify-between gap-4">
          <h2 className="text-lg font-semibold text-[#F8FAFC]">الإنجازات</h2>
          <span className="font-mono text-xs text-[#D4A853] tabular-nums">
            {state.unlockedAchievements.length} / {ACHIEVEMENTS.length} مكتمل
          </span>
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
          {ACHIEVEMENTS.map((ach) => {
            const unlocked = state.unlockedAchievements.includes(ach.id);
            return (
              <div
                key={ach.id}
                className={`rounded-xl border p-4 space-y-2 ${
                  unlocked
                    ? 'border-[#D4A853]/40 bg-[#D4A853]/[0.06]'
                    : 'border-white/[0.07] bg-[#090C10]/60 opacity-75'
                }`}
              >
                <div className="flex items-center justify-between">
                  {unlocked ? (
                    <CheckCircle2 className="w-4 h-4 text-[#22C55E]" />
                  ) : (
                    <Lock className="w-4 h-4 text-[#64748B]" />
                  )}
                  <span className="font-mono text-[11px] text-[#D4A853] tabular-nums">
                    +{ach.xpBonus} XP
                  </span>
                </div>
                <h3 className="text-sm font-semibold text-[#F8FAFC]">{ach.title}</h3>
                <p className="text-xs text-[#94A3B8] leading-relaxed">{ach.description}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Protected Progress Photos */}
      <section className="rounded-2xl border border-white/[0.08] bg-[#11161D] p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <h2 className="text-lg font-semibold text-[#F8FAFC]">ألبوم صور التطور المحمي</h2>
            <p className="text-xs text-[#94A3B8] mt-1">
              صور خاصة بك فقط لمتابعة تغير الجسم والوجه عبر الأسابيع، مع إمكانية حذفها نهائياً في أي وقت
            </p>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-3">
          <input
            type="text"
            value={label}
            onChange={(e) => setLabel(e.target.value)}
            placeholder="عنوان الصورة (مثال: الأسبوع الرابع)"
            className="sm:w-52 h-11 rounded-xl bg-[#090C10] border border-white/10 px-3 text-sm text-[#F8FAFC] outline-none focus:border-[#D4A853]"
          />
          <input
            type="text"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="ملاحظة اختيارية عن وزنك أو روتينك..."
            className="flex-1 h-11 rounded-xl bg-[#090C10] border border-white/10 px-3 text-sm text-[#F8FAFC] outline-none focus:border-[#D4A853]"
          />
          <button
            onClick={() => fileRef.current?.click()}
            className="min-h-[44px] px-5 rounded-xl bg-[#D4A853] hover:bg-[#E0BA6B] text-[#090C10] text-sm font-semibold inline-flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap shrink-0"
          >
            <Upload className="w-4 h-4" />
            <span>إضافة صورة</span>
          </button>
          <input
            ref={fileRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={handlePhotoUpload}
            className="hidden"
          />
        </div>

        {state.progressPhotos.length > 0 ? (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {state.progressPhotos.map((photo) => (
              <div
                key={photo.id}
                className="rounded-xl overflow-hidden border border-white/[0.08] bg-[#090C10] flex flex-col"
              >
                <div className="aspect-[3/4] overflow-hidden relative">
                  <img
                    src={photo.imageDataUrl}
                    alt={photo.label}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="p-3 space-y-1 flex-1 flex flex-col justify-between">
                  <div>
                    <p className="text-xs font-semibold text-[#F8FAFC] truncate">{photo.label}</p>
                    <p className="text-[11px] text-[#94A3B8] tabular-nums">
                      {formatArabicDate(photo.createdAt)}
                      {photo.weightKg ? ` · ${photo.weightKg} كجم` : ''}
                    </p>
                    {photo.note && <p className="text-[11px] text-[#CBD5E1] mt-1">{photo.note}</p>}
                  </div>
                  <button
                    onClick={() => onDeletePhoto(photo.id)}
                    className="mt-2 w-full py-1.5 rounded-lg text-[11px] text-red-300 border border-red-500/20 hover:bg-red-500/10 inline-flex items-center justify-center gap-1 cursor-pointer"
                  >
                    <Trash2 className="w-3 h-3" />
                    <span>حذف نهائي</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="py-8 text-center border border-dashed border-white/10 rounded-xl text-xs text-[#94A3B8]">
            لا توجد صور تقدم محفوظة بعد. أضف صورة البداية لمتابعة التغيّر الحقيقي.
          </div>
        )}
      </section>
    </div>
  );
};
