import React, { useState } from 'react';
import type { Reservation } from '@/types';
import { useApp } from '@/context/AppContext';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Star, MessageSquareQuote } from 'lucide-react';

interface FeedbackModalProps {
  reservation: Reservation;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export const FeedbackModal: React.FC<FeedbackModalProps> = ({ reservation, open, onOpenChange }) => {
  const { submitFeedback } = useApp();
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [hoverRating, setHoverRating] = useState(0);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    submitFeedback(reservation.id, rating, comment);
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md p-6">
        <DialogHeader className="gap-1.5">
          <DialogTitle className="text-lg font-bold flex items-center gap-2">
            <MessageSquareQuote className="size-5 text-primary" />
            <span>Rate Your Meal & Experience</span>
          </DialogTitle>
          <DialogDescription className="text-xs text-muted-foreground">
            Your feedback provides direct project evidence for UM Zero Waste Campaign and helps stalls improve meal portions.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4 mt-2">
          {/* Reservation recap */}
          <div className="p-3 rounded-xl bg-muted/60 border text-xs flex flex-col gap-1">
            <span className="font-bold text-foreground">{reservation.item}</span>
            <span className="text-muted-foreground">{reservation.stallName}</span>
          </div>

          {/* Star rating selector */}
          <div className="flex flex-col items-center gap-2 py-2">
            <span className="text-xs font-semibold text-muted-foreground">How was the food quality?</span>
            <div className="flex items-center gap-1.5">
              {[1, 2, 3, 4, 5].map((star) => {
                const isFilled = (hoverRating || rating) >= star;
                return (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setRating(star)}
                    onMouseEnter={() => setHoverRating(star)}
                    onMouseLeave={() => setHoverRating(0)}
                    className="p-1 text-2xl transition-transform hover:scale-115 focus:outline-none"
                    aria-label={`${star} star`}
                  >
                    <Star
                      className={`size-8 ${
                        isFilled ? 'fill-amber-400 text-amber-400' : 'text-muted-foreground/30'
                      }`}
                    />
                  </button>
                );
              })}
            </div>
            <span className="text-xs font-bold text-foreground">
              {rating === 5
                ? '⭐ Excellent! Super fresh'
                : rating === 4
                ? '👍 Good & tasty'
                : rating === 3
                ? '👌 Satisfactory'
                : rating === 2
                ? '👎 Needs improvement'
                : '😞 Poor experience'}
            </span>
          </div>

          {/* Comment text */}
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold text-muted-foreground">Short Comment / Project Review</label>
            <Textarea
              placeholder="e.g. Delicious portions, still hot when collected, great initiative to stop food waste at UM!"
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              rows={3}
              required
            />
          </div>

          <div className="flex gap-2 mt-2">
            <Button type="button" variant="outline" className="flex-1" onClick={() => onOpenChange(false)}>
              Skip
            </Button>
            <Button type="submit" className="flex-1 font-bold">
              Submit Review
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};
