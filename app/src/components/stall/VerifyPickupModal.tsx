import React, { useState } from 'react';
import { useApp } from '@/context/AppContext';
import type { Reservation } from '@/types';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { CheckSquare, AlertTriangle, CheckCircle2, User, Sparkles, DollarSign, QrCode } from 'lucide-react';

interface VerifyPickupModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  prefilledCode?: string;
}

export const VerifyPickupModal: React.FC<VerifyPickupModalProps> = ({
  open,
  onOpenChange,
  prefilledCode = '',
}) => {
  const { confirmPickup, reservations, currentUser, stalls } = useApp();
  const [codeInput, setCodeInput] = useState(prefilledCode);
  const [errorMsg, setErrorMsg] = useState('');
  const [verifiedReservation, setVerifiedReservation] = useState<Reservation | null>(null);

  const ownerStall = stalls.find((s) => s.id === currentUser.stallId || s.ownerId === currentUser.id);

  // Filter pending reservations for this stall
  const pendingForThisStall = reservations.filter(
    (r) => r.status === 'reserved' && (!ownerStall || r.stallId === ownerStall.id)
  );

  const handleVerify = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setErrorMsg('');
    setVerifiedReservation(null);

    const result = confirmPickup(codeInput);
    if (result.success && result.reservation) {
      setVerifiedReservation(result.reservation);
      setCodeInput('');
    } else {
      setErrorMsg(result.message);
    }
  };

  const handleSelectQuickCode = (code: string) => {
    setCodeInput(code);
    setErrorMsg('');
  };

  const handleClose = () => {
    setVerifiedReservation(null);
    setErrorMsg('');
    setCodeInput('');
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="max-w-md p-6">
        <DialogHeader className="gap-1.5">
          <DialogTitle className="text-xl font-bold flex items-center gap-2">
            <CheckSquare className="size-5 text-emerald-600" />
            <span>Verify Student Pickup Code</span>
          </DialogTitle>
          <DialogDescription className="text-xs text-muted-foreground">
            Type or scan the student's single-use verification code (e.g. CB-8821) and collect payment on-site.
          </DialogDescription>
        </DialogHeader>

        {!verifiedReservation ? (
          <div className="flex flex-col gap-4 mt-2">
            <form onSubmit={handleVerify} className="flex flex-col gap-3">
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-foreground">Single-Use Code / QR Data</label>
                <div className="flex gap-2">
                  <Input
                    placeholder="Enter code (e.g. CB-8821)"
                    value={codeInput}
                    onChange={(e) => setCodeInput(e.target.value.toUpperCase())}
                    className="font-mono text-base uppercase tracking-wider"
                    autoFocus
                    required
                  />
                  <Button type="submit" className="font-bold shrink-0">
                    Verify Code
                  </Button>
                </div>
              </div>

              {errorMsg && (
                <div className="p-3 rounded-lg bg-destructive/10 text-destructive text-xs font-medium flex items-center gap-2">
                  <AlertTriangle className="size-4 shrink-0" />
                  <span>{errorMsg}</span>
                </div>
              )}
            </form>

            {/* Quick Pending Pickups List for Easy 1-Tap Verification */}
            {pendingForThisStall.length > 0 && (
              <div className="flex flex-col gap-2 pt-2 border-t">
                <span className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                  Today's Pending Pickups Queue ({pendingForThisStall.length}):
                </span>
                <div className="flex flex-col gap-2 max-h-48 overflow-y-auto pr-1">
                  {pendingForThisStall.map((res) => (
                    <div
                      key={res.id}
                      onClick={() => handleSelectQuickCode(res.code)}
                      className={`p-2.5 rounded-xl border text-xs flex items-center justify-between cursor-pointer transition-all ${
                        codeInput === res.code
                          ? 'border-primary bg-primary/10 ring-1 ring-primary/40'
                          : 'bg-card hover:bg-muted'
                      }`}
                    >
                      <div className="flex flex-col truncate">
                        <span className="font-bold text-foreground truncate">{res.item}</span>
                        <span className="text-[11px] text-muted-foreground flex items-center gap-1">
                          <User className="size-3" />
                          {res.studentName} ({res.quantity}x)
                        </span>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <span className="font-mono font-bold text-primary px-2 py-0.5 rounded-md bg-muted">
                          {res.code}
                        </span>
                        <span className="font-semibold text-emerald-600">RM {res.totalPrice.toFixed(2)}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        ) : (
          // Verified Result Screen
          <div className="flex flex-col items-center text-center gap-4 animate-in zoom-in-95 duration-200">
            <div className="size-14 rounded-full bg-emerald-100 text-emerald-600 dark:bg-emerald-950 flex items-center justify-center">
              <CheckCircle2 className="size-8" />
            </div>

            <DialogHeader className="gap-1 items-center">
              <DialogTitle className="text-xl font-extrabold text-foreground">
                Pickup Verified & Confirmed!
              </DialogTitle>
              <DialogDescription className="text-xs text-muted-foreground">
                1 surplus meal saved from waste! Inventory and impact records updated.
              </DialogDescription>
            </DialogHeader>

            <div className="w-full p-4 rounded-2xl bg-muted/70 border flex flex-col gap-2.5 text-left text-xs">
              <div className="flex justify-between items-center pb-2 border-b">
                <span className="text-muted-foreground">Customer:</span>
                <span className="font-bold text-foreground">{verifiedReservation.studentName}</span>
              </div>
              <div className="flex justify-between items-center pb-2 border-b">
                <span className="text-muted-foreground">Item Claimed:</span>
                <span className="font-semibold text-foreground">{verifiedReservation.item}</span>
              </div>
              <div className="flex justify-between items-center pb-2 border-b">
                <span className="text-muted-foreground">Quantity:</span>
                <span className="font-bold text-foreground">{verifiedReservation.quantity} order(s)</span>
              </div>
              <div className="flex justify-between items-baseline pt-1">
                <span className="text-sm font-bold text-foreground">Collect Cash or DuitNow:</span>
                <span className="text-xl font-black text-emerald-600">
                  RM {verifiedReservation.totalPrice.toFixed(2)}
                </span>
              </div>
            </div>

            <div className="flex gap-2 w-full">
              <Button
                variant="outline"
                className="flex-1"
                onClick={() => setVerifiedReservation(null)}
              >
                Verify Another
              </Button>
              <Button className="flex-1 font-bold" onClick={handleClose}>
                Done
              </Button>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
};
