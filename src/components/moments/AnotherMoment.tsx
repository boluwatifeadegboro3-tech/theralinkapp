import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { useSay } from '@/i18n/plain';
import { anotherMomentPath } from '@/lib/anotherMoment';
import { currentReturnRoute, withReturnRoute } from '@/lib/returnRoute';

export function AnotherMoment({ momentId }: { momentId: string }) {
  const say = useSay();
  // The next practice goes back to wherever this one was opened from.
  const from = currentReturnRoute();
  const next = anotherMomentPath(momentId);
  return <div className="mt-5 rounded-2xl border border-card-border bg-card p-4">
    <p className="mb-3 text-sm leading-relaxed">{say('You do not have to keep trying the same thing.')}</p>
    <Button asChild className="h-12 w-full rounded-full"><Link to={from ? withReturnRoute(next, from) : next}>{say('Try a different practice')}</Link></Button>
    <Link to="/get-help" className="mt-3 block py-2 text-center text-sm font-semibold text-destructive">{say('Get urgent human support')}</Link>
  </div>;
}
