import React, { useState } from 'react';
import { ShieldCheck, Trash2, LogOut, RefreshCw, AlertCircle, User } from 'lucide-react';
import { SkinType, UserProfile } from '../types/app';
import { SKIN_TYPE_LABELS } from '../utils/calculations';

interface ProfilePrivacyViewProps {
  profile: UserProfile;
  authUser: { id: string; name: string; email: string; createdAt: string } | null;
  syncStatus: 'idle' | 'syncing' | 'synced' | 'error';
  onUpdateProfile: (patch: Partial<UserProfile>) => void;
  onRegister: (name: string, email: string, password: string) => Promise<void>;
  onLogin: (email: string, password: string) => Promise<void>;
  onLogout: () => Promise<void>;
  onForceSync: () => Promise<void>;
  onClearPhotosOnly: () => void;
  onDeleteAccount: () => Promise<void>;
}

export const ProfilePrivacyView: React.FC<ProfilePrivacyViewProps> = ({
  profile,
  authUser,
  syncStatus,
  onUpdateProfile,
  onRegister,
  onLogin,
  onLogout,
  onForceSync,
  onClearPhotosOnly,
  onDeleteAccount,
}) => {
  const [authMode, setAuthMode] = useState<'register' | 'login'>('register');
  const [nameInput, setNameInput] = useState(profile.name === 'بطل GLOWUP' ? '' : profile.name);
  const [emailInput, setEmailInput] = useState('');
  const [passwordInput, setPasswordInput] = useState('');
  const [authBusy, setAuthBusy] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false);
  const [confirmPhotosOpen, setConfirmPhotosOpen] = useState(false);
  const [deleteBusy, setDeleteBusy] = useState(false);

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setAuthBusy(true);
    try {
      if (authMode === 'register') {
        await onRegister(nameInput.trim(), emailInput.trim(), passwordInput);
      } else {
        await onLogin(emailInput.trim(), passwordInput);
      }
      setPasswordInput('');
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'حدث خطأ غير متوقع.');
    } finally {
      setAuthBusy(false);
    }
  };

  const handleDeleteEverything = async () => {
    setDeleteBusy(true);
    setAuthError(null);
    try {
      await onDeleteAccount();
      setConfirmDeleteOpen(false);
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'تعذر حذف الحساب.');
    } finally {
      setDeleteBusy(false);
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold text-[#F8FAFC]">الحساب والمزامنة والخصوصية</h1>
        <p className="text-sm text-[#94A3B8] mt-1">
          احفظ بياناتك ونتائج المسح بأمان، وزامنها على حسابك مع تحكم كامل في حذف صورك أو حسابك نهائياً
        </p>
      </div>

      <div className="grid lg:grid-cols-12 gap-6 items-start">
        {/* Account & Sync */}
        <section className="lg:col-span-6 rounded-2xl border border-white/[0.08] bg-[#11161D] p-6 space-y-5">
          {authUser ? (
            <>
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-2xl bg-[#D4A853]/15 text-[#D4A853] flex items-center justify-center shrink-0">
                  <User className="w-6 h-6" />
                </div>
                <div className="min-w-0">
                  <h2 className="text-lg font-bold text-[#F8FAFC] truncate">{authUser.name}</h2>
                  <p className="text-xs text-[#94A3B8] truncate" dir="ltr">
                    {authUser.email}
                  </p>
                </div>
              </div>

              <div className="rounded-xl bg-[#090C10] border border-white/[0.07] p-4 flex items-center justify-between gap-4">
                <div>
                  <p className="text-xs font-medium text-[#F1F5F9]">حالة المزامنة</p>
                  <p className="text-xs text-[#94A3B8] mt-0.5">
                    {syncStatus === 'syncing'
                      ? 'جارٍ تحديث بياناتك المحفوظة...'
                      : syncStatus === 'synced'
                      ? 'بياناتك محفوظة ومتزامنة'
                      : syncStatus === 'error'
                      ? 'المحفوظ محلياً جاهز — أعد المحاولة للمزامنة'
                      : 'جاهز للمزامنة'}
                  </p>
                </div>
                <button
                  onClick={onForceSync}
                  disabled={syncStatus === 'syncing'}
                  className="px-4 py-2 rounded-lg border border-white/15 hover:bg-white/5 text-xs text-[#F1F5F9] inline-flex items-center gap-1.5 cursor-pointer shrink-0"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${syncStatus === 'syncing' ? 'animate-spin' : ''}`} />
                  <span>مزامنة الآن</span>
                </button>
              </div>

              <button
                onClick={onLogout}
                className="w-full min-h-[44px] rounded-xl border border-white/15 hover:bg-white/5 text-sm font-medium text-[#F1F5F9] inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                <LogOut className="w-4 h-4" />
                <span>تسجيل الخروج</span>
              </button>
            </>
          ) : (
            <>
              <div className="flex items-center gap-1 p-1 rounded-xl bg-[#090C10] border border-white/[0.06]">
                <button
                  type="button"
                  onClick={() => {
                    setAuthMode('register');
                    setAuthError(null);
                  }}
                  className={`flex-1 py-2.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                    authMode === 'register'
                      ? 'bg-[#D4A853] text-[#090C10]'
                      : 'text-[#94A3B8] hover:text-[#F1F5F9]'
                  }`}
                >
                  إنشاء حساب جديد
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setAuthMode('login');
                    setAuthError(null);
                  }}
                  className={`flex-1 py-2.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                    authMode === 'login'
                      ? 'bg-[#D4A853] text-[#090C10]'
                      : 'text-[#94A3B8] hover:text-[#F1F5F9]'
                  }`}
                >
                  تسجيل الدخول
                </button>
              </div>

              <form onSubmit={handleAuthSubmit} className="space-y-4">
                {authMode === 'register' && (
                  <label className="block space-y-1.5 text-xs text-[#94A3B8]">
                    <span>الاسم</span>
                    <input
                      type="text"
                      required
                      value={nameInput}
                      onChange={(e) => setNameInput(e.target.value)}
                      placeholder="اسمك الأول أو الكامل"
                      className="w-full h-11 rounded-xl bg-[#090C10] border border-white/10 px-3 text-sm text-[#F8FAFC] outline-none focus:border-[#D4A853]"
                    />
                  </label>
                )}
                <label className="block space-y-1.5 text-xs text-[#94A3B8]">
                  <span>البريد الإلكتروني</span>
                  <input
                    type="email"
                    required
                    dir="ltr"
                    value={emailInput}
                    onChange={(e) => setEmailInput(e.target.value)}
                    placeholder="name@example.com"
                    className="w-full h-11 rounded-xl bg-[#090C10] border border-white/10 px-3 text-sm text-[#F8FAFC] outline-none focus:border-[#D4A853] text-left"
                  />
                </label>
                <label className="block space-y-1.5 text-xs text-[#94A3B8]">
                  <span>كلمة المرور</span>
                  <input
                    type="password"
                    required
                    minLength={6}
                    dir="ltr"
                    value={passwordInput}
                    onChange={(e) => setPasswordInput(e.target.value)}
                    placeholder="••••••••"
                    className="w-full h-11 rounded-xl bg-[#090C10] border border-white/10 px-3 text-sm text-[#F8FAFC] outline-none focus:border-[#D4A853] text-left"
                  />
                </label>

                {authError && (
                  <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-3 flex items-start gap-2.5 text-xs text-red-200">
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-red-400" />
                    <span>{authError}</span>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={authBusy}
                  className="w-full min-h-[46px] rounded-xl bg-[#D4A853] hover:bg-[#E0BA6B] disabled:opacity-60 text-[#090C10] text-sm font-semibold cursor-pointer"
                >
                  {authBusy
                    ? 'جارٍ المعالجة...'
                    : authMode === 'register'
                    ? 'إنشاء الحساب ومزامنة التقدم'
                    : 'دخول ومزامنة البيانات'}
                </button>
              </form>
              <p className="text-[11px] text-[#64748B] leading-relaxed">
                كلمة المرور تُشفّر بخوارزمية scrypt مع Salt عشوائي مستقل لكل مستخدم. جميع ميزات التطبيق مجانية بالكامل للجميع دون أي دفع أو إعلانات.
              </p>
            </>
          )}
        </section>

        {/* Personal Profile Preferences */}
        <section className="lg:col-span-6 rounded-2xl border border-white/[0.08] bg-[#11161D] p-6 space-y-4">
          <h2 className="text-lg font-semibold text-[#F8FAFC]">تفضيلات الملف الشخصي</h2>
          <div className="space-y-4">
            <label className="block space-y-1.5 text-xs text-[#94A3B8]">
              <span>الاسم المعروض</span>
              <input
                type="text"
                value={profile.name}
                onChange={(e) => onUpdateProfile({ name: e.target.value })}
                className="w-full h-11 rounded-xl bg-[#090C10] border border-white/10 px-3 text-sm text-[#F8FAFC] outline-none focus:border-[#D4A853]"
              />
            </label>
            <div className="grid grid-cols-2 gap-4">
              <label className="space-y-1.5 text-xs text-[#94A3B8]">
                <span>نوع البشرة</span>
                <select
                  value={profile.skinType}
                  onChange={(e) => onUpdateProfile({ skinType: e.target.value as SkinType })}
                  className="w-full h-11 rounded-xl bg-[#090C10] border border-white/10 px-3 text-sm text-[#F8FAFC] outline-none focus:border-[#D4A853] cursor-pointer"
                >
                  {Object.entries(SKIN_TYPE_LABELS).map(([k, label]) => (
                    <option key={k} value={k}>
                      {label}
                    </option>
                  ))}
                </select>
              </label>
              <label className="space-y-1.5 text-xs text-[#94A3B8]">
                <span>ساعات النوم المستهدفة</span>
                <input
                  type="number"
                  min={5}
                  max={11}
                  step={0.5}
                  value={profile.targetSleepHours}
                  onChange={(e) => onUpdateProfile({ targetSleepHours: Number(e.target.value) || 8 })}
                  className="w-full h-11 rounded-xl bg-[#090C10] border border-white/10 px-3 text-sm text-[#F8FAFC] font-mono tabular-nums outline-none focus:border-[#D4A853]"
                />
              </label>
            </div>
          </div>

          {/* Privacy & Deletion Zone */}
          <div className="pt-5 mt-5 border-t border-white/[0.08] space-y-4">
            <div className="flex items-center gap-2 text-[#22C55E]">
              <ShieldCheck className="w-4 h-4" />
              <h3 className="text-sm font-semibold text-[#F8FAFC]">الخصوصية والحذف النهائي</h3>
            </div>
            <p className="text-xs text-[#94A3B8] leading-relaxed">
              تتحكم أنت وحدك في صورك وبياناتك الشخصية. يمكنك مسح جميع الصور فقط مع الإبقاء على الأرقام والنتائج، أو حذف الحساب والبيانات بالكامل دون رجعة.
            </p>

            {!confirmPhotosOpen ? (
              <button
                onClick={() => setConfirmPhotosOpen(true)}
                className="w-full min-h-[42px] rounded-xl border border-white/15 hover:bg-white/5 text-xs text-[#F1F5F9] inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5 text-[#94A3B8]" />
                <span>حذف جميع الصور المحفوظة فقط</span>
              </button>
            ) : (
              <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-3.5 space-y-3">
                <p className="text-xs text-amber-100">هل تؤكد حذف جميع صور الوجه وصور التقدم نهائياً؟</p>
                <div className="flex gap-2">
                  <button
                    onClick={() => {
                      onClearPhotosOnly();
                      setConfirmPhotosOpen(false);
                    }}
                    className="flex-1 py-2 rounded-lg bg-amber-500 text-[#090C10] text-xs font-semibold cursor-pointer"
                  >
                    نعم، احذف الصور
                  </button>
                  <button
                    onClick={() => setConfirmPhotosOpen(false)}
                    className="flex-1 py-2 rounded-lg border border-white/15 text-xs text-[#F1F5F9] cursor-pointer"
                  >
                    إلغاء
                  </button>
                </div>
              </div>
            )}

            {!confirmDeleteOpen ? (
              <button
                onClick={() => setConfirmDeleteOpen(true)}
                className="w-full min-h-[42px] rounded-xl border border-red-500/35 bg-red-500/10 hover:bg-red-500/15 text-xs font-medium text-red-300 inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>حذف الحساب وجميع البيانات نهائياً</span>
              </button>
            ) : (
              <div className="rounded-xl border border-red-500/40 bg-red-500/15 p-3.5 space-y-3">
                <p className="text-xs text-red-100 leading-relaxed">
                  سيتم حذف حسابك، نتائج المسح، الصور، التمارين، خطط الوجبات، والمحادثات نهائياً ولا يمكن التراجع.
                </p>
                <div className="flex gap-2">
                  <button
                    disabled={deleteBusy}
                    onClick={handleDeleteEverything}
                    className="flex-1 py-2 rounded-lg bg-red-600 hover:bg-red-500 text-white text-xs font-semibold cursor-pointer disabled:opacity-60"
                  >
                    {deleteBusy ? 'جارٍ الحذف...' : 'تأكيد الحذف النهائي'}
                  </button>
                  <button
                    onClick={() => setConfirmDeleteOpen(false)}
                    className="flex-1 py-2 rounded-lg border border-white/15 text-xs text-[#F1F5F9] cursor-pointer"
                  >
                    تراجع
                  </button>
                </div>
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  );
};
