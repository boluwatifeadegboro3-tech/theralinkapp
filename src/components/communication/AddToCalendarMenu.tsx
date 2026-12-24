import { CalendarPlus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { downloadSessionIcs, googleCalendarUrl, type CalendarSession } from '@/lib/calendarInvite';
import { useSay } from '@/i18n/plain';

/** "Add to calendar" for one booked session: Google, or a file for Apple/Outlook. */
export function AddToCalendarMenu({ session }: { session: CalendarSession }) {
  const say = useSay();
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button size="sm" variant="outline" className="gap-1.5">
          <CalendarPlus className="h-4 w-4" aria-hidden="true" /> {say('Add to calendar')}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem asChild>
          <a href={googleCalendarUrl({ ...session, say })} target="_blank" rel="noopener noreferrer">{say('Google Calendar')}</a>
        </DropdownMenuItem>
        <DropdownMenuItem onSelect={() => downloadSessionIcs({ ...session, say })}>{say('Apple, Outlook or other')}</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
