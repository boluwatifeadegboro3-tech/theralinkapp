import { TIPPSkillTool } from '@/components/tools/emotional-regulation';
import { usePageMeta } from '@/hooks/usePageMeta';
import { SmartBackButton } from '@/components/navigation/SmartBackButton';
import { useSay } from '@/i18n/plain';

/**
 * /tools/tipp — TIPP guided flow.
 *
 * Thin page wrapper around the existing TIPPSkillTool so it can be deep-linked
 * from the "I'm angry" Moment tile and surfaced as a primary entry point.
 */
export default function TIPP() {
  const say = useSay();
  usePageMeta({
    title: 'TIPP · Theralink',
    description: 'A four-step DBT physiological reset for overwhelming emotion.',
  });

  return (
    <div className="min-h-screen bg-background pb-28">
      <header className="px-5 pt-4 pb-2 max-w-2xl mx-auto md:mx-0 md:pl-12">
        <SmartBackButton label={say('Back')} />
      </header>
      <main className="px-5 md:pl-12 max-w-2xl mx-auto md:mx-0 pt-2">
        <TIPPSkillTool />
      </main>
    </div>
  );
}
