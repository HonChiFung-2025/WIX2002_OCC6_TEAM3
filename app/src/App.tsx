import React, { useState } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { LoginPage } from './components/layout/LoginPage';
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

const MainContent: React.FC = () => {
  const { currentUser, isAuthenticated } = useApp();
  const [currentTab, setCurrentTab] = useState<string>('browse');
  const [postModalOpen, setPostModalOpen] = useState(false);
  const [verifyModalOpen, setVerifyModalOpen] = useState(false);

  // Automatically adjust default tab when switching roles
  React.useEffect(() => {
    if (currentUser.role === 'student' && (currentTab === 'stall_dashboard' || currentTab === 'admin_dashboard')) {
      setCurrentTab('browse');
    } else if (currentUser.role === 'stall_owner' && (currentTab === 'browse' || currentTab === 'admin_dashboard')) {
      setCurrentTab('stall_dashboard');
    } else if (currentUser.role === 'admin' && (currentTab === 'browse' || currentTab === 'stall_dashboard')) {
      setCurrentTab('admin_dashboard');
    }
  }, [currentUser.role, currentTab]);

  if (!isAuthenticated) return <LoginPage />;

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
