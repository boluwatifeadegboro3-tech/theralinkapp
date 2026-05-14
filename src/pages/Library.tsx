import { useNavigate } from 'react-router-dom';
import { ArrowLeft, ArrowRight, BookOpen, Layers } from 'lucide-react';
import { MobileBottomNav } from '@/components/MobileBottomNav';
import { usePageMeta } from '@/hooks/usePageMeta';

/**
 * /library — On-demand reading. Companions first (short, emotionally-specific),
 * then Programs (longer, structured).
 *
 * Framing: a place to return to, not a syllabus. No completion percentages,
 * no "module 1 of 8" pressure. Tap what helps right now.
 */
export default function Library() {
  usePageMeta({
    title: 'Library · Theralink',
    description: 'On-demand reads and longer programs. No course pressure. Tap what helps right now.',
  });
  const navigate = useNavigate();

  return (
    <div className="min-h-screen flex flex-col bg-background pb-28 md:pb-0">
      <header className="sticky top-0 z-20 bg-background/80 backdrop-blur border-b border-border/50">
        <div className="container mx-auto px-4 h-14 flex items-center gap-3">
          <button
            type="button"
            onClick={() => navigate(-1)}
            aria-label="Back"
            className="inline-flex items-center justify-center h-9 w-9 rounded-lg hover:bg-muted text-muted-foreground"
          >
            <ArrowLeft className="h-4 w-4" />
          </button>
          <h1 className="font-display text-lg">Library</h1>
        </div>
      </header>

      <main className="flex-1 max-w-xl mx-auto md:mx-0 w-full px-5 md:px-8 py-6 space-y-6">
        <p className="text-sm text-muted-foreground leading-relaxed">
          A place to return to — not a syllabus. Nothing here needs to be finished.
          Tap what helps right now.
        </p>

        {/* Companions first — shorter, emotionally specific */}
        <button
          type="button"
          onClick={() => navigate('/companions')}
          className="w-full text-left rounded-[18px] bg-card border-[1.5px] border-card-border p-5 transition-all hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-md"
        >
          <div className="flex items-start gap-4">
            <div className="w-11 h-11 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
              <BookOpen className="h-5 w-5" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-display text-lg text-foreground">Companions</p>
              <p className="text-sm text-muted-foreground mt-1 leading-snug">
                Short reads for what you're carrying — grief, anxiety, burnout, beginnings.
                A few minutes each.
              </p>
            </div>
            <ArrowRight className="h-4 w-4 text-muted-foreground shrink-0 mt-1" />
          </div>
        </button>

        {/* Programs second — longer, structured */}
        <button
          type="button"
          onClick={() => navigate('/tracks')}
          className="w-full text-left rounded-[18px] bg-card border-[1.5px] border-card-border p-5 transition-all hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-md"
        >
          <div className="flex items-start gap-4">
            <div className="w-11 h-11 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
              <Layers className="h-5 w-5" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-display text-lg text-foreground">Programs</p>
              <p className="text-sm text-muted-foreground mt-1 leading-snug">
                Longer arcs through anxiety, low mood, emotional regulation, and more.
                Read in any order. No streak to lose.
              </p>
            </div>
            <ArrowRight className="h-4 w-4 text-muted-foreground shrink-0 mt-1" />
          </div>
        </button>

        <p className="text-xs text-muted-foreground text-center pt-2">
          You're allowed to skip today.
        </p>
      </main>

      <MobileBottomNav />
    </div>
  );
}
