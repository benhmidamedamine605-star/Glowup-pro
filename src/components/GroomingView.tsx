import React, { useState } from 'react';
import { Check } from 'lucide-react';
import { ASSETS, GROOMING_ROUTINES, GroomingStep } from '../data/programs';
import { DailyLog, SkinType } from '../types/app';
import { SKIN_TYPE_LABELS } from '../utils/calculations';

interface GroomingViewProps {
  skinType: SkinType;
  todayLog: DailyLog;
  onToggleStep: (id: string, xp: number) => void;
}

const GROOMING_TABS: Array<{ id: string; label: string }> = [
  { id: 'all', label: 'الكل' },
  { id: 'skincare', label: 'البشرة' },
  { id: 'hair', label: 'الشعر' },
  { id: 'beard', label: 'اللحية' },
  { id: 'teeth', label: 'الأسنان' },
  { id: 'style', label: 'الأناقة' },
  { id: 'sleep', label: 'النوم' },
  { id: 'mindset', label: 'الثقة والانضباط' },
];

const SKIN_TIPS: Record<SkinType, string> = {
  oily: 'بشرتك دهنية: اختر غسولاً يحتوي على حمض الساليسيليك أو رغوة لطيفة، ومرطباً خفيفاً غير دهني (Gel / Oil-free).',
  dry: 'بشرتك جافة: تجنب الغسول القاسي والماء الساخن، وركز على مرطب غني بالسيراميد والهيالورونيك صباحاً ومساءً.',
  combination: 'بشرتك مختلطة: استخدم غسولاً متوازناً وركز الترطيب الخفيف على منطقة T مع عناية إضافية حول الوجنتين.',
  normal: 'بشرتك عادية: التزم بالأساسيات الثلاثة (غسول لطيف، مرطب متوازن، واقي شمس SPF 50) للحفاظ على نضارتها.',
  sensitive: 'بشرتك حساسة: ابتعد عن العطور والكحول والمقشرات اليومية، واختر منتجات هادئة ومخصصة للبشرة الحساسة.',
};

const PERIOD_LABELS: Record<GroomingStep['period'], string> = {
  morning: 'روتين الصباح',
  evening: 'روتين المساء',
  daily: 'عادات اليوم',
};

export const GroomingView: React.FC<GroomingViewProps> = ({
  skinType,
  todayLog,
  onToggleStep,
}) => {
  const [filter, setFilter] = useState('all');

  const items =
    filter === 'all' ? GROOMING_ROUTINES : GROOMING_ROUTINES.filter((g) => g.category === filter);

  const completedCount = todayLog.groomingDone.length;
  const percent = Math.round((completedCount / GROOMING_ROUTINES.length) * 100);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold text-[#F8FAFC]">
          العناية والأناقة والنوم والثقة
        </h1>
        <p className="text-sm text-[#94A3B8] mt-1">
          روتين يومي عملي للبشرة والشعر واللحية والأسنان والمظهر الشخصي والانضباط النفسي
        </p>
      </div>

      {/* Editorial Grooming Hero */}
      <section className="rounded-2xl border border-white/[0.08] bg-[#11161D] overflow-hidden grid md:grid-cols-12 items-stretch">
        <div className="md:col-span-5 min-h-[200px] overflow-hidden relative">
          <img
            src={ASSETS.grooming}
            alt="مستلزمات العناية الرجالية بالبشرة واللحية"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t md:bg-gradient-to-l from-[#11161D] via-[#11161D]/30 to-transparent" />
        </div>
        <div className="md:col-span-7 p-6 sm:p-8 flex flex-col justify-center gap-4">
          <div className="flex items-center justify-between gap-4">
            <span className="text-xs text-[#D4A853] font-medium">
              نوع بشرتك: {SKIN_TYPE_LABELS[skinType]}
            </span>
            <span className="font-mono text-sm font-bold text-[#F8FAFC] tabular-nums">
              {completedCount}/{GROOMING_ROUTINES.length} · {percent}%
            </span>
          </div>
          <div className="h-2 w-full rounded-full bg-white/[0.08] overflow-hidden">
            <div
              className="h-full bg-[#D4A853] rounded-full transition-transform duration-300 origin-right"
              style={{ transform: `scaleX(${percent / 100})` }}
            />
          </div>
          <p className="text-sm text-[#CBD5E1] leading-relaxed">{SKIN_TIPS[skinType]}</p>
        </div>
      </section>

      {/* Interactive Filter Tabs */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
        {GROOMING_TABS.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setFilter(tab.id)}
            className={`px-4 py-2 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              filter === tab.id
                ? 'bg-[#D4A853] text-[#090C10]'
                : 'bg-[#11161D] border border-white/[0.08] text-[#CBD5E1] hover:bg-white/[0.06]'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Checklist grouped cleanly */}
      <div className="rounded-2xl border border-white/[0.08] bg-[#11161D] p-6 divide-y divide-white/[0.06]">
        {items.map((step) => {
          const done = todayLog.groomingDone.includes(step.id);
          return (
            <button
              key={step.id}
              onClick={() => onToggleStep(step.id, step.xp)}
              className="w-full py-4 flex items-start justify-between gap-4 text-right hover:bg-white/[0.02] px-2 -mx-2 rounded-xl transition-colors cursor-pointer"
            >
              <div className="flex items-start gap-3.5 min-w-0">
                <span
                  className={`mt-0.5 w-6 h-6 rounded-lg flex items-center justify-center shrink-0 border transition-colors ${
                    done
                      ? 'bg-[#22C55E] border-[#22C55E] text-[#090C10]'
                      : 'border-white/20 text-transparent'
                  }`}
                >
                  <Check className="w-3.5 h-3.5 stroke-[3]" />
                </span>
                <div className="min-w-0 space-y-1">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-[#94A3B8]">
                    <span className="text-[#D4A853]">{step.categoryLabel}</span>
                    <span aria-hidden="true">·</span>
                    <span>{PERIOD_LABELS[step.period]}</span>
                  </div>
                  <p
                    className={`text-sm font-semibold ${
                      done ? 'text-[#94A3B8] line-through' : 'text-[#F8FAFC]'
                    }`}
                  >
                    {step.title}
                  </p>
                  <p className="text-xs text-[#94A3B8] leading-relaxed">{step.detail}</p>
                </div>
              </div>
              <span
                className={`font-mono text-xs tabular-nums whitespace-nowrap shrink-0 mt-1 ${
                  done ? 'text-[#22C55E]' : 'text-[#D4A853]'
                }`}
              >
                +{step.xp} XP
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
};
