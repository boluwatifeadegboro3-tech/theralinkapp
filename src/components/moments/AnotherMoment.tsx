import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { useSay } from '@/i18n/plain';
import { anotherMomentPath } from '@/lib/anotherMoment';
export function AnotherMoment({ momentId }: { momentId: string }) {
  const say = useSay();
  return <div className="mt-5 rounded-2xl border border-card-border bg-card p-4">
    <p className="mb-3 text-sm leading-relaxed">{say('You do not have to keep trying the same thing.')}</p>
    <Button asChild className="h-12 w-full rounded-full"><Link to={anotherMomentPath(momentId)}>{say('Try a different practice')}</Link></Button>
    <Link to="/get-help" className="mt-3 block py-2 text-center text-sm font-semibold text-destructive">{say('Get urgent human support')}</Link>
  </div>;
}
