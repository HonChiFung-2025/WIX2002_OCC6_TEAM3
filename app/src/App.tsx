import React, { useState } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { Navbar } from './components/layout/Navbar';
import { BottomNav } from './components/layout/BottomNav';
import { NotificationToasts } from './components/common/NotificationToasts';
import { BrowseListings } from './components/student/BrowseListings';
import { MyReservations } from './components/student/MyReservations';
import { StallDashboard } from './components/stall/StallDashboard';
import { AdminDashboard } from './components/admin/AdminDashboard';
import { ImpactTracker } from './components/impact/ImpactTracker';
import { PostMealModal } from './components/stall/PostMealModal';
import { VerifyPickupModal } from './components/stall/VerifyPickupModal';
import { Button } from './components/ui/button';
import { Badge } from './components/ui/badge';
import { GraduationCap, Store, ShieldCheck, ChevronUp, ChevronDown, Sparkles } from 'lucide-react';

const MainContent: React.FC = () => {
  const { currentUser, switchUser, users } = useApp();
  const [currentTab, setCurrentTab] = useState<string>('browse');
  const [postModalOpen, setPostModalOpen] = useState(false);
  const [verifyModalOpen, setVerifyModalOpen] = useState(false);
  const [personaBarExpanded, setPersonaBarExpanded] = useState(true);

  // Automatically adjust default tab when switching roles
  React.useEffect(() => {
    if (currentUser.role === 'student' && (currentTab === 'stall_dashboard' || currentTab === 'admin_dashboard')) {
      setCurrentTab('browse');
    } else if (currentUser.role === 'stall_owner' && (currentTab === 'browse' || currentTab === 'admin_dashboard')) {
      setCurrentTab('stall_dashboard');
    } else if (currentUser.role === 'admin' && (currentTab === 'browse' || currentTab === 'stall_dashboard')) {
      setCurrentTab('admin_dashboard');
    }
  }, [currentUser.role]);

  const handleTabChange = (tab: string) => {
    if (tab === 'post_meal') {
      setPostModalOpen(true);
      return;
    }
    if (tab === 'confirm_pickup') {
      setVerifyModalOpen(true);
      return;
    }
    setCurrentTab(tab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col">
      <Navbar currentTab={currentTab} onTabChange={handleTabChange} />

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 pt-6">
        {/* Student Views */}
        {currentUser.role === 'student' && (
          <>
            {currentTab === 'browse' && <BrowseListings />}
            {currentTab === 'reservations' && (
              <MyReservations onBrowseClick={() => setCurrentTab('browse')} />
            )}
            {currentTab === 'impact' && <ImpactTracker />}
          </>
        )}

        {/* Stall Owner Views */}
        {currentUser.role === 'stall_owner' && (
          <>
            {(currentTab === 'stall_dashboard' || currentTab === 'browse') && <StallDashboard />}
            {currentTab === 'impact' && <ImpactTracker />}
          </>
        )}

        {/* Admin Views */}
        {currentUser.role === 'admin' && (
          <>
            {(currentTab === 'admin_dashboard' || currentTab === 'admin_stalls' || currentTab === 'browse') && (
              <AdminDashboard />
            )}
            {currentTab === 'impact' && <ImpactTracker />}
          </>
        )}
      </main>

      {/* Floating Demo Role Switcher Bar for Quick Project Evaluation */}
      <div className="fixed bottom-14 md:bottom-5 right-4 z-40 flex flex-col items-end gap-2">
        {personaBarExpanded ? (
          <div className="bg-card/95 backdrop-blur-md border border-border shadow-xl rounded-2xl p-3 flex flex-col gap-2 max-w-xs animate-in slide-in-from-bottom-3 duration-200">
            <div className="flex items-center justify-between gap-2 border-b border-border/80 pb-2">
              <span className="text-[11px] font-bold text-muted-foreground uppercase tracking-wider flex items-center gap-1.5">
                <Sparkles className="size-3.5 text-emerald-600" />
                <span>Instant Demo Persona Switcher</span>
              </span>
              <button
                onClick={() => setPersonaBarExpanded(false)}
                className="text-muted-foreground hover:text-foreground p-0.5"
                title="Minimize persona bar"
              >
                <ChevronDown className="size-4" />
              </button>
            </div>

            <div className="flex flex-col gap-1.5 text-xs">
              <button
                onClick={() => switchUser('user-student-1')}
                className={`flex items-center justify-between p-2 rounded-xl border text-left transition-all ${
                  currentUser.id === 'user-student-1'
                    ? 'border-primary bg-primary/10 text-primary font-bold ring-1 ring-primary/40'
                    : 'border-border/60 hover:bg-muted text-muted-foreground hover:text-foreground'
                }`}
              >
                <div className="flex items-center gap-2">
                  <div className="size-6 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center font-bold text-xs">
                    <GraduationCap className="size-3.5" />
                  </div>
                  <div>
                    <div className="font-semibold text-foreground text-xs leading-none">Nurul Izzah</div>
                    <div className="text-[10px] text-muted-foreground">UM Student (Browse & Reserve)</div>
                  </div>
                </div>
                {currentUser.id === 'user-student-1' && (
                  <Badge variant="default" className="text-[9px] h-4 px-1.5 bg-primary">Active</Badge>
                )}
              </button>

              <button
                onClick={() => switchUser('user-stall-1')}
                className={`flex items-center justify-between p-2 rounded-xl border text-left transition-all ${
                  currentUser.id === 'user-stall-1'
                    ? 'border-primary bg-primary/10 text-primary font-bold ring-1 ring-primary/40'
                    : 'border-border/60 hover:bg-muted text-muted-foreground hover:text-foreground'
                }`}
              >
                <div className="flex items-center gap-2">
                  <div className="size-6 rounded-full bg-amber-100 text-amber-700 flex items-center justify-center font-bold text-xs">
                    <Store className="size-3.5" />
                  </div>
                  <div>
                    <div className="font-semibold text-foreground text-xs leading-none">Kak Noor</div>
                    <div className="text-[10px] text-muted-foreground">KK12 Stall Owner (Post & Verify)</div>
                  </div>
                </div>
                {currentUser.id === 'user-stall-1' && (
                  <Badge variant="default" className="text-[9px] h-4 px-1.5 bg-primary">Active</Badge>
                )}
              </button>

              <button
                onClick={() => switchUser('user-admin-1')}
                className={`flex items-center justify-between p-2 rounded-xl border text-left transition-all ${
                  currentUser.id === 'user-admin-1'
                    ? 'border-primary bg-primary/10 text-primary font-bold ring-1 ring-primary/40'
                    : 'border-border/60 hover:bg-muted text-muted-foreground hover:text-foreground'
                }`}
              >
                <div className="flex items-center gap-2">
                  <div className="size-6 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center font-bold text-xs">
                    <ShieldCheck className="size-3.5" />
                  </div>
                  <div>
                    <div className="font-semibold text-foreground text-xs leading-none">Dr. Faiz</div>
                    <div className="text-[10px] text-muted-foreground">UM Admin (Approvals & CSV)</div>
                  </div>
                </div>
                {currentUser.id === 'user-admin-1' && (
                  <Badge variant="default" className="text-[9px] h-4 px-1.5 bg-primary">Active</Badge>
                )}
              </button>
            </div>
          </div>
        ) : (
          <Button
            size="sm"
            onClick={() => setPersonaBarExpanded(true)}
            className="shadow-xl rounded-full text-xs font-bold gap-1.5 bg-foreground text-background hover:bg-foreground/90"
          >
            <Sparkles className="size-3.5 text-emerald-400" />
            <span>Switch Role ({currentUser.role.replace('_', ' ')})</span>
            <ChevronUp className="size-3.5" />
          </Button>
        )}
      </div>

      {/* Mobile Bottom Navigation */}
      <BottomNav currentTab={currentTab} onTabChange={handleTabChange} />

      {/* Global Notifications Toast Container */}
      <NotificationToasts />

      {/* Modals triggered from quick actions */}
      <PostMealModal open={postModalOpen} onOpenChange={setPostModalOpen} />
      <VerifyPickupModal open={verifyModalOpen} onOpenChange={setVerifyModalOpen} />
    </div>
  );
};

export default function App() {
  return (
    <AppProvider>
      <MainContent />
    </AppProvider>
  );
}
