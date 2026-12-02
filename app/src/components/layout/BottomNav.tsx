import React from 'react';
import { useApp } from '@/context/AppContext';
import { Compass, ShoppingBag, BarChart3, PlusCircle, CheckSquare, ShieldAlert, Store } from 'lucide-react';
import { Badge } from '@/components/ui/badge';

interface BottomNavProps {
  currentTab: string;
  onTabChange: (tab: string) => void;
}

export const BottomNav: React.FC<BottomNavProps> = ({ currentTab, onTabChange }) => {
  const { currentUser, reservations, stalls } = useApp();

  const activeReservationsCount = reservations.filter(
    (r) => r.studentId === currentUser.id && r.status === 'reserved'
  ).length;

  const pendingApprovalsCount = stalls.filter((s) => !s.approved).length;

  return (
    <div className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-background/95 backdrop-blur-md border-t border-border px-2 py-1 safe-area-pb">
      <div className="flex items-center justify-around">
        {currentUser.role === 'student' && (
          <>
            <button
              onClick={() => onTabChange('browse')}
              className={`flex flex-col items-center gap-1 py-1 px-3 text-[11px] font-medium transition-colors ${
                currentTab === 'browse' ? 'text-primary font-bold' : 'text-muted-foreground'
              }`}
            >
              <Compass className="size-5" />
              <span>Browse</span>
            </button>

            <button
              onClick={() => onTabChange('reservations')}
              className={`relative flex flex-col items-center gap-1 py-1 px-3 text-[11px] font-medium transition-colors ${
                currentTab === 'reservations' ? 'text-primary font-bold' : 'text-muted-foreground'
              }`}
            >
              <ShoppingBag className="size-5" />
              <span>Orders</span>
              {activeReservationsCount > 0 && (
                <span className="absolute -top-0.5 right-2 size-4 rounded-full bg-primary text-primary-foreground text-[10px] flex items-center justify-center font-bold">
                  {activeReservationsCount}
                </span>
              )}
            </button>
          </>
        )}

        {currentUser.role === 'stall_owner' && (
          <>
            <button
              onClick={() => onTabChange('stall_dashboard')}
              className={`flex flex-col items-center gap-1 py-1 px-2 text-[11px] font-medium transition-colors ${
                currentTab === 'stall_dashboard' ? 'text-primary font-bold' : 'text-muted-foreground'
              }`}
            >
              <Store className="size-5" />
              <span>Overview</span>
            </button>

            <button
              onClick={() => onTabChange('post_meal')}
              className={`flex flex-col items-center gap-1 py-1 px-2 text-[11px] font-medium transition-colors ${
                currentTab === 'post_meal' ? 'text-primary font-bold' : 'text-muted-foreground'
              }`}
            >
              <PlusCircle className="size-5 text-emerald-600" />
              <span>Post Meal</span>
            </button>

            <button
              onClick={() => onTabChange('confirm_pickup')}
              className={`flex flex-col items-center gap-1 py-1 px-2 text-[11px] font-medium transition-colors ${
                currentTab === 'confirm_pickup' ? 'text-primary font-bold' : 'text-muted-foreground'
              }`}
            >
              <CheckSquare className="size-5" />
              <span>Verify Code</span>
            </button>
          </>
        )}

        {currentUser.role === 'admin' && (
          <>
            <button
              onClick={() => onTabChange('admin_dashboard')}
              className={`flex flex-col items-center gap-1 py-1 px-3 text-[11px] font-medium transition-colors ${
                currentTab === 'admin_dashboard' ? 'text-primary font-bold' : 'text-muted-foreground'
              }`}
            >
              <BarChart3 className="size-5" />
              <span>Impact</span>
            </button>

            <button
              onClick={() => onTabChange('admin_stalls')}
              className={`relative flex flex-col items-center gap-1 py-1 px-3 text-[11px] font-medium transition-colors ${
                currentTab === 'admin_stalls' ? 'text-primary font-bold' : 'text-muted-foreground'
              }`}
            >
              <ShieldAlert className="size-5" />
              <span>Approvals</span>
              {pendingApprovalsCount > 0 && (
                <span className="absolute -top-0.5 right-2 size-4 rounded-full bg-amber-500 text-white text-[10px] flex items-center justify-center font-bold">
                  {pendingApprovalsCount}
                </span>
              )}
            </button>
          </>
        )}

        <button
          onClick={() => onTabChange('impact')}
          className={`flex flex-col items-center gap-1 py-1 px-3 text-[11px] font-medium transition-colors ${
            currentTab === 'impact' ? 'text-primary font-bold' : 'text-muted-foreground'
          }`}
        >
          <BarChart3 className="size-5" />
          <span>Tracker</span>
        </button>
      </div>
    </div>
  );
};
