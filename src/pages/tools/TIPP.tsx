import { useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { TIPPSkillTool } from '@/components/tools/emotional-regulation';
import { usePageMeta } from '@/hooks/usePageMeta';

/**
 * /tools/tipp — TIPP guided flow.
 *
 * Thin page wrapper around the existing TIPPSkillTool so it can be deep-linked
 * from the "I'm angry" Moment tile and surfaced as a primary entry point.
 */
export default function TIPP() {
  usePageMeta({
    title: 'TIPP · Theralink',
    description: 'A four-step DBT physiological reset for overwhelming emotion.',
  });
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-background pb-28">
      <header className="px-5 pt-4 pb-2 max-w-2xl mx-auto md:mx-0 md:pl-12">
        <button
          type="button"
          onClick={() => navigate(-1)}
          aria-label="Back"
          className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="h-4 w-4" />
          Back
        </button>
      </header>
      <main className="px-5 md:pl-12 max-w-2xl mx-auto md:mx-0 pt-2">
        <TIPPSkillTool />
      </main>
    </div>
  );
}
