import React, { useState } from 'react';
import { useApp } from '@/context/AppContext';
import type { Listing } from '@/types';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { CountdownTimer } from '../common/CountdownTimer';
import { PostMealModal } from './PostMealModal';
import { VerifyPickupModal } from './VerifyPickupModal';
import { StallProfileModal } from './StallProfileModal';
import {
  PlusCircle,
  CheckSquare,
  Sparkles,
  Clock,
  MapPin,
  AlertCircle,
  RotateCcw,
  Star,
  CheckCircle2,
  DollarSign,
  Package,
  Pencil,
  Ban,
  Settings,
  Scale,
  Target,
} from 'lucide-react';

export const StallDashboard: React.FC = () => {
  const { stalls, listings, reservations, currentUser, repostListing, cancelListing } = useApp();
  const [postModalOpen, setPostModalOpen] = useState(false);
  const [editingListing, setEditingListing] = useState<Listing | null>(null);
  const [verifyModalOpen, setVerifyModalOpen] = useState(false);
  const [editProfileOpen, setEditProfileOpen] = useState(false);

  const currentStall = stalls.find((s) => s.id === currentUser.stallId || s.ownerId === currentUser.id) || stalls[0];

  const stallListings = listings.filter((l) => l.stallId === currentStall.id);
  const stallReservations = reservations.filter((r) => r.stallId === currentStall.id);

  const pickedUpReservations = stallReservations.filter((r) => r.status === 'picked_up');
  const pendingReservations = stallReservations.filter((r) => r.status === 'reserved');
  const validReservations = stallReservations.filter((r) => r.status !== 'cancelled');

  const totalMealsRescued = pickedUpReservations.reduce((sum, r) => sum + r.quantity, 0);
  const totalRevenueCollected = pickedUpReservations.reduce((sum, r) => sum + r.totalPrice, 0);

  const stallWasteDivertedKg = +(totalMealsRescued * 0.4).toFixed(1);
  const stallClaimRate =
    validReservations.length > 0
      ? Math.round((pickedUpReservations.length / validReservations.length) * 100)
      : 100;

  let stallStudentSavings = 0;
  pickedUpReservations.forEach((r) => {
    const item = listings.find((l) => l.id === r.listingId);
    const orig = item ? item.originalPrice : r.unitPrice * 2.2;
    stallStudentSavings += Math.max(0, orig - r.unitPrice) * r.quantity;
  });

  const activeListings = stallListings.filter((l) => l.status === 'active');
  const previousListingsForRepost = stallListings.slice(0, 3);

  const handleOpenNewListing = () => {
    setEditingListing(null);
    setPostModalOpen(true);
  };

  const handleOpenEditListing = (listing: Listing) => {
    setEditingListing(listing);
    setPostModalOpen(true);
  };

  return (
    <div className="flex flex-col gap-6 pb-20">
      {/* Stall Header Banner */}
      <div className="p-6 rounded-2xl bg-gradient-to-r from-card via-card to-muted border shadow-xs flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div className="flex items-center gap-4">
          <div className="size-16 rounded-2xl overflow-hidden border shadow-xs shrink-0">
            <img src={currentStall.avatar} alt={currentStall.name} className="w-full h-full object-cover" />
          </div>
          <div className="flex flex-col gap-1">
            <div className="flex items-center gap-2 flex-wrap">
              <h1 className="text-xl sm:text-2xl font-black text-foreground">{currentStall.name}</h1>
              {currentStall.approved ? (
                <Badge variant="default" className="bg-emerald-600 text-white font-semibold">
                  <CheckCircle2 className="size-3" data-icon="inline-start" />
                  Verified Stall
                </Badge>
              ) : (
                <Badge variant="destructive">Pending Admin Approval</Badge>
              )}
            </div>
            <div className="flex items-center gap-1.5 text-xs text-muted-foreground flex-wrap">
              <MapPin className="size-3.5 text-primary" />
              <span>{currentStall.location}</span>
              <span>•</span>
              <Clock className="size-3.5" />
              <span>Closing: {currentStall.closingTime}</span>
            </div>
            <p className="text-xs text-muted-foreground/80 mt-0.5">
              Pickup note: {currentStall.pickupInstructions}
            </p>
          </div>
        </div>

        {/* Quick Action Buttons */}
        <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
          <Button
            size="sm"
            variant="ghost"
            onClick={() => setEditProfileOpen(true)}
            className="gap-1.5 text-xs font-semibold"
          >
            <Settings className="size-3.5" data-icon="inline-start" />
            Edit Profile
          </Button>

          <Button
            size="sm"
            onClick={() => setVerifyModalOpen(true)}
            variant="outline"
            className="flex-1 sm:flex-initial gap-1.5 border-emerald-600/40 text-emerald-700 dark:text-emerald-400 font-semibold"
          >
            <CheckSquare className="size-4" data-icon="inline-start" />
            Verify Pickup
          </Button>

          <Button
            size="sm"
            onClick={handleOpenNewListing}
            disabled={!currentStall.approved}
            className="flex-1 sm:flex-initial gap-1.5 bg-primary font-bold text-primary-foreground"
          >
            <PlusCircle className="size-4" data-icon="inline-start" />
            Post Leftovers
          </Button>
        </div>
      </div>

      {/* Approval Status Alert */}
      {!currentStall.approved && (
        <div className="p-4 rounded-xl border border-amber-300 bg-amber-50 dark:bg-amber-950/40 text-amber-900 dark:text-amber-200 text-xs flex items-start gap-3">
          <AlertCircle className="size-5 shrink-0 text-amber-600 mt-0.5" />
          <div className="flex flex-col gap-1">
            <span className="font-bold text-sm">Account Under Review</span>
            <p>
              Your stall profile has been submitted and is awaiting approval by the Campus Admin.
              Switch to the <strong>Admin Persona</strong> in the role switcher to approve this stall immediately.
            </p>
          </div>
        </div>
      )}

      {/* Summary Metrics & Stall Impact */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
        <Card className="p-4 border">
          <div className="flex items-center justify-between text-muted-foreground">
            <span className="text-xs font-semibold">Meals Rescued</span>
            <Sparkles className="size-4 text-emerald-600" />
          </div>
          <div className="text-2xl font-black text-foreground mt-2">{totalMealsRescued}</div>
          <span className="text-[11px] text-muted-foreground">Confirmed pickups</span>
        </Card>

        <Card className="p-4 border">
          <div className="flex items-center justify-between text-muted-foreground">
            <span className="text-xs font-semibold">Stall Revenue</span>
            <DollarSign className="size-4 text-emerald-600" />
          </div>
          <div className="text-2xl font-black text-emerald-600 mt-2">
            RM {totalRevenueCollected.toFixed(2)}
          </div>
          <span className="text-[11px] text-muted-foreground">Cash / QR on-site</span>
        </Card>

        <Card className="p-4 border">
          <div className="flex items-center justify-between text-muted-foreground">
            <span className="text-xs font-semibold">Student Savings</span>
            <DollarSign className="size-4 text-teal-600" />
          </div>
          <div className="text-2xl font-black text-teal-600 mt-2">
            RM {stallStudentSavings.toFixed(2)}
          </div>
          <span className="text-[11px] text-muted-foreground">Total discount value</span>
        </Card>

        <Card className="p-4 border">
          <div className="flex items-center justify-between text-muted-foreground">
            <span className="text-xs font-semibold">Waste Diverted</span>
            <Scale className="size-4 text-teal-600" />
          </div>
          <div className="text-2xl font-black text-foreground mt-2">{stallWasteDivertedKg} kg</div>
          <span className="text-[11px] text-muted-foreground">~0.40 kg per meal</span>
        </Card>

        <Card className="p-4 border">
          <div className="flex items-center justify-between text-muted-foreground">
            <span className="text-xs font-semibold">Claim Rate</span>
            <Target className="size-4 text-blue-600" />
          </div>
          <div className="text-2xl font-black text-blue-600 mt-2">{stallClaimRate}%</div>
          <span className="text-[11px] text-muted-foreground">Active: {activeListings.length} posts</span>
        </Card>

        <Card className="p-4 border">
          <div className="flex items-center justify-between text-muted-foreground">
            <span className="text-xs font-semibold">Pending Pickups</span>
            <Clock className="size-4 text-amber-500" />
          </div>
          <div className="text-2xl font-black text-amber-600 mt-2">{pendingReservations.length}</div>
          <span className="text-[11px] text-muted-foreground">Awaiting verification</span>
        </Card>
      </div>

      {/* "Repost Yesterday's Item" Shortcut Section */}
      {previousListingsForRepost.length > 0 && (
        <Card className="border bg-gradient-to-r from-card to-muted/40">
          <CardHeader className="p-4 pb-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <RotateCcw className="size-4 text-emerald-600" />
                <CardTitle className="text-sm font-bold text-foreground">
                  Quick Repost Shortcut (&lt;30 Seconds)
                </CardTitle>
              </div>
              <Badge variant="outline" className="text-[10px] font-semibold">
                Fast Leftover Relisting
              </Badge>
            </div>
            <p className="text-xs text-muted-foreground mt-0.5">
              Duplicate yesterday's dishes with 1 click to save time during closing clean-up.
            </p>
          </CardHeader>

          <CardContent className="p-4 pt-2">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {previousListingsForRepost.map((prev) => (
                <div
                  key={prev.id}
                  className="p-3 rounded-xl border bg-card flex flex-col justify-between gap-2 shadow-2xs hover:border-primary/40 transition-all"
                >
                  <div className="flex flex-col gap-1">
                    <span className="font-semibold text-xs text-foreground line-clamp-1">{prev.item}</span>
                    <div className="flex items-center gap-1.5 text-xs">
                      <span className="font-bold text-emerald-600">RM {prev.discountedPrice.toFixed(2)}</span>
                      <span className="text-muted-foreground line-through text-[11px]">
                        RM {prev.originalPrice.toFixed(2)}
                      </span>
                    </div>
                  </div>

                  <Button
                    size="sm"
                    variant="secondary"
                    disabled={!currentStall.approved}
                    className="w-full text-xs font-bold gap-1 h-7"
                    onClick={() => repostListing(prev.id, 5, 2.5)}
                  >
                    <RotateCcw className="size-3" data-icon="inline-start" />
                    Repost (Qty: 5)
                  </Button>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* My Listings (Edit or Close) */}
      <div className="flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-foreground flex items-center gap-2">
            <span>My Leftover Listings</span>
            <Badge variant="outline" className="text-xs">
              {stallListings.length} Total
            </Badge>
          </h2>
          <Button
            size="sm"
            onClick={handleOpenNewListing}
            disabled={!currentStall.approved}
            className="text-xs gap-1 font-semibold"
          >
            <PlusCircle className="size-3.5" data-icon="inline-start" />
            Add New Dish
          </Button>
        </div>

        {stallListings.length === 0 ? (
          <div className="p-8 rounded-xl border bg-card text-center flex flex-col items-center gap-2">
            <Package className="size-8 text-muted-foreground" />
            <span className="font-bold text-sm">No dishes posted yet</span>
            <p className="text-xs text-muted-foreground max-w-sm">
              Post today's surplus cafeteria food before closing so hungry students can rescue it!
            </p>
            <Button size="sm" onClick={handleOpenNewListing} disabled={!currentStall.approved} className="mt-2">
              Post First Dish
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {stallListings.map((listing) => {
              const isSoldOut = listing.status === 'sold_out' || listing.quantityLeft === 0;
              const isCancelled = listing.status === 'cancelled';
              const isExpired = listing.status === 'expired';

              return (
                <Card
                  key={listing.id}
                  className={`border overflow-hidden flex flex-col justify-between ${
                    isCancelled || isExpired ? 'opacity-70' : ''
                  }`}
                >
                  <div className="relative aspect-video bg-muted">
                    <img src={listing.photo} alt={listing.item} className="w-full h-full object-cover" />
                    <div className="absolute top-2 left-2">
                      {isCancelled ? (
                        <Badge variant="outline" className="bg-background/90 text-muted-foreground font-semibold">
                          Closed
                        </Badge>
                      ) : isExpired ? (
                        <Badge variant="destructive">Expired</Badge>
                      ) : isSoldOut ? (
                        <Badge variant="destructive">Sold Out</Badge>
                      ) : (
                        <Badge variant="default" className="bg-emerald-600 text-white">
                          Active
                        </Badge>
                      )}
                    </div>
                    <div className="absolute bottom-2 right-2">
                      <CountdownTimer deadline={listing.pickupWindowEnd} />
                    </div>
                  </div>

                  <CardContent className="p-4 flex flex-col gap-2.5">
                    <div>
                      <h3 className="font-bold text-sm text-foreground line-clamp-1">{listing.item}</h3>
                      <p className="text-xs text-muted-foreground line-clamp-1 mt-0.5">{listing.description}</p>
                    </div>

                    <div className="flex items-center justify-between text-xs pt-2 border-t">
                      <span className="font-extrabold text-emerald-600 text-base">
                        RM {listing.discountedPrice.toFixed(2)}
                      </span>
                      <span className="font-medium text-muted-foreground">
                        Claimed: <strong>{listing.quantityTotal - listing.quantityLeft}</strong> / {listing.quantityTotal}
                      </span>
                    </div>

                    <div className="w-full bg-muted rounded-full h-2 overflow-hidden">
                      <div
                        className="bg-emerald-500 h-full rounded-full transition-all"
                        style={{
                          width: `${
                            listing.quantityTotal > 0
                              ? ((listing.quantityTotal - listing.quantityLeft) / listing.quantityTotal) * 100
                              : 0
                          }%`,
                        }}
                      />
                    </div>

                    {!isCancelled && (
                      <div className="flex gap-2 pt-1">
                        <Button
                          size="sm"
                          variant="outline"
                          className="flex-1 text-xs h-7 gap-1"
                          onClick={() => handleOpenEditListing(listing)}
                        >
                          <Pencil className="size-3" data-icon="inline-start" />
                          Edit
                        </Button>
                        <Button
                          size="sm"
                          variant="destructive"
                          className="flex-1 text-xs h-7 gap-1"
                          onClick={() => cancelListing(listing.id)}
                        >
                          <Ban className="size-3" data-icon="inline-start" />
                          Close Listing
                        </Button>
                      </div>
                    )}
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
      </div>

      {/* Customer Reviews & Feedback Received */}
      <div className="flex flex-col gap-3">
        <h2 className="text-lg font-bold text-foreground flex items-center gap-2">
          <span>Student Feedback & Ratings</span>
          <Badge variant="secondary" className="text-xs">
            {pickedUpReservations.filter((r) => r.feedback).length} Verified Reviews
          </Badge>
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {pickedUpReservations
            .filter((r) => r.feedback)
            .map((res) => (
              <div key={res.id} className="p-3.5 rounded-xl border bg-card flex flex-col gap-2 text-xs">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-foreground">{res.studentName}</span>
                  <div className="flex items-center text-amber-500 font-bold">
                    {Array.from({ length: res.feedback!.rating }).map((_, i) => (
                      <Star key={i} className="size-3 fill-current" />
                    ))}
                    <span className="text-foreground ml-1">{res.feedback!.rating}/5</span>
                  </div>
                </div>
                <p className="text-muted-foreground italic">"{res.feedback!.comment}"</p>
                <div className="flex items-center justify-between text-[10px] text-muted-foreground/80 pt-1 border-t">
                  <span>Dish: {res.item}</span>
                  <span>{new Date(res.feedback!.createdAt).toLocaleDateString()}</span>
                </div>
              </div>
            ))}
        </div>
      </div>

      {/* Modals */}
      <PostMealModal
        open={postModalOpen}
        onOpenChange={(open) => {
          setPostModalOpen(open);
          if (!open) setEditingListing(null);
        }}
        editingListing={editingListing}
      />
      <VerifyPickupModal open={verifyModalOpen} onOpenChange={setVerifyModalOpen} />
      <StallProfileModal open={editProfileOpen} onOpenChange={setEditProfileOpen} stall={currentStall} />
    </div>
  );
};
