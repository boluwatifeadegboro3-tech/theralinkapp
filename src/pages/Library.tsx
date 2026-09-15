import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Layers } from 'lucide-react';
import { SmartBackButton } from '@/components/navigation/SmartBackButton';
import { MobileBottomNav } from '@/components/MobileBottomNav';
import { DesktopShell } from '@/components/layout/DesktopShell';
import { usePageMeta } from '@/hooks/usePageMeta';
import { TrackFinder } from '@/components/tracks/TrackFinder';
import { supabase } from '@/integrations/supabase/client';

/**
 * /library — On-demand reading. Describe what you are looking for and the
 * right reads are offered; otherwise browse the programmes.
 */
export default function Library() {
  usePageMeta({
    title: 'Library · Theralink',
    description: 'On-demand reads and longer programs. No course pressure. Tap what helps right now.',
  });
  const navigate = useNavigate();
  const [tracks, setTracks] = useState<{ id: string; name: string; description: string | null }[]>([]);

  useEffect(() => {
    supabase
      .from('tracks')
      .select('id, name, description')
      .order('name')
      .then(({ data }) => setTracks(data ?? []));
  }, []);

  return (
    <div className="min-h-screen flex flex-col bg-background pb-28 md:pb-0">
      <DesktopShell className="flex flex-col flex-1">
      <header className="sticky top-0 z-20 bg-background/80 backdrop-blur border-b border-border/50">
        <div className="container mx-auto px-4 h-14 flex items-center gap-3">
          <SmartBackButton label="" size="icon" ariaLabel="Back" className="h-9 w-9 text-muted-foreground" />
          <h1 className="font-display text-lg">Library</h1>
        </div>
      </header>

      <main className="flex-1 w-full max-w-xl mx-auto md:mx-0 px-5 md:px-10 py-6 space-y-6">
        <TrackFinder tracks={tracks} onSelect={(trackId) => navigate(`/tracks?trackId=${trackId}`)} />

        <p className="text-sm text-muted-foreground leading-relaxed">
          A place to return to, not a syllabus. Nothing here needs to be finished. Tap what helps right now.
        </p>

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
      </DesktopShell>

      <MobileBottomNav />
    </div>
  );
}
