import React, { useEffect, useRef, useState } from 'react';
import {
  Camera,
  Upload,
  Clock,
  ShieldCheck,
  RefreshCw,
  Trash2,
  AlertCircle,
  CheckCircle2,
  TrendingUp,
  TrendingDown,
  Minus,
} from 'lucide-react';
import { FaceScanRecord, UserProfile } from '../types/app';
import { formatArabicDateTime, getScanCooldown, SKIN_TYPE_LABELS } from '../utils/calculations';

interface FaceScannerViewProps {
  profile: UserProfile;
  faceScans: FaceScanRecord[];
  onSaveScan: (scan: FaceScanRecord) => void;
  onDeleteScan: (id: string) => void;
}

const FEATURE_META: Array<{ key: keyof FaceScanRecord['features']; label: string }> = [
  { key: 'skin', label: 'البشرة والنضارة' },
  { key: 'jawline', label: 'خط الفك والذقن' },
  { key: 'eyes', label: 'العينين والحيوية' },
  { key: 'symmetry', label: 'التناسق العام' },
  { key: 'hairBeard', label: 'الشعر واللحية' },
];

function ScoreRing({ score }: { score: number }) {
  const radius = 56;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (Math.max(0, Math.min(100, score)) / 100) * circumference;

  return (
    <div className="relative w-36 h-36 flex items-center justify-center shrink-0">
      <svg className="w-full h-full -rotate-90" viewBox="0 0 132 132">
        <circle
          cx="66"
          cy="66"
          r={radius}
          fill="none"
          stroke="rgba(255,255,255,0.08)"
          strokeWidth="10"
        />
        <circle
          cx="66"
          cy="66"
          r={radius}
          fill="none"
          stroke="#D4A853"
          strokeWidth="10"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          style={{ transition: 'stroke-dashoffset 600ms cubic-bezier(0.16, 1, 0.3, 1)' }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center tabular-nums">
        <span className="font-mono text-4xl font-bold text-[#F8FAFC] leading-none">{score}</span>
        <span className="text-[11px] text-[#94A3B8] mt-1">من 100</span>
      </div>
    </div>
  );
}

export const FaceScannerView: React.FC<FaceScannerViewProps> = ({
  profile,
  faceScans,
  onSaveScan,
  onDeleteScan,
}) => {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [cameraActive, setCameraActive] = useState(false);
  const [capturedUrl, setCapturedUrl] = useState<string | null>(null);
  const [savePhoto, setSavePhoto] = useState(true);
  const [analyzing, setAnalyzing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedScanId, setSelectedScanId] = useState<string | null>(faceScans[0]?.id || null);
  const [compareId, setCompareId] = useState<string | null>(faceScans[1]?.id || null);

  // Live ticking cooldown
  const latestScan = faceScans[0] || null;
  const [cooldown, setCooldown] = useState(() => getScanCooldown(latestScan?.createdAt));

  useEffect(() => {
    setCooldown(getScanCooldown(latestScan?.createdAt));
    const id = window.setInterval(() => {
      setCooldown(getScanCooldown(latestScan?.createdAt));
    }, 1000);
    return () => window.clearInterval(id);
  }, [latestScan?.createdAt]);

  useEffect(() => {
    if (!selectedScanId && faceScans[0]) setSelectedScanId(faceScans[0].id);
    if (selectedScanId && !faceScans.some((s) => s.id === selectedScanId)) {
      setSelectedScanId(faceScans[0]?.id || null);
    }
    if (!compareId && faceScans[1]) setCompareId(faceScans[1].id);
  }, [faceScans, selectedScanId, compareId]);

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    setCameraActive(false);
  };

  useEffect(() => {
    return () => stopCamera();
  }, []);

  const startCamera = async () => {
    setError(null);
    setCapturedUrl(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'user', width: { ideal: 720 }, height: { ideal: 960 } },
        audio: false,
      });
      streamRef.current = stream;
      setCameraActive(true);
      window.setTimeout(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.play().catch(() => {});
        }
      }, 60);
    } catch {
      setError('تعذّر الوصول إلى الكاميرا. اسمح بإذن الكاميرا أو ارفع صورة وجه واضحة من جهازك.');
    }
  };

  const captureFromCamera = () => {
    if (!videoRef.current || !canvasRef.current) return;
    const video = videoRef.current;
    const canvas = canvasRef.current;
    const maxW = 720;
    const scale = video.videoWidth > maxW ? maxW / video.videoWidth : 1;
    canvas.width = Math.max(1, Math.round(video.videoWidth * scale));
    canvas.height = Math.max(1, Math.round(video.videoHeight * scale));
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    // Mirror capture to match selfie preview
    ctx.translate(canvas.width, 0);
    ctx.scale(-1, 1);
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    const dataUrl = canvas.toDataURL('image/jpeg', 0.82);
    setCapturedUrl(dataUrl);
    stopCamera();
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError(null);
    stopCamera();

    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const maxDim = 760;
        const scale = Math.max(img.width, img.height) > maxDim ? maxDim / Math.max(img.width, img.height) : 1;
        canvas.width = Math.max(1, Math.round(img.width * scale));
        canvas.height = Math.max(1, Math.round(img.height * scale));
        const ctx = canvas.getContext('2d');
        if (!ctx) return;
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        setCapturedUrl(canvas.toDataURL('image/jpeg', 0.82));
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const runAnalysis = async () => {
    if (!capturedUrl) return;
    if (!cooldown.canScan) {
      setError(`لا يمكن إجراء مسح جديد قبل انتهاء مدة الانتظار (${cooldown.remainingFormatted}).`);
      return;
    }

    setAnalyzing(true);
    setError(null);
    try {
      const token = localStorage.getItem('glowup_pro_token_v1');
      const res = await fetch('/api/face-scan', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        credentials: 'include',
        body: JSON.stringify({
          imageBase64: capturedUrl,
          mimeType: 'image/jpeg',
          skinType: SKIN_TYPE_LABELS[profile.skinType],
          age: profile.age,
          lastScanAt: latestScan?.createdAt || null,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.error || 'تعذّر تحليل الصورة.');
      }

      const newScan: FaceScanRecord = {
        id: `scan_${Date.now()}`,
        createdAt: new Date().toISOString(),
        savePhoto,
        imageDataUrl: savePhoto ? capturedUrl : undefined,
        overallScore: json.overallScore,
        faceShape: json.faceShape,
        features: json.features,
        strengths: json.strengths || [],
        topPriorities: json.topPriorities || [],
        weeklyActionPlan: json.weeklyActionPlan || [],
        disclaimer: json.disclaimer,
      };
      onSaveScan(newScan);
      setSelectedScanId(newScan.id);
      if (faceScans[0]) setCompareId(faceScans[0].id);
      setCapturedUrl(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'حدث خطأ أثناء التحليل.');
    } finally {
      setAnalyzing(false);
    }
  };

  const activeScan = faceScans.find((s) => s.id === selectedScanId) || latestScan;
  const previousScan = faceScans.find((s) => s.id === compareId && s.id !== activeScan?.id) || null;

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#F8FAFC]">ماسح الوجه الذكي</h1>
          <p className="text-sm text-[#94A3B8] mt-1">
            تحليل متوازن للبشرة والفك والعينين والتناسق والشعر · مسح واحد فقط كل 24 ساعة لمقارنة دقيقة
          </p>
        </div>
        <div className="flex items-center gap-2 text-xs text-[#94A3B8]">
          <ShieldCheck className="w-4 h-4 text-[#22C55E] shrink-0" />
          <span>صورك محمية ويمكنك التحليل دون حفظها</span>
        </div>
      </div>

      {/* Scanner Stage */}
      <div className="grid lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-5 rounded-2xl border border-white/[0.08] bg-[#11161D] p-5 space-y-5">
          {!cooldown.canScan ? (
            <div className="rounded-xl border border-[#D4A853]/30 bg-[#D4A853]/[0.06] p-6 text-center space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-[#D4A853]/15 text-[#D4A853] flex items-center justify-center mx-auto">
                <Clock className="w-6 h-6" />
              </div>
              <h2 className="text-base font-semibold text-[#F8FAFC]">
                المسح القادم متاح بعد
              </h2>
              <p className="font-mono text-3xl font-bold text-[#D4A853] tabular-nums tracking-wider" dir="ltr">
                {cooldown.remainingFormatted}
              </p>
              <p className="text-xs text-[#94A3B8] leading-relaxed">
                يُسمح بمسح واحد فقط كل 24 ساعة لتتبع التغيّر الحقيقي في بشرتك وملامحك دون قراءة نتائج متذبذبة.
              </p>
            </div>
          ) : (
            <>
              <div className="relative aspect-[3/4] w-full rounded-xl overflow-hidden bg-[#090C10] border border-white/[0.08] flex items-center justify-center">
                {cameraActive ? (
                  <>
                    <video
                      ref={videoRef}
                      playsInline
                      muted
                      className="w-full h-full object-cover scale-x-[-1]"
                    />
                    <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                      <div className="w-[68%] h-[68%] rounded-[48%] border border-[#D4A853]/70 shadow-[0_0_0_999px_rgba(9,12,16,0.45)]" />
                    </div>
                  </>
                ) : capturedUrl ? (
                  <>
                    <img
                      src={capturedUrl}
                      alt="معاينة صورة الوجه قبل التحليل"
                      className="w-full h-full object-cover"
                    />
                    {analyzing && (
                      <div className="absolute inset-0 bg-[#090C10]/45">
                        <div className="absolute left-0 right-0 h-0.5 bg-[#D4A853] shadow-[0_0_16px_#D4A853] animate-scan-sweep" />
                        <div className="absolute inset-x-0 bottom-5 text-center">
                          <span className="inline-block px-4 py-1.5 rounded-lg bg-[#090C10]/85 text-xs text-[#F8FAFC] font-medium">
                            جارٍ تحليل الملامح والبشرة والتناسق...
                          </span>
                        </div>
                      </div>
                    )}
                  </>
                ) : (
                  <div className="p-8 text-center space-y-3">
                    <div className="w-16 h-16 rounded-2xl border border-white/10 bg-white/[0.03] flex items-center justify-center mx-auto text-[#D4A853]">
                      <Camera className="w-8 h-8" />
                    </div>
                    <p className="text-sm font-medium text-[#F1F5F9]">إرشادات صورة دقيقة</p>
                    <p className="text-xs text-[#94A3B8] leading-relaxed">
                      واجه الكاميرا مباشرة في إضاءة طبيعية أمامية، دون نظارة شمسية أو فلاتر، وأبقِ تعبير الوجه هادئاً.
                    </p>
                  </div>
                )}
                <canvas ref={canvasRef} className="hidden" />
              </div>

              <label className="flex items-center gap-3 text-xs text-[#CBD5E1] cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={savePhoto}
                  onChange={(e) => setSavePhoto(e.target.checked)}
                  className="w-4 h-4 accent-[#D4A853] rounded cursor-pointer"
                />
                <span>حفظ الصورة في ألبوم المقارنة (يمكنك إيقافه لتحليل خاص دون تخزين الصورة)</span>
              </label>

              {error && (
                <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-3 flex items-start gap-2.5 text-xs text-red-200">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-red-400" />
                  <span>{error}</span>
                </div>
              )}

              <div className="flex flex-col gap-2.5">
                {cameraActive ? (
                  <div className="grid grid-cols-2 gap-2.5">
                    <button
                      onClick={captureFromCamera}
                      className="min-h-[46px] px-4 rounded-xl bg-[#D4A853] hover:bg-[#E0BA6B] text-[#090C10] text-sm font-semibold cursor-pointer"
                    >
                      التقاط الصورة
                    </button>
                    <button
                      onClick={stopCamera}
                      className="min-h-[46px] px-4 rounded-xl border border-white/15 text-[#F1F5F9] text-sm font-medium hover:bg-white/5 cursor-pointer"
                    >
                      إلغاء
                    </button>
                  </div>
                ) : capturedUrl ? (
                  <div className="grid grid-cols-2 gap-2.5">
                    <button
                      disabled={analyzing}
                      onClick={runAnalysis}
                      className="min-h-[46px] px-4 rounded-xl bg-[#D4A853] hover:bg-[#E0BA6B] disabled:opacity-60 text-[#090C10] text-sm font-semibold flex items-center justify-center gap-2 cursor-pointer"
                    >
                      {analyzing ? (
                        <>
                          <RefreshCw className="w-4 h-4 animate-spin" />
                          <span>جارٍ التحليل</span>
                        </>
                      ) : (
                        <span>ابدأ التحليل الذكي</span>
                      )}
                    </button>
                    <button
                      disabled={analyzing}
                      onClick={() => setCapturedUrl(null)}
                      className="min-h-[46px] px-4 rounded-xl border border-white/15 text-[#F1F5F9] text-sm font-medium hover:bg-white/5 cursor-pointer"
                    >
                      إعادة الالتقاط
                    </button>
                  </div>
                ) : (
                  <div className="grid grid-cols-2 gap-2.5">
                    <button
                      onClick={startCamera}
                      className="min-h-[46px] px-4 rounded-xl bg-[#D4A853] hover:bg-[#E0BA6B] text-[#090C10] text-sm font-semibold flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <Camera className="w-4 h-4" />
                      <span>فتح الكاميرا</span>
                    </button>
                    <button
                      onClick={() => fileInputRef.current?.click()}
                      className="min-h-[46px] px-4 rounded-xl border border-white/15 hover:bg-white/5 text-[#F1F5F9] text-sm font-medium flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <Upload className="w-4 h-4" />
                      <span>رفع صورة</span>
                    </button>
                  </div>
                )}
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handleFileUpload}
                  className="hidden"
                />
              </div>
            </>
          )}
        </div>

        {/* Results & Comparison Column */}
        <div className="lg:col-span-7 space-y-6">
          {activeScan ? (
            <>
              <section className="rounded-2xl border border-white/[0.08] bg-[#11161D] p-6 space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6">
                  <div className="flex items-center gap-5">
                    <ScoreRing score={activeScan.overallScore} />
                    <div className="space-y-1.5">
                      <p className="text-xs text-[#94A3B8]">
                        {formatArabicDateTime(activeScan.createdAt)} · شكل الوجه: {activeScan.faceShape}
                      </p>
                      <h2 className="text-xl font-bold text-[#F8FAFC]">تقرير تقييم الملامح</h2>
                      {previousScan && (
                        <p className="text-xs flex items-center gap-1.5 tabular-nums">
                          {activeScan.overallScore - previousScan.overallScore > 0 ? (
                            <span className="text-[#22C55E] inline-flex items-center gap-1">
                              <TrendingUp className="w-3.5 h-3.5" />
                              +{activeScan.overallScore - previousScan.overallScore} نقطة مقارنة بالمسح السابق
                            </span>
                          ) : activeScan.overallScore - previousScan.overallScore < 0 ? (
                            <span className="text-amber-400 inline-flex items-center gap-1">
                              <TrendingDown className="w-3.5 h-3.5" />
                              {activeScan.overallScore - previousScan.overallScore} نقطة مقارنة بالمسح السابق
                            </span>
                          ) : (
                            <span className="text-[#94A3B8] inline-flex items-center gap-1">
                              <Minus className="w-3.5 h-3.5" />
                              نفس التقييم السابق
                            </span>
                          )}
                        </p>
                      )}
                    </div>
                  </div>
                  <button
                    onClick={() => onDeleteScan(activeScan.id)}
                    aria-label="حذف هذا المسح"
                    className="self-start inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs text-red-300 border border-red-500/20 hover:bg-red-500/10 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>حذف السجل</span>
                  </button>
                </div>

                {/* 5 Feature Breakdown */}
                <div className="space-y-4 pt-2 border-t border-white/[0.06]">
                  {FEATURE_META.map(({ key, label }) => {
                    const item = activeScan.features[key];
                    const prevItem = previousScan?.features[key];
                    const delta = prevItem ? item.score - prevItem.score : null;
                    return (
                      <div key={key} className="space-y-2 pb-4 border-b border-white/[0.05] last:border-b-0 last:pb-0">
                        <div className="flex items-center justify-between gap-4">
                          <span className="text-sm font-semibold text-[#F1F5F9]">{label}</span>
                          <div className="flex items-center gap-2 tabular-nums">
                            {delta !== null && delta !== 0 && (
                              <span
                                className={`font-mono text-xs ${
                                  delta > 0 ? 'text-[#22C55E]' : 'text-amber-400'
                                }`}
                              >
                                {delta > 0 ? `+${delta}` : delta}
                              </span>
                            )}
                            <span className="font-mono text-sm font-bold text-[#D4A853]">
                              {item.score}/100
                            </span>
                          </div>
                        </div>
                        <div className="h-1.5 w-full rounded-full bg-white/[0.08] overflow-hidden">
                          <div
                            className="h-full bg-[#D4A853] rounded-full transition-transform duration-500 origin-right"
                            style={{ transform: `scaleX(${item.score / 100})` }}
                          />
                        </div>
                        <p className="text-xs text-[#CBD5E1] leading-relaxed">{item.summary}</p>
                        <p className="text-xs text-[#D4A853]/90 leading-relaxed">
                          نصيحة التحسين: {item.tip}
                        </p>
                      </div>
                    );
                  })}
                </div>

                {/* Strengths & Action Plan */}
                <div className="grid sm:grid-cols-2 gap-5 pt-3 border-t border-white/[0.06]">
                  <div className="space-y-2.5">
                    <h3 className="text-sm font-semibold text-[#22C55E]">أبرز نقاط القوة</h3>
                    <ul className="space-y-2">
                      {activeScan.strengths.map((s, i) => (
                        <li key={i} className="text-xs text-[#CBD5E1] flex items-start gap-2 leading-relaxed">
                          <CheckCircle2 className="w-3.5 h-3.5 text-[#22C55E] shrink-0 mt-0.5" />
                          <span>{s}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div className="space-y-2.5">
                    <h3 className="text-sm font-semibold text-[#D4A853]">أولويات الأسبوع القادم</h3>
                    <ul className="space-y-2">
                      {activeScan.weeklyActionPlan.map((step, i) => (
                        <li key={i} className="text-xs text-[#CBD5E1] flex items-start gap-2 leading-relaxed">
                          <span className="font-mono text-[#D4A853] shrink-0 mt-0.5">{i + 1}.</span>
                          <span>{step}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                {activeScan.disclaimer && (
                  <p className="text-[11px] text-[#64748B] pt-2 border-t border-white/[0.05]">
                    {activeScan.disclaimer}
                  </p>
                )}
              </section>

              {/* History & Side-by-Side Comparison */}
              {faceScans.length >= 1 && (
                <section className="rounded-2xl border border-white/[0.08] bg-[#11161D] p-6 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <h3 className="text-base font-semibold text-[#F8FAFC]">
                      سجل المسحات السابقة ({faceScans.length})
                    </h3>
                    {faceScans.length >= 2 && (
                      <div className="flex items-center gap-2 text-xs text-[#94A3B8]">
                        <span>مقارنة مع:</span>
                        <select
                          value={compareId || ''}
                          onChange={(e) => setCompareId(e.target.value || null)}
                          className="bg-[#090C10] border border-white/15 rounded-lg px-2.5 py-1.5 text-xs text-[#F1F5F9] cursor-pointer"
                        >
                          {faceScans
                            .filter((s) => s.id !== activeScan.id)
                            .map((s) => (
                              <option key={s.id} value={s.id}>
                                {formatArabicDateTime(s.createdAt)} ({s.overallScore}/100)
                              </option>
                            ))}
                        </select>
                      </div>
                    )}
                  </div>

                  {previousScan && (activeScan.imageDataUrl || previousScan.imageDataUrl) && (
                    <div className="grid grid-cols-2 gap-3 pb-3 border-b border-white/[0.06]">
                      <div className="space-y-1.5">
                        <div className="aspect-[3/4] rounded-xl overflow-hidden bg-[#090C10] border border-white/10">
                          {activeScan.imageDataUrl ? (
                            <img src={activeScan.imageDataUrl} alt="المسح الأحدث" className="w-full h-full object-cover" />
                          ) : (
                            <div className="h-full flex items-center justify-center text-xs text-[#64748B] px-3 text-center">
                              تم التحليل دون حفظ الصورة
                            </div>
                          )}
                        </div>
                        <p className="text-xs text-[#D4A853] tabular-nums text-center">
                          الأحدث · {activeScan.overallScore}/100
                        </p>
                      </div>
                      <div className="space-y-1.5">
                        <div className="aspect-[3/4] rounded-xl overflow-hidden bg-[#090C10] border border-white/10">
                          {previousScan.imageDataUrl ? (
                            <img src={previousScan.imageDataUrl} alt="المسح السابق" className="w-full h-full object-cover" />
                          ) : (
                            <div className="h-full flex items-center justify-center text-xs text-[#64748B] px-3 text-center">
                              تم التحليل دون حفظ الصورة
                            </div>
                          )}
                        </div>
                        <p className="text-xs text-[#94A3B8] tabular-nums text-center">
                          السابق · {previousScan.overallScore}/100
                        </p>
                      </div>
                    </div>
                  )}

                  <div className="divide-y divide-white/[0.06]">
                    {faceScans.map((scan) => (
                      <button
                        key={scan.id}
                        onClick={() => setSelectedScanId(scan.id)}
                        className={`w-full py-3 px-3 rounded-lg flex items-center justify-between gap-4 text-right cursor-pointer transition-colors ${
                          scan.id === activeScan.id ? 'bg-white/[0.05]' : 'hover:bg-white/[0.02]'
                        }`}
                      >
                        <div>
                          <p className="text-sm font-medium text-[#F1F5F9]">
                            {formatArabicDateTime(scan.createdAt)}
                          </p>
                          <p className="text-xs text-[#94A3B8]">
                            {scan.faceShape} · {scan.imageDataUrl ? 'صورة محفوظة' : 'دون صورة'}
                          </p>
                        </div>
                        <span className="font-mono text-base font-bold text-[#D4A853] tabular-nums">
                          {scan.overallScore}/100
                        </span>
                      </button>
                    ))}
                  </div>
                </section>
              )}
            </>
          ) : (
            <section className="rounded-2xl border border-white/[0.08] bg-[#11161D] p-10 text-center space-y-3">
              <h2 className="text-lg font-semibold text-[#F8FAFC]">لم تقم بأي مسح بعد</h2>
              <p className="text-sm text-[#94A3B8] max-w-md mx-auto leading-relaxed">
                التقط صورة واضحة بكاميرا الجهاز أو ارفع صورة أمامية، وسيمنحك النظام تقييماً واقعياً من 100 للبشرة والفك والعينين والتناسق والشعر واللحية مع خطة تحسين عملية.
              </p>
              <div className="pt-2 flex flex-wrap items-center justify-center gap-4 text-xs text-[#64748B]">
                <span>تحليل البشرة</span>
                <span aria-hidden="true">·</span>
                <span>خط الفك</span>
                <span aria-hidden="true">·</span>
                <span>العينين</span>
                <span aria-hidden="true">·</span>
                <span>التناسق</span>
                <span aria-hidden="true">·</span>
                <span>الشعر واللحية</span>
              </div>
            </section>
          )}
        </div>
      </div>
    </div>
  );
};
