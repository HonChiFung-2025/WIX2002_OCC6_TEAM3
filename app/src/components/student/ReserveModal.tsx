import React, { useState } from 'react';
import type { Listing, Reservation } from '@/types';
import { useApp } from '@/context/AppContext';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { CountdownTimer } from '../common/CountdownTimer';
import { QRCodeSVG } from 'qrcode.react';
import { MapPin, Clock, AlertTriangle, ShieldCheck, CheckCircle2, Copy, Sparkles, Plus, Minus, ArrowRight } from 'lucide-react';

interface ReserveModalProps {
  listing: Listing;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export const ReserveModal: React.FC<ReserveModalProps> = ({ listing, open, onOpenChange }) => {
  const { currentUser, reserveListing } = useApp();
  const [quantity, setQuantity] = useState(1);
  const [createdReservation, setCreatedReservation] = useState<Reservation | null>(null);
  const [copiedCode, setCopiedCode] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  // Per-student limit is 2 items max per order to prevent hoarding
  const maxAllowed = Math.min(2, listing.quantityLeft);

  const handleIncrement = () => {
    if (quantity < maxAllowed) {
      setQuantity((q) => q + 1);
    }
  };

  const handleDecrement = () => {
    if (quantity > 1) {
      setQuantity((q) => q - 1);
    }
  };

  const handleConfirmReservation = () => {
    setErrorMsg('');
    const res = reserveListing(listing.id, quantity);
    if (res.success && res.reservation) {
      setCreatedReservation(res.reservation);
    } else {
      setErrorMsg(res.message);
    }
  };

  const handleCopyCode = (code: string) => {
    navigator.clipboard.writeText(code);
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 2500);
  };

  const handleClose = () => {
    setCreatedReservation(null);
    setQuantity(1);
    setErrorMsg('');
    onOpenChange(false);
  };

  const totalAmount = (listing.discountedPrice * quantity).toFixed(2);
  const totalSavings = ((listing.originalPrice - listing.discountedPrice) * quantity).toFixed(2);
  const discountPct = Math.round(((listing.originalPrice - listing.discountedPrice) / listing.originalPrice) * 100);

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-md p-5 sm:p-6">
        {!createdReservation ? (
          // Step 1 & 2: Review Item & Pick Quantity (3 taps)
          <div className="flex flex-col gap-3.5">
            <DialogHeader className="gap-1">
              <div className="flex items-center justify-between pr-6">
                <Badge variant="secondary" className="text-emerald-700 bg-emerald-100 dark:bg-emerald-950 font-bold text-[11px]">
                  Quick Reserve · Step 2 of 3
                </Badge>
                <div className="flex items-center gap-1 text-xs text-muted-foreground truncate max-w-[200px]">
                  <MapPin className="size-3 text-primary shrink-0" />
                  <span className="truncate">{listing.stallName}</span>
                </div>
              </div>
              <DialogTitle className="text-base sm:text-lg font-bold leading-tight">
                {listing.item}
              </DialogTitle>
              <DialogDescription className="text-xs text-muted-foreground truncate">
                {listing.stallLocation}
              </DialogDescription>
            </DialogHeader>

            {/* Meal Image with overlays */}
            <div className="relative h-36 sm:h-40 w-full rounded-xl overflow-hidden bg-muted shadow-2xs">
              <img src={listing.photo} alt={listing.item} className="w-full h-full object-cover" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-black/20" />

              {/* Tags overlay */}
              <div className="absolute top-2.5 left-2.5 flex items-center gap-1.5 flex-wrap">
                <Badge variant="default" className="bg-emerald-600 text-white font-bold text-[10px]">
                  {discountPct}% OFF
                </Badge>
                {listing.dietaryTags.map((tag) => (
                  <Badge key={tag} variant="secondary" className="bg-white/90 dark:bg-black/80 backdrop-blur-xs text-[10px] font-semibold">
                    {tag}
                  </Badge>
                ))}
              </div>

              {/* Live countdown timer */}
              <div className="absolute bottom-2.5 right-2.5">
                <CountdownTimer deadline={listing.pickupWindowEnd} />
              </div>
            </div>

            {/* Student Account Verification Notice */}
            <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-muted/60 text-xs">
              <ShieldCheck className="size-4 text-emerald-600 shrink-0" />
              <div className="flex-1 truncate">
                Reserving as: <strong className="text-foreground">{currentUser.name}</strong>{' '}
                <span className="text-muted-foreground">({currentUser.email})</span>
              </div>
            </div>

            {/* Quantity Selector with per-student limit */}
            <div className="flex items-center justify-between p-3 rounded-xl border bg-card shadow-2xs">
              <div className="flex flex-col">
                <span className="text-xs font-semibold text-foreground">Select Quantity</span>
                <span className="text-[11px] text-muted-foreground">
                  Limit 2 per student ({listing.quantityLeft} left in inventory)
                </span>
              </div>

              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="icon-sm"
                  type="button"
                  onClick={handleDecrement}
                  disabled={quantity <= 1}
                  aria-label="Decrease quantity"
                >
                  <Minus className="size-3.5" />
                </Button>
                <span className="font-bold text-base w-7 text-center">{quantity}</span>
                <Button
                  variant="outline"
                  size="icon-sm"
                  type="button"
                  onClick={handleIncrement}
                  disabled={quantity >= maxAllowed}
                  aria-label="Increase quantity"
                >
                  <Plus className="size-3.5" />
                </Button>
              </div>
            </div>

            {/* Price & Savings Summary Box */}
            <div className="flex flex-col gap-1.5 p-3.5 rounded-xl bg-emerald-50/70 dark:bg-emerald-950/30 border border-emerald-200/70 dark:border-emerald-800/60 text-xs">
              <div className="flex justify-between items-center">
                <span className="text-muted-foreground">Discounted Price:</span>
                <div className="flex items-baseline gap-1.5">
                  <span className="font-bold text-foreground">RM {listing.discountedPrice.toFixed(2)}</span>
                  <span className="text-muted-foreground line-through text-[11px]">RM {listing.originalPrice.toFixed(2)}</span>
                </div>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-emerald-700 dark:text-emerald-400 font-semibold">Your Campus Savings:</span>
                <span className="text-emerald-700 dark:text-emerald-400 font-bold">RM {totalSavings} ({discountPct}% OFF)</span>
              </div>
              <div className="h-px bg-emerald-200/80 dark:bg-emerald-800/80 my-0.5" />
              <div className="flex justify-between items-baseline">
                <span className="font-bold text-sm text-foreground">Pay on Pickup:</span>
                <span className="text-xl font-extrabold text-emerald-700 dark:text-emerald-400">
                  RM {totalAmount}
                </span>
              </div>
              <span className="text-[10px] text-muted-foreground">
                *Pay by Cash or DuitNow QR at stall counter. No online payment needed.
              </span>
            </div>

            {errorMsg && (
              <div className="p-2.5 rounded-lg bg-destructive/10 text-destructive text-xs font-medium flex items-center gap-2">
                <AlertTriangle className="size-4 shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}

            {/* Tap 3: Confirm & Reserve Action */}
            <div className="flex gap-2.5 pt-1">
              <Button variant="outline" type="button" className="flex-1 font-medium" onClick={handleClose}>
                Cancel
              </Button>
              <Button
                type="button"
                className="flex-[2] bg-emerald-600 hover:bg-emerald-700 text-white font-bold h-10 shadow-sm"
                onClick={handleConfirmReservation}
              >
                Confirm & Reserve ({quantity})
                <ArrowRight className="size-4" data-icon="inline-end" />
              </Button>
            </div>
          </div>
        ) : (
          // Step 3: Instant Confirmation with Single-use Pickup Code & QR Code!
          <div className="flex flex-col items-center text-center gap-3.5 animate-in zoom-in-95 duration-200">
            <div className="size-12 rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-600 flex items-center justify-center">
              <CheckCircle2 className="size-7" />
            </div>

            <DialogHeader className="gap-1 items-center text-center">
              <DialogTitle className="text-xl font-extrabold text-foreground">
                Meal Rescued Successfully!
              </DialogTitle>
              <DialogDescription className="text-xs text-muted-foreground max-w-xs">
                Show this single-use code at {listing.stallName} to collect your meal.
              </DialogDescription>
            </DialogHeader>

            {/* Prominent Verification Code Box */}
            <div className="w-full flex flex-col items-center gap-2.5 p-4 rounded-2xl bg-muted/60 border border-border">
              <span className="text-[11px] uppercase tracking-wider font-bold text-muted-foreground">
                Your Single-Use Pickup Code
              </span>

              <div className="flex items-center gap-2">
                <span className="font-mono text-2xl sm:text-3xl font-black tracking-widest text-primary">
                  {createdReservation.code}
                </span>
                <Button
                  variant="ghost"
                  size="icon-sm"
                  onClick={() => handleCopyCode(createdReservation.code)}
                  title="Copy pickup code"
                >
                  <Copy className="size-4 text-muted-foreground" />
                </Button>
              </div>
              {copiedCode && <span className="text-[11px] text-emerald-600 font-semibold">Copied to clipboard!</span>}

              {/* Scannable QR Code */}
              <div className="p-3 bg-white rounded-xl shadow-xs border border-border">
                <QRCodeSVG
                  value={`CAMPUSBITE:${createdReservation.code}:${createdReservation.id}`}
                  size={130}
                  level="M"
                  includeMargin={false}
                />
              </div>

              <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                <Clock className="size-3.5 text-primary" />
                <span>Pickup window deadline:</span>
                <CountdownTimer deadline={createdReservation.pickupDeadline} compact />
              </div>
            </div>

            {/* Next Steps Card */}
            <div className="w-full p-3 rounded-xl bg-card border text-left text-xs flex flex-col gap-1">
              <span className="font-bold text-foreground">Pickup Instructions:</span>
              <p className="text-muted-foreground leading-relaxed">
                1. Head to <strong>{createdReservation.stallLocation}</strong>.
                <br />
                2. Show this code or QR to the operator.
                <br />
                3. Pay <strong>RM {createdReservation.totalPrice.toFixed(2)}</strong> via Cash or DuitNow QR.
              </p>
            </div>

            <Button className="w-full font-bold h-10" onClick={handleClose}>
              View in My Reservations
            </Button>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
};
