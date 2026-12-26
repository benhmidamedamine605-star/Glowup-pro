import React, { useEffect, useRef, useState } from 'react';
import { Send, Trash2, Bot, AlertCircle, RefreshCw } from 'lucide-react';
import { AppDataState, CoachMessage, DailyLog } from '../types/app';
import { getLevelInfo, GOAL_LABELS, SKIN_TYPE_LABELS } from '../utils/calculations';

interface CoachViewProps {
  state: AppDataState;
  todayLog: DailyLog;
  onAppendMessages: (msgs: CoachMessage[]) => void;
  onClearMessages: () => void;
}

const STARTER_PROMPTS = [
  'صمّم لي خطة Glow Up شاملة لمدة 30 يوماً حسب بياناتي',
  'كيف أُحسّن صفاء بشرتي وأقلّل هالات العين في أسبوعين؟',
  'ما أفضل خطوات طبيعية لإبراز خط الفك وتصحيح القوام؟',
  'أعطني جدول تمارين منزلية أسبوعي بدون معدات لحرق الدهون',
  'كيف أرتّب نومي وأزيد انضباطي اليومي وثقتي بنفسي؟',
];

function renderFormattedText(text: string) {
  return text.split('\n').map((line, i) => {
    const trimmed = line.trim();
    if (!trimmed) return <div key={i} className="h-2" />;
    const parts = line.split(/(\*\*[^*]+\*\*)/g);
    return (
      <p key={i} className="text-sm leading-relaxed text-[#E2E8F0]">
        {parts.map((part, idx) =>
          part.startsWith('**') && part.endsWith('**') ? (
            <strong key={idx} className="font-semibold text-[#F8FAFC]">
              {part.slice(2, -2)}
            </strong>
          ) : (
            <React.Fragment key={idx}>{part}</React.Fragment>
          )
        )}
      </p>
    );
  });
}

export const CoachView: React.FC<CoachViewProps> = ({
  state,
  todayLog,
  onAppendMessages,
  onClearMessages,
}) => {
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const endRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [state.coachMessages.length, loading]);

  const sendMessage = async (text: string) => {
    const clean = text.trim();
    if (!clean || loading) return;
    setError(null);
    setInput('');

    const userMsg: CoachMessage = {
      id: `msg_u_${Date.now()}`,
      role: 'user',
      content: clean,
      createdAt: new Date().toISOString(),
    };
    onAppendMessages([userMsg]);
    setLoading(true);

    try {
      const level = getLevelInfo(state.xp);
      const latestScan = state.faceScans[0];
      const historyPayload = [...state.coachMessages.slice(-8), userMsg].map((m) => ({
        role: m.role,
        content: m.content,
      }));

      const res = await fetch('/api/ai-coach', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: historyPayload,
          context: {
            name: state.profile.name,
            age: state.profile.age,
            weightKg: state.profile.weightKg,
            heightCm: state.profile.heightCm,
            goal: GOAL_LABELS[state.profile.goal],
            skinType: SKIN_TYPE_LABELS[state.profile.skinType],
            level: level.level,
            xp: state.xp,
            streakDays: state.streakDays,
            lastScanScore: latestScan?.overallScore || null,
            lastScanSummary: latestScan
              ? `بشرة ${latestScan.features.skin.score}, فك ${latestScan.features.jawline.score}, عينين ${latestScan.features.eyes.score}, تناسق ${latestScan.features.symmetry.score}`
              : '',
            todaySummary: `ماء ${todayLog.waterLiters}L، نوم ${todayLog.sleepHours}h، مهام مكتملة ${todayLog.completedMissions.length}`,
          },
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'تعذّر الحصول على رد المساعد.');

      const botMsg: CoachMessage = {
        id: `msg_a_${Date.now()}`,
        role: 'assistant',
        content: json.reply,
        createdAt: new Date().toISOString(),
      };
      onAppendMessages([botMsg]);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'حدث خطأ أثناء الاتصال بالمساعد.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6 flex flex-col min-h-[calc(100vh-190px)]">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#F8FAFC]">مساعد GLOWUP الشخصي</h1>
          <p className="text-sm text-[#94A3B8] mt-1">
            يبني خططاً مخصصة بناءً على وزنك وهدفك ونوع بشرتك وآخر نتيجة مسح وجه لك
          </p>
        </div>
        {state.coachMessages.length > 0 && (
          <button
            onClick={onClearMessages}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-white/10 hover:bg-white/5 text-xs text-[#94A3B8] hover:text-[#F1F5F9] cursor-pointer self-start sm:self-auto"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>محادثة جديدة</span>
          </button>
        )}
      </div>

      {/* Chat Container */}
      <div className="flex-1 rounded-2xl border border-white/[0.08] bg-[#11161D] flex flex-col overflow-hidden">
        <div className="flex-1 p-5 sm:p-6 space-y-5 overflow-y-auto max-h-[540px]">
          {state.coachMessages.length === 0 ? (
            <div className="py-8 space-y-6">
              <div className="text-center space-y-2 max-w-md mx-auto">
                <div className="w-12 h-12 rounded-2xl bg-[#D4A853]/15 text-[#D4A853] flex items-center justify-center mx-auto">
                  <Bot className="w-6 h-6" />
                </div>
                <h2 className="text-lg font-semibold text-[#F8FAFC]">كيف أساعدك اليوم؟</h2>
                <p className="text-xs text-[#94A3B8] leading-relaxed">
                  اختر أحد الاقتراحات التالية أو اكتب سؤالك حول التمارين المنزلية، التغذية، العناية، الأناقة، أو الانضباط.
                </p>
              </div>
              <div className="grid sm:grid-cols-2 gap-2.5 max-w-2xl mx-auto">
                {STARTER_PROMPTS.map((prompt, i) => (
                  <button
                    key={i}
                    onClick={() => sendMessage(prompt)}
                    className="p-3.5 rounded-xl border border-white/[0.08] bg-[#090C10] hover:border-[#D4A853]/50 text-right text-xs text-[#CBD5E1] hover:text-[#F8FAFC] transition-colors cursor-pointer leading-relaxed"
                  >
                    {prompt}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            state.coachMessages.map((msg) => (
              <div
                key={msg.id}
                className={`flex ${msg.role === 'user' ? 'justify-start' : 'justify-end'}`}
              >
                <div
                  className={`max-w-[88%] sm:max-w-[78%] rounded-2xl px-4 py-3.5 space-y-1.5 ${
                    msg.role === 'user'
                      ? 'bg-[#D4A853] text-[#090C10]'
                      : 'bg-[#090C10] border border-white/[0.08] text-[#F1F5F9]'
                  }`}
                >
                  {msg.role === 'user' ? (
                    <p className="text-sm font-medium leading-relaxed">{msg.content}</p>
                  ) : (
                    <div className="space-y-1">{renderFormattedText(msg.content)}</div>
                  )}
                </div>
              </div>
            ))
          )}

          {loading && (
            <div className="flex justify-end">
              <div className="rounded-2xl bg-[#090C10] border border-white/[0.08] px-4 py-3 text-xs text-[#94A3B8] inline-flex items-center gap-2">
                <RefreshCw className="w-3.5 h-3.5 animate-spin text-[#D4A853]" />
                <span>جارٍ تجهيز خطتك المخصصة...</span>
              </div>
            </div>
          )}
          <div ref={endRef} />
        </div>

        {error && (
          <div className="mx-5 mb-3 rounded-xl border border-red-500/30 bg-red-500/10 p-3 flex items-start gap-2.5 text-xs text-red-200">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-red-400" />
            <span>{error}</span>
          </div>
        )}

        <form
          onSubmit={(e) => {
            e.preventDefault();
            sendMessage(input);
          }}
          className="p-4 border-t border-white/[0.08] bg-[#0D1117] flex items-center gap-2.5"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="اسأل مساعدك الشخصي عن خطتك..."
            className="flex-1 h-12 rounded-xl bg-[#090C10] border border-white/10 px-4 text-sm text-[#F8FAFC] placeholder:text-[#64748B] focus:border-[#D4A853] outline-none"
          />
          <button
            type="submit"
            disabled={loading || !input.trim()}
            aria-label="إرسال الرسالة"
            className="h-12 px-5 rounded-xl bg-[#D4A853] hover:bg-[#E0BA6B] disabled:opacity-50 text-[#090C10] font-semibold text-sm inline-flex items-center gap-2 cursor-pointer shrink-0"
          >
            <Send className="w-4 h-4 -scale-x-100" />
            <span className="hidden sm:inline">إرسال</span>
          </button>
        </form>
      </div>
    </div>
  );
};
