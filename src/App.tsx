import { useState } from 'react';
import {
  Home,
  Camera,
  Dumbbell,
  Utensils,
  Sparkles,
  Bot,
  TrendingUp,
  User,
} from 'lucide-react';
import { AppTab } from './types/app';
import { useGlowUpStore } from './hooks/useGlowUpStore';
import { OverviewView } from './components/OverviewView';
import { FaceScannerView } from './components/FaceScannerView';
import { WorkoutsView } from './components/WorkoutsView';
import { NutritionView } from './components/NutritionView';
import { GroomingView } from './components/GroomingView';
import { CoachView } from './components/CoachView';
import { ProgressView } from './components/ProgressView';
import { ProfilePrivacyView } from './components/ProfilePrivacyView';

const DESKTOP_NAV: Array<{ id: AppTab; label: string }> = [
  { id: 'overview', label: 'الرئيسية' },
  { id: 'workouts', label: 'التمارين' },
  { id: 'nutrition', label: 'التغذية' },
  { id: 'grooming', label: 'العناية' },
  { id: 'progress', label: 'التقدم' },
];

const SECONDARY_TABS: Array<{ id: AppTab; label: string; icon: typeof Bot }> = [
  { id: 'coach', label: 'مساعد AI', icon: Bot },
  { id: 'profile', label: 'الحساب والخصوصية', icon: User },
];

const MOBILE_TABS: Array<{ id: AppTab; label: string; icon: typeof Home }> = [
  { id: 'overview', label: 'الرئيسية', icon: Home },
  { id: 'scanner', label: 'الماسح', icon: Camera },
  { id: 'workouts', label: 'التمارين', icon: Dumbbell },
  { id: 'nutrition', label: 'التغذية', icon: Utensils },
  { id: 'coach', label: 'المساعد', icon: Bot },
];

export default function App() {
  const [activeTab, setActiveTab] = useState<AppTab>('overview');
  const store = useGlowUpStore();

  const navigate = (tab: AppTab) => {
    setActiveTab(tab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-[#090C10] text-[#F1F5F9] flex flex-col">
      {/* Top Bar Contract: strictly 3 zones on desktop, compact <= 56px on mobile */}
      <header className="sticky top-0 z-30 h-14 lg:h-16 bg-[#090C10]/90 backdrop-blur-md border-b border-white/[0.08]">
        <div className="max-w-7xl mx-auto h-full px-4 sm:px-6 flex items-center justify-between gap-8">
          {/* Zone 1: Single-line brand wordmark */}
          <button
            onClick={() => navigate('overview')}
            className="font-display text-lg font-bold tracking-tight text-[#F8FAFC] whitespace-nowrap shrink-0 cursor-pointer"
            dir="ltr"
          >
            GLOWUP <span className="text-[#D4A853]">PRO</span>
          </button>

          {/* Zone 2: Clean single-line text navigation links */}
          <nav className="hidden lg:flex items-center gap-7 text-sm font-medium">
            {DESKTOP_NAV.map((item) => (
              <button
                key={item.id}
                onClick={() => navigate(item.id)}
                className={`whitespace-nowrap shrink-0 py-1 transition-colors cursor-pointer border-b-2 ${
                  activeTab === item.id
                    ? 'text-[#F8FAFC] border-[#D4A853]'
                    : 'text-[#94A3B8] border-transparent hover:text-[#F1F5F9]'
                }`}
              >
                {item.label}
              </button>
            ))}
          </nav>

          {/* Zone 3: 1 primary action */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={() => navigate(activeTab === 'scanner' ? 'profile' : 'scanner')}
              className="min-h-[38px] px-4 rounded-xl bg-[#D4A853] hover:bg-[#E0BA6B] text-[#090C10] text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {activeTab === 'scanner' ? 'الحساب' : 'مسح الوجه'}
            </button>
          </div>
        </div>
      </header>

      {/* Secondary Quick Workspace Strip (keeps header clean & gives full access to Grooming/AI/Progress/Account) */}
      <div className="border-b border-white/[0.05] bg-[#0B0F14]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-11 flex items-center justify-between gap-4 overflow-x-auto">
          <div className="flex items-center gap-4 text-xs">
            <button
              onClick={() => navigate('grooming')}
              className={`inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer lg:hidden ${
                activeTab === 'grooming' ? 'text-[#D4A853]' : 'text-[#94A3B8]'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>العناية والأناقة</span>
            </button>
            <button
              onClick={() => navigate('progress')}
              className={`inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer lg:hidden ${
                activeTab === 'progress' ? 'text-[#D4A853]' : 'text-[#94A3B8]'
              }`}
            >
              <TrendingUp className="w-3.5 h-3.5" />
              <span>التقدم والإنجازات</span>
            </button>
            {SECONDARY_TABS.map((t) => {
              const Icon = t.icon;
              return (
                <button
                  key={t.id}
                  onClick={() => navigate(t.id)}
                  className={`inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                    activeTab === t.id ? 'text-[#D4A853] font-medium' : 'text-[#94A3B8] hover:text-[#F1F5F9]'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{t.label}</span>
                </button>
              );
            })}
          </div>
          <span className="hidden sm:inline text-[11px] text-[#64748B] whitespace-nowrap shrink-0 tabular-nums">
            مجاني بالكامل · {store.state.xp} XP · سلسلة {store.state.streakDays} يوم
          </span>
        </div>
      </div>

      {/* Main Content Viewport */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6 sm:py-8 pb-24 lg:pb-12">
        {activeTab === 'overview' && (
          <OverviewView
            state={store.state}
            todayLog={store.todayLog}
            onNavigate={navigate}
            onToggleMission={store.toggleMission}
            onUpdateDaily={store.updateDailyMetrics}
          />
        )}

        {activeTab === 'scanner' && (
          <FaceScannerView
            profile={store.state.profile}
            faceScans={store.state.faceScans}
            onSaveScan={store.addFaceScan}
            onDeleteScan={store.deleteFaceScan}
          />
        )}

        {activeTab === 'workouts' && (
          <WorkoutsView
            workoutLogs={store.state.workoutLogs}
            onLogWorkout={store.logWorkout}
          />
        )}

        {activeTab === 'nutrition' && (
          <NutritionView
            profile={store.state.profile}
            todayLog={store.todayLog}
            mealPlan={store.state.mealPlan}
            onUpdateProfile={store.updateProfile}
            onUpdateDaily={store.updateDailyMetrics}
            onSaveMealPlan={store.setMealPlan}
          />
        )}

        {activeTab === 'grooming' && (
          <GroomingView
            skinType={store.state.profile.skinType}
            todayLog={store.todayLog}
            onToggleStep={store.toggleGroomingStep}
          />
        )}

        {activeTab === 'coach' && (
          <CoachView
            state={store.state}
            todayLog={store.todayLog}
            onAppendMessages={store.appendCoachMessages}
            onClearMessages={store.clearCoachMessages}
          />
        )}

        {activeTab === 'progress' && (
          <ProgressView
            state={store.state}
            onAddPhoto={store.addProgressPhoto}
            onDeletePhoto={store.deleteProgressPhoto}
          />
        )}

        {activeTab === 'profile' && (
          <ProfilePrivacyView
            profile={store.state.profile}
            authUser={store.authUser}
            syncStatus={store.syncStatus}
            onUpdateProfile={store.updateProfile}
            onRegister={store.register}
            onLogin={store.login}
            onLogout={store.logout}
            onForceSync={store.forceSyncNow}
            onClearPhotosOnly={store.clearLocalPhotosOnly}
            onDeleteAccount={store.deleteAccountPermanently}
          />
        )}
      </main>

      {/* Quiet Editorial Footer */}
      <footer className="hidden lg:block border-t border-white/[0.06] py-6">
        <div className="max-w-7xl mx-auto px-6 flex items-center justify-between text-xs text-[#64748B]">
          <span dir="ltr">GLOWUP PRO – Improve Yourself</span>
          <span>جميع الأقسام والميزات متاحة مجاناً بالكامل دون إعلانات أو اشتراكات</span>
        </div>
      </footer>

      {/* Mobile Fixed Bottom Navigation (compact <= 64px) */}
      <nav
        aria-label="التنقل الرئيسي"
        className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-[#090C10]/95 backdrop-blur-md border-t border-white/[0.08] pb-safe"
      >
        <div className="grid grid-cols-5 h-16 items-center">
          {MOBILE_TABS.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => navigate(tab.id)}
                className={`min-h-[44px] flex flex-col items-center justify-center gap-1 cursor-pointer transition-colors ${
                  active ? 'text-[#D4A853]' : 'text-[#94A3B8]'
                }`}
              >
                <Icon className="w-5 h-5" />
                <span className="text-[10px] font-medium whitespace-nowrap">{tab.label}</span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Toast Notification */}
      {store.toast && (
        <div className="fixed top-20 left-1/2 -translate-x-1/2 z-50 px-5 py-2.5 rounded-xl bg-[#171D26] border border-[#D4A853]/40 text-xs font-medium text-[#F8FAFC] shadow-xl whitespace-nowrap">
          {store.toast}
        </div>
      )}
    </div>
  );
}
