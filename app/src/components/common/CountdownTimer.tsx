import React, { useState, useEffect } from 'react';
import { Clock } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

interface CountdownTimerProps {
  deadline: string;
  className?: string;
  compact?: boolean;
}

export const CountdownTimer: React.FC<CountdownTimerProps> = ({ deadline, className, compact = false }) => {
  const [timeLeft, setTimeLeft] = useState<{ hours: number; minutes: number; seconds: number; isExpired: boolean }>({
    hours: 0,
    minutes: 0,
    seconds: 0,
    isExpired: false,
  });

  useEffect(() => {
    const calculateTime = () => {
      const target = new Date(deadline).getTime();
      const now = new Date().getTime();
      const diff = target - now;

      if (diff <= 0) {
        setTimeLeft({ hours: 0, minutes: 0, seconds: 0, isExpired: true });
        return;
      }

      const hours = Math.floor(diff / (1000 * 60 * 60));
      const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
      const seconds = Math.floor((diff % (1000 * 60)) / 1000);

      setTimeLeft({ hours, minutes, seconds, isExpired: false });
    };

    calculateTime();
    const interval = setInterval(calculateTime, 1000);
    return () => clearInterval(interval);
  }, [deadline]);

  if (timeLeft.isExpired) {
    return (
      <Badge variant="destructive" className={cn("font-medium", className)}>
        <Clock className="size-3" data-icon="inline-start" />
        Pickup Expired
      </Badge>
    );
  }

  const isUrgent = timeLeft.hours === 0 && timeLeft.minutes < 30;

  const pad = (n: number) => n.toString().padStart(2, '0');

  if (compact) {
    return (
      <span className={cn("inline-flex items-center gap-1 font-mono text-xs font-semibold", isUrgent ? "text-destructive animate-pulse" : "text-muted-foreground", className)}>
        <Clock className="size-3.5" />
        {pad(timeLeft.hours)}:{pad(timeLeft.minutes)}:{pad(timeLeft.seconds)}
      </span>
    );
  }

  return (
    <Badge
      variant={isUrgent ? "destructive" : "secondary"}
      className={cn("font-mono font-medium tracking-tight", isUrgent && "animate-pulse", className)}
    >
      <Clock className="size-3" data-icon="inline-start" />
      Ends in {pad(timeLeft.hours)}:{pad(timeLeft.minutes)}:{pad(timeLeft.seconds)}
    </Badge>
  );
};
