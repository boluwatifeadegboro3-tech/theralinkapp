import { useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { usePageMeta } from '@/hooks/usePageMeta';

/**
 * /sit — Sit-with-this mode.
 *
 * No prompts. No questions. No timer that nags. Just a held space.
 * For the moments when something is moving and you can't name it yet.
 */
export default function Sit() {
  usePageMeta({
    title: 'Sit with this · Theralink',
    description: 'A held space for moments that don\'t have words yet.',
  });
  const navigate = useNavigate();

  return (
    <div
      className="min-h-screen flex flex-col"
      style={{ background: 'linear-gradient(180deg, #f5ede8 0%, #efe7df 100%)' }}
    >
      <header className="px-5 pt-4 pb-2">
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

      <main className="flex-1 flex items-center justify-center px-8">
        <div className="max-w-md text-center space-y-6">
          <div
            aria-hidden
            className="mx-auto h-16 w-16 rounded-full"
            style={{
              background: 'radial-gradient(circle, rgba(74,124,106,0.25) 0%, rgba(74,124,106,0) 70%)',
              animation: 'sit-breath 8s ease-in-out infinite',
            }}
          />
          <p className="font-display text-2xl md:text-3xl leading-snug" style={{ color: '#3a3a3a' }}>
            You don't have to do anything.
            <br />
            I'm just here.
          </p>
          <p className="text-sm text-muted-foreground">
            Stay as long as you need. There's no timer.
          </p>
        </div>
      </main>

      <footer className="px-5 pb-8 pt-4 text-center">
        <button
          type="button"
          onClick={() => (window.history.length>1?navigate(-1):navigate('/dashboard'))}
          className="text-xs text-muted-foreground hover:text-foreground underline-offset-4 hover:underline"
        >
          When you're ready, return to the dashboard.
        </button>
      </footer>

      <style>{`
        @keyframes sit-breath {
          0%, 100% { transform: scale(1); opacity: 0.6; }
          50% { transform: scale(1.4); opacity: 1; }
        }
      `}</style>
    </div>
  );
}
