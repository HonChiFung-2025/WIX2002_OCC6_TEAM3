import type React from 'react';
import { useApp } from '@/context/AppContext';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Utensils, RotateCcw, Sparkles, Shield, GraduationCap, Store, LogOut } from 'lucide-react';

interface NavbarProps {
  currentTab: string;
  onTabChange: (tab: string) => void;
}

export const Navbar: React.FC<NavbarProps> = ({ currentTab, onTabChange }) => {
  const { currentUser, impactStats, resetAllData, logout } = useApp();

  const getRoleIcon = () => {
    switch (currentUser.role) {
      case 'student':
        return <GraduationCap className="size-3.5" />;
      case 'stall_owner':
        return <Store className="size-3.5" />;
      case 'admin':
        return <Shield className="size-3.5" />;
    }
  };

  const getRoleBadgeVariant = () => {
    switch (currentUser.role) {
      case 'student':
        return 'secondary';
      case 'stall_owner':
        return 'outline';
      case 'admin':
        return 'default';
    }
  };

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-border/80 bg-background/95 backdrop-blur-md">
        <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between gap-3">
          {/* Brand Logo & UM Tag */}
          <div className="flex items-center gap-3 cursor-pointer" onClick={() => onTabChange('browse')}>
            <div className="size-10 rounded-xl bg-gradient-to-br from-emerald-500 to-green-600 flex items-center justify-center text-white shadow-md shadow-emerald-500/20">
              <Utensils className="size-5" />
            </div>
            <div className="flex flex-col">
              <div className="flex items-center gap-1.5">
                <span className="font-extrabold text-lg tracking-tight bg-gradient-to-r from-emerald-600 to-teal-600 bg-clip-text text-transparent">
                  CampusBite
                </span>
                <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
                  UM ZWC
                </span>
              </div>
              <span className="text-[10px] text-muted-foreground font-medium hidden sm:inline-block">
                Universiti Malaya Food Rescue Platform
              </span>
            </div>
          </div>

          {/* Desktop Navigation Tabs */}
          <nav className="hidden md:flex items-center gap-1 bg-muted/60 p-1 rounded-xl">
            {currentUser.role === 'student' && (
              <>
                <button
                  onClick={() => onTabChange('browse')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                    currentTab === 'browse' ? 'bg-background text-foreground shadow-xs' : 'text-muted-foreground hover:text-foreground'
                  }`}
                >
                  Browse Surplus Meals
                </button>
                <button
                  onClick={() => onTabChange('reservations')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                    currentTab === 'reservations' ? 'bg-background text-foreground shadow-xs' : 'text-muted-foreground hover:text-foreground'
                  }`}
                >
                  My Reservations
                </button>
              </>
            )}

            {currentUser.role === 'stall_owner' && (
              <>
                <button
                  onClick={() => onTabChange('stall_dashboard')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                    currentTab === 'stall_dashboard' ? 'bg-background text-foreground shadow-xs' : 'text-muted-foreground hover:text-foreground'
                  }`}
                >
                  Stall Dashboard
                </button>
                <button
                  onClick={() => onTabChange('post_meal')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                    currentTab === 'post_meal' ? 'bg-background text-foreground shadow-xs' : 'text-muted-foreground hover:text-foreground'
                  }`}
                >
                  Post Leftovers
                </button>
                <button
                  onClick={() => onTabChange('confirm_pickup')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                    currentTab === 'confirm_pickup' ? 'bg-background text-foreground shadow-xs' : 'text-muted-foreground hover:text-foreground'
                  }`}
                >
                  Verify Pickup
                </button>
              </>
            )}

            {currentUser.role === 'admin' && (
              <>
                <button
                  onClick={() => onTabChange('admin_dashboard')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                    currentTab === 'admin_dashboard' ? 'bg-background text-foreground shadow-xs' : 'text-muted-foreground hover:text-foreground'
                  }`}
                >
                  Admin Impact & CSV
                </button>
                <button
                  onClick={() => onTabChange('admin_stalls')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                    currentTab === 'admin_stalls' ? 'bg-background text-foreground shadow-xs' : 'text-muted-foreground hover:text-foreground'
                  }`}
                >
                  Approve Stalls
                </button>
              </>
            )}

            <button
              onClick={() => onTabChange('impact')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                currentTab === 'impact' ? 'bg-background text-foreground shadow-xs' : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              Live Impact Tracker
            </button>
          </nav>

          {/* Quick Stats & Active Persona Widget */}
          <div className="flex items-center gap-2">
            {/* Quick Impact Highlight Pill */}
            <div
              onClick={() => onTabChange('impact')}
              className="hidden lg:flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 dark:bg-emerald-950/50 dark:border-emerald-800 dark:text-emerald-300 text-xs font-medium cursor-pointer hover:bg-emerald-100 transition-colors"
              title="Total meals rescued to date across UM campus"
            >
              <Sparkles className="size-3.5 text-emerald-600" />
              <span>
                <strong>{impactStats.mealsRescued}</strong> meals rescued
              </span>
            </div>

            {/* Persona Card / Role Switch Trigger */}
            <div className="flex items-center gap-2 rounded-lg border border-border px-2 py-1.5 sm:px-3">
              <Avatar className="size-6">
                <AvatarImage src={currentUser.avatar} alt={currentUser.name} />
                <AvatarFallback>{currentUser.name[0]}</AvatarFallback>
              </Avatar>
              <div className="hidden sm:flex flex-col text-left leading-none">
                <span className="font-semibold text-xs truncate max-w-[120px]">{currentUser.name}</span>
                <span className="text-[10px] text-muted-foreground capitalize flex items-center gap-1">
                  {getRoleIcon()}
                  {currentUser.role.replace('_', ' ')}
                </span>
              </div>
              <Badge variant={getRoleBadgeVariant()} className="text-[10px] h-4 px-1 capitalize sm:hidden">
                {currentUser.role.slice(0, 4)}
              </Badge>
            </div>

            <Button
              variant="outline"
              size="sm"
              onClick={logout}
              aria-label="Log out"
              className="gap-1.5 px-2 sm:px-3"
            >
              <LogOut className="size-3.5" data-icon="inline-start" />
              <span className="hidden sm:inline">Log out</span>
            </Button>

            {/* Reset data button for demo convenience */}
            <Button
              variant="ghost"
              size="icon-sm"
              onClick={resetAllData}
              title="Reset demo data to default initial state"
              aria-label="Reset demo data"
              className="text-muted-foreground hover:text-foreground"
            >
              <RotateCcw className="size-3.5" />
            </Button>
          </div>
        </div>
      </header>

    </>
  );
};
