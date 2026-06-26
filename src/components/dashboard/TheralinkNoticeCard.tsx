import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles, ArrowRight, X } from 'lucide-react';
import { useTheralinkNotices } from '@/hooks/useTheralinkNotices';

const TONE_BG: Record<string, string> = {
  gentle: 'linear-gradient(135deg, #f3f7f4 0%, #f5ede8 100%)',
  supportive: 'linear-gradient(135deg, #f0f7f0 0%, #f5f0e6 100%)',
  protective: 'linear-gradient(135deg, #f7f0ea 0%, #f5ede8 100%)',
};

export function TheralinkNoticeCard() {
  const navigate = useNavigate();
  const { notice, dismiss } = useTheralinkNotices();

  return (
    <AnimatePresence>
      {notice && (
        <motion.section
          key={notice.key}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -6 }}
          transition={{ duration: 0.25 }}
          aria-label="Theralink notice"
          className="rounded-2xl border border-primary/20 p-4"
          style={{ background: TONE_BG[notice.tone] ?? TONE_BG.gentle }}
        >
          <div className="flex items-start gap-3">
            <div className="w-9 h-9 rounded-xl bg-primary/15 flex items-center justify-center shrink-0">
              <Sparkles className="h-4 w-4 text-primary" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="eyebrow mb-1" style={{ color: '#4a7c6a' }}>{notice.title}</p>
              <p className="text-sm text-foreground/90 leading-snug">{notice.body}</p>
              <div className="flex items-center gap-2 mt-3">
                {notice.cta && (
                  <button
                    type="button"
                    onClick={() => navigate(notice.cta!.to)}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-primary text-primary-foreground px-3 py-1.5 text-xs font-medium hover:bg-primary/90 transition-colors"
                  >
                    {notice.cta.label}
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => dismiss(notice.key)}
                  className="text-xs text-muted-foreground hover:text-foreground px-2 py-1.5"
                >
                  Not now
                </button>
              </div>
            </div>
            <button
              type="button"
              onClick={() => dismiss(notice.key)}
              aria-label="Dismiss"
              className="text-muted-foreground hover:text-foreground shrink-0"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </motion.section>
      )}
    </AnimatePresence>
  );
}
