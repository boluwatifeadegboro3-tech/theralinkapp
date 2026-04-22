import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, User, X } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { TheralinkLogo } from '@/components/TheralinkLogo';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { MessageNotificationBell } from '@/components/notifications/MessageNotificationBell';

interface TherapistHeaderProps {
  onInviteClient?: () => void;
  onNewAssignment?: () => void;
  onSearch?: (query: string) => void;
}

export function TherapistHeader({ onSearch }: TherapistHeaderProps) {
  const { t } = useTranslation('therapist');
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const handleSearchChange = (value: string) => {
    setSearchQuery(value);
    onSearch?.(value);
  };

  return (
    <header className="border-b border-card-border bg-background/85 backdrop-blur-xl sticky top-0 z-40">
      <div className="container mx-auto px-3 py-2.5 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5 min-w-0">
          <Link to="/therapist" className="flex items-center gap-2 shrink-0">
            <TheralinkLogo size="lg" />
            <span className="font-display font-light text-xl tracking-tight text-foreground hidden sm:inline">
              Thera<span className="text-primary">link</span>
            </span>
          </Link>
          <Badge variant="secondary" className="bg-primary/10 text-primary border-primary/20 text-[10px] font-sans font-medium tracking-[0.12em] uppercase shrink-0 rounded-pill">
            <span className="hidden sm:inline">{t('header.title')}</span>
            <span className="sm:hidden">Therapist</span>
          </Badge>
        </div>

        <div className="flex items-center gap-1 shrink-0">
          {/* Search — expanded on desktop, icon toggle on mobile */}
          {searchOpen ? (
            <div className="flex items-center gap-1">
              <Input
                placeholder="Search clients..."
                value={searchQuery}
                onChange={(e) => handleSearchChange(e.target.value)}
                className="h-8 w-40 sm:w-56 text-xs rounded-full"
                autoFocus
              />
              <Button
                variant="ghost"
                size="sm"
                className="h-8 w-8 p-0 rounded-full"
                onClick={() => { setSearchOpen(false); handleSearchChange(''); }}
              >
                <X className="h-3.5 w-3.5" />
              </Button>
            </div>
          ) : (
            <Button
              variant="ghost"
              size="sm"
              className="h-8 w-8 p-0 rounded-full hover:bg-muted"
              onClick={() => setSearchOpen(true)}
              title="Search clients"
            >
              <Search className="h-4 w-4" />
            </Button>
          )}

          <MessageNotificationBell />

          <Link to="/settings">
            <Button variant="ghost" size="sm" className="h-8 w-8 p-0 rounded-full hover:bg-muted" title="Profile settings">
              <User className="h-4 w-4" />
            </Button>
          </Link>
        </div>
      </div>
    </header>
  );
}
