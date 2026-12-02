import React, { useState, useEffect } from 'react';
import { useApp } from '@/context/AppContext';
import type { Stall } from '@/types';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Store } from 'lucide-react';

interface StallProfileModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  stall?: Stall;
}

export const StallProfileModal: React.FC<StallProfileModalProps> = ({ open, onOpenChange, stall }) => {
  const { updateStallProfile, createStallProfile } = useApp();

  const [name, setName] = useState(stall?.name || '');
  const [location, setLocation] = useState(stall?.location || '');
  const [building, setBuilding] = useState(stall?.building || '');
  const [closingTime, setClosingTime] = useState(stall?.closingTime || '20:30');
  const [category, setCategory] = useState(stall?.category || 'Mixed Rice & Local');
  const [contactNumber, setContactNumber] = useState(stall?.contactNumber || '');
  const [pickupInstructions, setPickupInstructions] = useState(stall?.pickupInstructions || '');

  useEffect(() => {
    if (open) {
      setName(stall?.name || '');
      setLocation(stall?.location || '');
      setBuilding(stall?.building || '');
      setClosingTime(stall?.closingTime || '20:30');
      setCategory(stall?.category || 'Mixed Rice & Local');
      setContactNumber(stall?.contactNumber || '');
      setPickupInstructions(stall?.pickupInstructions || '');
    }
  }, [open, stall]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !location.trim()) return;

    if (stall) {
      updateStallProfile(stall.id, {
        name: name.trim(),
        location: location.trim(),
        building: building.trim() || location.trim(),
        closingTime,
        category: category.trim(),
        contactNumber: contactNumber.trim(),
        pickupInstructions: pickupInstructions.trim(),
      });
    } else {
      createStallProfile({
        name: name.trim(),
        location: location.trim(),
        building: building.trim() || location.trim(),
        closingTime,
        category: category.trim(),
        contactNumber: contactNumber.trim(),
        pickupInstructions: pickupInstructions.trim(),
      });
    }
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg p-5 sm:p-6">
        <DialogHeader className="gap-1.5">
          <DialogTitle className="text-lg font-bold flex items-center gap-2">
            <Store className="size-5 text-primary" />
            <span>{stall ? 'Edit Stall Profile' : 'Complete Stall Onboarding'}</span>
          </DialogTitle>
          <DialogDescription className="text-xs text-muted-foreground">
            Update your cafeteria stall location, closing time, and pickup instructions for UM students.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="flex flex-col gap-3.5 mt-1">
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold text-foreground">Stall Name *</label>
            <Input
              placeholder="e.g. Kak Noor Lauk Melayu & Nasi Campur"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold text-foreground">Building / College *</label>
              <Input
                placeholder="e.g. KK12 Residential College"
                value={building}
                onChange={(e) => setBuilding(e.target.value)}
                required
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold text-foreground">Category</label>
              <Input
                placeholder="e.g. Malay / Nasi Campur"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
              />
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold text-foreground">Exact Counter / Pickup Location *</label>
            <Input
              placeholder="e.g. KK12 Cafeteria, Counter 3"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              required
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold text-foreground">Closing Time *</label>
              <Input
                type="time"
                value={closingTime}
                onChange={(e) => setClosingTime(e.target.value)}
                required
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold text-foreground">Contact Phone</label>
              <Input
                placeholder="+60 12-345 6789"
                value={contactNumber}
                onChange={(e) => setContactNumber(e.target.value)}
              />
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold text-foreground">Pickup Instructions *</label>
            <Textarea
              placeholder="e.g. Show CampusBite QR/code at Counter 3. Pay by Cash or DuitNow QR."
              value={pickupInstructions}
              onChange={(e) => setPickupInstructions(e.target.value)}
              rows={2}
              required
            />
          </div>

          <div className="flex gap-2 pt-2">
            <Button type="button" variant="outline" className="flex-1" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" className="flex-[2] font-bold">
              {stall ? 'Save Profile Changes' : 'Submit Stall Profile'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};
