import { CalendarPlus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { downloadSessionIcs, googleCalendarUrl, type CalendarSession } from '@/lib/calendarInvite';

/** "Add to calendar" for one booked session: Google, or a file for Apple/Outlook. */
export function AddToCalendarMenu({ session }: { session: CalendarSession }) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button size="sm" variant="outline" className="gap-1.5">
          <CalendarPlus className="h-4 w-4" aria-hidden="true" /> Add to calendar
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem asChild>
          <a href={googleCalendarUrl(session)} target="_blank" rel="noopener noreferrer">Google Calendar</a>
        </DropdownMenuItem>
        <DropdownMenuItem onSelect={() => downloadSessionIcs(session)}>Apple, Outlook or other</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
