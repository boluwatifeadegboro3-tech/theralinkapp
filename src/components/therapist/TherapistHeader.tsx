import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { TheralinkLogo } from '@/components/TheralinkLogo';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { MessageNotificationBell } from '@/components/notifications/MessageNotificationBell';

export function TherapistHeader() {
  return (
    <header className="border-b border-border bg-card/50 backdrop-blur-sm sticky top-0 z-40">
      <div className="container mx-auto px-3 sm:px-4 py-3 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 sm:gap-4 min-w-0">
          <Link to="/dashboard" className="flex items-center gap-2 shrink-0">
            <TheralinkLogo size="lg" />
            <span className="text-base font-bold text-foreground hidden sm:inline">THERALINK</span>
          </Link>
          <Badge variant="secondary" className="bg-primary/10 text-primary text-xs sm:text-sm shrink-0">
            <span className="hidden sm:inline">Therapist Portal</span>
            <span className="sm:hidden">Therapist</span>
          </Badge>
        </div>
        <div className="flex items-center gap-1 shrink-0">
          <MessageNotificationBell />
          <Link to="/dashboard">
            <Button variant="ghost" size="sm" className="h-8 px-2 sm:px-3">
              <ArrowLeft className="h-4 w-4" />
              <span className="hidden sm:inline ml-2">Dashboard</span>
            </Button>
          </Link>
        </div>
      </div>
    </header>
  );
}
