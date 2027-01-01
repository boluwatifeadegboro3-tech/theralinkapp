import { useSkillPractice } from '@/hooks/useSkillPractice';
import { dateLanguage } from '@/lib/dateFormat';
import { useSay } from '@/i18n/plain';

/** Daily practice (Toolkit skills) the person finished, listed under History → Toolkit. */
export function DailyPracticeHistory() {
  const say = useSay();
  const { everySkill, practiceLogs } = useSkillPractice();
  if (!practiceLogs.length) return null;
  const nameOf = new Map(everySkill.map((s) => [s.id, s.name]));
  return (
    <section className="mb-8" aria-labelledby="daily-practice-history">
      <h2 id="daily-practice-history" className="mb-3 text-base font-medium text-foreground">{say('Daily practice')}</h2>
      <ul className="space-y-2">
        {practiceLogs.slice(0, 30).map((log) => (
          <li key={log.id} className="rounded-lg border border-card-border bg-card px-4 py-3">
            <span className="block text-[15px] font-medium text-foreground">{nameOf.get(log.skill_id) ?? say('Practice')}</span>
            <span className="mt-0.5 block text-xs text-muted-foreground">
              {new Date(log.practiced_at).toLocaleDateString(dateLanguage(), { weekday: 'short', day: 'numeric', month: 'short' })}
              {log.duration_seconds ? say(' · {{max}} min', { max: Math.max(1, Math.round(log.duration_seconds / 60)) }) : ''}
              {log.confidence_rating ? say(' · confidence {{confidence_rating}}/5', { confidence_rating: log.confidence_rating }) : ''}
            </span>
            {log.notes && <span className="mt-1 block text-sm text-muted-foreground">{log.notes}</span>}
          </li>
        ))}
      </ul>
    </section>
  );
}
