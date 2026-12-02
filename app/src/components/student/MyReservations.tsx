import React, { useState } from 'react';
import { useApp } from '@/context/AppContext';
import type { Reservation } from '@/types';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { CountdownTimer } from '../common/CountdownTimer';
import { FeedbackModal } from './FeedbackModal';
import { QRCodeSVG } from 'qrcode.react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import {
  ShoppingBag,
  QrCode,
  MapPin,
  Clock,
  CheckCircle2,
  XCircle,
  AlertCircle,
  Star,
  Copy,
  Check,
  RotateCcw,
} from 'lucide-react';

export const MyReservations: React.FC<{ onBrowseClick: () => void }> = ({ onBrowseClick }) => {
  const { reservations, currentUser, cancelReservation } = useApp();
  const [activeTab, setActiveTab] = useState<'active' | 'history'>('active');
  const [qrModalReservation, setQrModalReservation] = useState<Reservation | null>(null);
  const [feedbackReservation, setFeedbackReservation] = useState<Reservation | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const studentReservations = reservations.filter((r) => r.studentId === currentUser.id);

  const activeReservations = studentReservations.filter((r) => r.status === 'reserved');
  const pastReservations = studentReservations.filter((r) => r.status !== 'reserved');

  const displayedReservations = activeTab === 'active' ? activeReservations : pastReservations;

  const handleCopyCode = (code: string, id: string) => {
    navigator.clipboard.writeText(code);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const getStatusBadge = (status: Reservation['status']) => {
    switch (status) {
      case 'reserved':
        return (
          <Badge variant="default" className="bg-primary text-primary-foreground font-semibold">
            Ready for Pickup
          </Badge>
        );
      case 'picked_up':
        return (
          <Badge variant="secondary" className="bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300 font-semibold">
            <CheckCircle2 className="size-3" data-icon="inline-start" />
            Rescued & Paid
          </Badge>
        );
      case 'cancelled':
        return (
          <Badge variant="outline" className="text-muted-foreground font-medium">
            <RotateCcw className="size-3" data-icon="inline-start" />
            Cancelled
          </Badge>
        );
      case 'expired':
        return (
          <Badge variant="destructive" className="font-medium">
            <AlertCircle className="size-3" data-icon="inline-start" />
            Expired (Unclaimed)
          </Badge>
        );
    }
  };

  return (
    <div className="flex flex-col gap-6 pb-20">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground flex items-center gap-2">
            <ShoppingBag className="size-6 text-primary" />
            <span>My Meal Reservations</span>
          </h1>
          <p className="text-xs text-muted-foreground mt-0.5">
            Present your single-use verification code or QR at the stall counter and pay on pickup.
          </p>
        </div>

        {/* Tab switch */}
        <div className="flex p-1 bg-muted rounded-xl text-xs font-semibold">
          <button
            onClick={() => setActiveTab('active')}
            className={`px-3 py-1.5 rounded-lg transition-all ${
              activeTab === 'active'
                ? 'bg-background text-foreground shadow-xs'
                : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            Active Orders ({activeReservations.length})
          </button>
          <button
            onClick={() => setActiveTab('history')}
            className={`px-3 py-1.5 rounded-lg transition-all ${
              activeTab === 'history'
                ? 'bg-background text-foreground shadow-xs'
                : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            History & Feedback ({pastReservations.length})
          </button>
        </div>
      </div>

      {/* Reservation List */}
      {displayedReservations.length === 0 ? (
        <div className="flex flex-col items-center justify-center p-12 text-center border rounded-2xl bg-card">
          <div className="size-16 rounded-full bg-muted flex items-center justify-center mb-3 text-muted-foreground">
            <ShoppingBag className="size-8" />
          </div>
          <h3 className="font-bold text-lg">
            {activeTab === 'active' ? 'No active meal reservations' : 'No past reservations yet'}
          </h3>
          <p className="text-xs text-muted-foreground max-w-sm mt-1 mb-4">
            {activeTab === 'active'
              ? 'Find affordable surplus meals from UM cafeterias and rescue food from being wasted!'
              : 'Once you collect and pay for your reserved meals, your history will appear here.'}
          </p>
          <Button size="sm" onClick={onBrowseClick}>
            Browse Surplus Meals Now
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {displayedReservations.map((res) => {
            const isActive = res.status === 'reserved';

            return (
              <Card
                key={res.id}
                className={`border overflow-hidden flex flex-col justify-between ${
                  isActive ? 'border-primary/40 shadow-sm' : 'bg-card/70'
                }`}
              >
                <CardHeader className="p-4 pb-2">
                  <div className="flex items-center justify-between gap-2">
                    {getStatusBadge(res.status)}
                    {isActive && <CountdownTimer deadline={res.pickupDeadline} />}
                  </div>
                  <CardTitle className="text-base font-bold text-foreground mt-2 leading-tight">
                    {res.item}
                  </CardTitle>
                  <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                    <MapPin className="size-3.5 text-primary shrink-0" />
                    <span className="font-medium text-foreground">{res.stallName}</span>
                    <span>•</span>
                    <span className="truncate">{res.stallLocation}</span>
                  </div>
                </CardHeader>

                <CardContent className="p-4 pt-2 flex flex-col gap-3">
                  {/* Verification Code Box */}
                  {isActive ? (
                    <div className="flex items-center justify-between p-3 rounded-xl bg-primary/5 border border-primary/20">
                      <div className="flex flex-col">
                        <span className="text-[10px] uppercase font-bold tracking-wider text-muted-foreground">
                          Pickup Verification Code
                        </span>
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-xl font-black text-primary tracking-wider">
                            {res.code}
                          </span>
                          <button
                            onClick={() => handleCopyCode(res.code, res.id)}
                            className="p-1 hover:bg-primary/10 rounded transition-colors"
                            title="Copy Code"
                          >
                            {copiedId === res.id ? (
                              <Check className="size-3.5 text-emerald-600" />
                            ) : (
                              <Copy className="size-3.5 text-muted-foreground" />
                            )}
                          </button>
                        </div>
                      </div>

                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => setQrModalReservation(res)}
                        className="gap-1.5 text-xs font-semibold"
                      >
                        <QrCode className="size-4" data-icon="inline-start" />
                        Show QR
                      </Button>
                    </div>
                  ) : (
                    <div className="flex items-center justify-between text-xs py-1 px-2.5 rounded-lg bg-muted text-muted-foreground">
                      <span>Code: <strong className="font-mono text-foreground">{res.code}</strong></span>
                      {res.pickedUpAt && (
                        <span>Picked up: {new Date(res.pickedUpAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                      )}
                    </div>
                  )}

                  {/* Quantity and Amount */}
                  <div className="flex items-center justify-between text-xs pt-1 border-t border-border">
                    <span className="text-muted-foreground">
                      Quantity: <strong>{res.quantity}x</strong>
                    </span>
                    <span className="text-base font-extrabold text-foreground">
                      Pay: RM {res.totalPrice.toFixed(2)}
                    </span>
                  </div>

                  {/* Action buttons */}
                  {isActive ? (
                    <div className="flex gap-2 pt-1">
                      <Button
                        variant="destructive"
                        size="sm"
                        className="flex-1 text-xs"
                        onClick={() => cancelReservation(res.id)}
                      >
                        Cancel Reservation
                      </Button>
                      <Button
                        size="sm"
                        className="flex-1 text-xs font-bold"
                        onClick={() => setQrModalReservation(res)}
                      >
                        Show Code & QR
                      </Button>
                    </div>
                  ) : (
                    <div className="pt-1">
                      {res.status === 'picked_up' && (
                        <div>
                          {res.feedback ? (
                            <div className="p-2.5 rounded-lg bg-muted text-xs flex flex-col gap-1">
                              <div className="flex items-center gap-1 text-amber-500 font-bold">
                                {Array.from({ length: res.feedback.rating }).map((_, i) => (
                                  <Star key={i} className="size-3.5 fill-current" />
                                ))}
                                <span className="text-foreground ml-1">{res.feedback.rating}/5</span>
                              </div>
                              <p className="text-muted-foreground italic">"{res.feedback.comment}"</p>
                            </div>
                          ) : (
                            <Button
                              variant="outline"
                              size="sm"
                              className="w-full text-xs font-semibold"
                              onClick={() => setFeedbackReservation(res)}
                            >
                              <Star className="size-3.5 text-amber-500" data-icon="inline-start" />
                              Leave Food Feedback & Project Evidence
                            </Button>
                          )}
                        </div>
                      )}
                    </div>
                  )}
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      {/* Large Scannable QR Code Dialog */}
      {qrModalReservation && (
        <Dialog open={!!qrModalReservation} onOpenChange={() => setQrModalReservation(null)}>
          <DialogContent className="sm:max-w-xs text-center p-6 flex flex-col items-center gap-4">
            <DialogHeader className="gap-1 items-center">
              <DialogTitle className="text-lg font-bold">Stall Pickup Verification</DialogTitle>
              <DialogDescription className="text-xs text-muted-foreground">
                Show this QR to {qrModalReservation.stallName}
              </DialogDescription>
            </DialogHeader>

            <div className="p-4 bg-white rounded-2xl border shadow-sm">
              <QRCodeSVG
                value={`CAMPUSBITE:${qrModalReservation.code}:${qrModalReservation.id}`}
                size={180}
                level="H"
                includeMargin={false}
              />
            </div>

            <div className="flex flex-col items-center gap-1">
              <span className="text-[10px] uppercase font-bold text-muted-foreground">Pickup Code</span>
              <span className="font-mono text-2xl font-black text-primary tracking-widest">
                {qrModalReservation.code}
              </span>
            </div>

            <div className="w-full text-xs p-2.5 rounded-xl bg-muted text-left flex flex-col gap-1">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Item:</span>
                <span className="font-medium truncate max-w-[150px]">{qrModalReservation.item}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Amount Due at Counter:</span>
                <span className="font-bold text-emerald-600">RM {qrModalReservation.totalPrice.toFixed(2)}</span>
              </div>
            </div>

            <Button className="w-full" onClick={() => setQrModalReservation(null)}>
              Close
            </Button>
          </DialogContent>
        </Dialog>
      )}

      {/* Feedback Modal */}
      {feedbackReservation && (
        <FeedbackModal
          reservation={feedbackReservation}
          open={!!feedbackReservation}
          onOpenChange={(open) => !open && setFeedbackReservation(null)}
        />
      )}
    </div>
  );
};
