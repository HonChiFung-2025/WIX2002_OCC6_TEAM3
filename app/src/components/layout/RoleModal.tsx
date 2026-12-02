import React, { useState } from 'react';
import { useApp, isValidUmEmail } from '@/context/AppContext';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { GraduationCap, Store, ShieldCheck, ArrowRight, AlertTriangle } from 'lucide-react';
import type { UserRole } from '@/types';

interface RoleModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export const RoleModal: React.FC<RoleModalProps> = ({ open, onOpenChange }) => {
  const { currentUser, users, switchUser, loginAsRole } = useApp();
  const [activeTab, setActiveTab] = useState<'switch' | 'custom'>('switch');
  const [selectedRole, setSelectedRole] = useState<UserRole>('student');
  const [customName, setCustomName] = useState('');
  const [customEmail, setCustomEmail] = useState('');
  const [stallName, setStallName] = useState('');
  const [stallLocation, setStallLocation] = useState('');
  const [stallClosingTime, setStallClosingTime] = useState('20:30');
  const [pickupInstructions, setPickupInstructions] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const handleCustomLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (selectedRole === 'student' && !isValidUmEmail(customEmail)) {
      setErrorMsg('Students must sign in with a valid UM email (@siswa.um.edu.my or @um.edu.my).');
      return;
    }

    const res = loginAsRole(
      selectedRole,
      customEmail,
      customName,
      selectedRole === 'stall_owner'
        ? {
            name: stallName.trim() || `${customName.trim()} Stall`,
            location: stallLocation.trim() || 'UM Central Cafeteria',
            building: stallLocation.trim() || 'UM Campus',
            closingTime: stallClosingTime || '20:30',
            pickupInstructions:
              pickupInstructions.trim() || 'Show your CampusBite code/QR at counter and pay via cash or DuitNow QR.',
            category: 'Cafeteria Surplus',
            contactNumber: '+60 12-345 6789',
          }
        : undefined
    );

    if (!res.success) {
      setErrorMsg(res.message);
      return;
    }

    setCustomName('');
    setCustomEmail('');
    setStallName('');
    setStallLocation('');
    setPickupInstructions('');
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md p-6">
        <DialogHeader className="gap-1.5">
          <DialogTitle className="text-xl font-bold flex items-center gap-2">
            <span>Choose Your Campus Role</span>
          </DialogTitle>
          <DialogDescription className="text-xs text-muted-foreground">
            Sign in as a UM Student, Stall Owner, or Campus Admin.
          </DialogDescription>
        </DialogHeader>

        <div className="flex gap-2 p-1 bg-muted rounded-lg text-xs font-medium">
          <button
            type="button"
            onClick={() => {
              setActiveTab('switch');
              setErrorMsg('');
            }}
            className={`flex-1 py-1.5 rounded-md transition-all ${
              activeTab === 'switch' ? 'bg-background shadow-xs font-semibold text-foreground' : 'text-muted-foreground'
            }`}
          >
            Pre-configured Personas
          </button>
          <button
            type="button"
            onClick={() => {
              setActiveTab('custom');
              setErrorMsg('');
            }}
            className={`flex-1 py-1.5 rounded-md transition-all ${
              activeTab === 'custom' ? 'bg-background shadow-xs font-semibold text-foreground' : 'text-muted-foreground'
            }`}
          >
            Custom Sign In / Onboard
          </button>
        </div>

        {activeTab === 'switch' ? (
          <div className="flex flex-col gap-2.5 max-h-[60vh] overflow-y-auto pr-1">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground px-1">
              Select Demo User:
            </div>
            {users.map((user) => {
              const isSelected = user.id === currentUser.id;
              const Icon =
                user.role === 'student' ? GraduationCap : user.role === 'stall_owner' ? Store : ShieldCheck;

              return (
                <Card
                  key={user.id}
                  onClick={() => {
                    switchUser(user.id);
                    onOpenChange(false);
                  }}
                  className={`cursor-pointer transition-all border p-3 flex flex-row items-center gap-3 hover:border-primary/50 hover:bg-muted/40 ${
                    isSelected ? 'border-primary bg-primary/5 ring-1 ring-primary/40' : 'bg-card'
                  }`}
                >
                  <div
                    className={`size-10 rounded-full flex items-center justify-center shrink-0 ${
                      user.role === 'student'
                        ? 'bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300'
                        : user.role === 'stall_owner'
                        ? 'bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300'
                        : 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300'
                    }`}
                  >
                    <Icon className="size-5" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-sm truncate">{user.name}</span>
                      {isSelected && (
                        <Badge variant="default" className="text-[10px] h-4 px-1.5 bg-primary text-primary-foreground">
                          Active
                        </Badge>
                      )}
                    </div>
                    <div className="text-xs text-muted-foreground truncate">{user.email}</div>
                  </div>
                  <Badge variant="outline" className="capitalize text-[11px] shrink-0">
                    {user.role.replace('_', ' ')}
                  </Badge>
                </Card>
              );
            })}
          </div>
        ) : (
          <form onSubmit={handleCustomLogin} className="flex flex-col gap-3.5">
            <div className="flex flex-col gap-2">
              <label className="text-xs font-semibold text-muted-foreground">Select Role</label>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { role: 'student' as UserRole, label: 'Student', icon: GraduationCap },
                  { role: 'stall_owner' as UserRole, label: 'Stall Owner', icon: Store },
                  { role: 'admin' as UserRole, label: 'Admin', icon: ShieldCheck },
                ].map((item) => {
                  const Icon = item.icon;
                  const isCur = selectedRole === item.role;
                  return (
                    <button
                      key={item.role}
                      type="button"
                      onClick={() => {
                        setSelectedRole(item.role);
                        setErrorMsg('');
                      }}
                      className={`flex flex-col items-center gap-1.5 p-3 rounded-lg border text-xs transition-all ${
                        isCur
                          ? 'border-primary bg-primary/10 text-primary font-bold'
                          : 'border-border bg-card text-muted-foreground hover:bg-muted'
                      }`}
                    >
                      <Icon className="size-5" />
                      <span>{item.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold text-muted-foreground">Full Name *</label>
              <Input
                placeholder="e.g. Ahmad bin Zulkifli"
                value={customName}
                onChange={(e) => setCustomName(e.target.value)}
                required
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold text-muted-foreground">
                Email Address * {selectedRole === 'student' && '(UM email required: @siswa.um.edu.my)'}
              </label>
              <Input
                type="email"
                placeholder={selectedRole === 'student' ? '2500xxxx@siswa.um.edu.my' : 'owner@um.edu.my'}
                value={customEmail}
                onChange={(e) => setCustomEmail(e.target.value)}
                required
              />
            </div>

            {selectedRole === 'stall_owner' && (
              <div className="flex flex-col gap-3 p-3 rounded-xl border bg-muted/40">
                <div className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                  Stall Onboarding Details
                </div>
                <div className="flex flex-col gap-1">
                  <label className="text-xs font-semibold text-foreground">Stall Name *</label>
                  <Input
                    placeholder="e.g. Makcik Kiah Nasi Lemak"
                    value={stallName}
                    onChange={(e) => setStallName(e.target.value)}
                    required
                  />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div className="flex flex-col gap-1">
                    <label className="text-xs font-semibold text-foreground">Location *</label>
                    <Input
                      placeholder="e.g. KK10 Food Court"
                      value={stallLocation}
                      onChange={(e) => setStallLocation(e.target.value)}
                      required
                    />
                  </div>
                  <div className="flex flex-col gap-1">
                    <label className="text-xs font-semibold text-foreground">Closing Time *</label>
                    <Input
                      type="time"
                      value={stallClosingTime}
                      onChange={(e) => setStallClosingTime(e.target.value)}
                      required
                    />
                  </div>
                </div>
                <div className="flex flex-col gap-1">
                  <label className="text-xs font-semibold text-foreground">Pickup Instructions *</label>
                  <Textarea
                    placeholder="e.g. Counter 2, pay via cash or DuitNow QR."
                    value={pickupInstructions}
                    onChange={(e) => setPickupInstructions(e.target.value)}
                    rows={2}
                    required
                  />
                </div>
              </div>
            )}

            {errorMsg && (
              <div className="p-2.5 rounded-lg bg-destructive/10 text-destructive text-xs font-medium flex items-center gap-2">
                <AlertTriangle className="size-4 shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}

            <Button type="submit" className="w-full mt-1 font-bold">
              {selectedRole === 'stall_owner' ? 'Register Stall & Sign In' : 'Sign In to CampusBite'}
              <ArrowRight className="size-4" data-icon="inline-end" />
            </Button>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
};
