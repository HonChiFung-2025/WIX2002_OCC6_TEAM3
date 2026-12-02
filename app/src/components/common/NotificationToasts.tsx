import React from 'react';
import { useApp } from '@/context/AppContext';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';
import { cn } from '@/lib/utils';

export const NotificationToasts: React.FC = () => {
  const { notifications, removeNotification } = useApp();

  if (notifications.length === 0) return null;

  return (
    <div className="fixed top-4 right-4 z-50 flex flex-col gap-2 max-w-sm w-full pointer-events-none">
      {notifications.map((n) => {
        const isSuccess = n.type === 'success';
        const isDestructive = n.type === 'error' || n.type === 'warning';

        return (
          <div
            key={n.id}
            className={cn(
              "pointer-events-auto flex items-start gap-3 p-3.5 rounded-xl border shadow-lg transition-all animate-in slide-in-from-top-2 duration-200",
              isSuccess
                ? "bg-primary/95 text-primary-foreground border-primary/20 backdrop-blur-sm"
                : isDestructive
                ? "bg-destructive text-destructive-foreground border-destructive/30"
                : "bg-card text-card-foreground border-border"
            )}
          >
            <div className="pt-0.5 shrink-0">
              {isSuccess ? (
                <CheckCircle2 className="size-5" />
              ) : isDestructive ? (
                <AlertCircle className="size-5" />
              ) : (
                <Info className="size-5 text-muted-foreground" />
              )}
            </div>
            <div className="flex-1 flex flex-col gap-0.5 text-xs">
              <div className="font-semibold text-sm leading-tight">{n.title}</div>
              <div className="opacity-90 leading-snug">{n.message}</div>
              <div className="text-[10px] opacity-75 mt-0.5">{n.timestamp}</div>
            </div>
            <button
              onClick={() => removeNotification(n.id)}
              className="p-1 rounded-md opacity-70 hover:opacity-100 transition-opacity"
              aria-label="Dismiss notification"
            >
              <X className="size-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
};
