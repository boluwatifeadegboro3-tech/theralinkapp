import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import anxiety from '@/assets/topic-anxiety.webp';
import sleep from '@/assets/topic-sleep.webp';
import lowMood from '@/assets/topic-low-mood.webp';
import burnout from '@/assets/topic-burnout.webp';
import workspace from '@/assets/therapist-workspace-hero.webp';
import therapistPreview from '@/assets/landing-therapist-preview.webp';
import circles from '@/assets/circle-hills.webp';

type Audience = 'therapist' | 'client';
type Tile = { id: string; img: string; title: string; body: string; to: string };

const CLIENT: Tile[] = [
  { id: 'anxiety', img: anxiety, title: 'Anxiety and panic', body: 'Guided steps to slow your breathing and body down.', to: '/reset' },
  { id: 'sleep', img: sleep, title: 'Sleep', body: 'Wind down when your mind will not switch off.', to: '/auth?mode=signup' },
  { id: 'lowMood', img: lowMood, title: 'Low mood', body: 'Small, practical actions for heavy days.', to: '/auth?mode=signup' },
  { id: 'burnout', img: burnout, title: 'Stress and burnout', body: 'Programmes that help you recover your energy.', to: '/auth?mode=signup' },
];
const THERAPIST: Tile[] = [
  { id: 'between', img: workspace, title: 'Between-session support', body: 'Assign homework and see what clients complete.', to: '/become-therapist' },
  { id: 'prep', img: therapistPreview, title: 'Walk in knowing', body: 'Check-ins and notes, summarised before each session.', to: '/become-therapist' },
  { id: 'discover', img: circles, title: 'Get discovered', body: 'A public profile so new clients can find you.', to: '/become-therapist' },
];

/** Photo-led band: large image tiles that lift and zoom gently on hover. */
export function PhotoShowcase({ audience }: { audience: Audience }) {
  const reduce = useReducedMotion();
  const { t } = useTranslation('landing');
  const tiles = audience === 'client' ? CLIENT : THERAPIST;
  return (
    <section className="px-6 py-20 md:px-12 md:py-28" style={{ background: 'var(--ll-cream)' }}>
      <div className="mx-auto max-w-[1280px]">
        <p className="text-center text-[12px] font-medium uppercase tracking-[0.2em]" style={{ color: 'var(--ll-ink-light)' }}>
          {audience === 'client'
            ? t('photoShowcase.client.eyebrow', 'Support for what you are facing')
            : t('photoShowcase.therapist.eyebrow', 'Built around your practice')}
        </p>
        <h2 className="mx-auto mt-4 max-w-[760px] text-center font-display text-[32px] leading-[1.12] md:text-[46px]" style={{ color: 'hsl(var(--forest))' }}>
          {audience === 'client'
            ? t('photoShowcase.client.title', 'Start with what matters to you today')
            : t('photoShowcase.therapist.title', 'Less admin. More of the work you trained for.')}
        </h2>
        <div className={`mt-14 grid gap-5 sm:grid-cols-2 ${tiles.length === 4 ? 'lg:grid-cols-4' : 'lg:grid-cols-3'}`}>
          {tiles.map((tile, i) => (
            <motion.div
              key={tile.id}
              initial={reduce ? false : { opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.7, delay: i * 0.08, ease: [0.22, 0.61, 0.36, 1] }}
            >
              <Link to={tile.to} className="group relative block h-[340px] overflow-hidden rounded-[22px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                <img src={tile.img} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover transition-transform duration-[1200ms] ease-out group-hover:scale-105 motion-reduce:transition-none" />
                <div className="absolute inset-0 bg-gradient-to-t from-forest/90 via-forest/30 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 p-6 text-forest-foreground">
                  <h3 className="font-display text-[24px] leading-tight">{t(`photoShowcase.tiles.${tile.id}.title`, tile.title)}</h3>
                  <p className="mt-2 text-[14px] leading-relaxed opacity-90">{t(`photoShowcase.tiles.${tile.id}.body`, tile.body)}</p>
                  <ArrowRight className="mt-4 h-5 w-5 transition-transform duration-300 group-hover:translate-x-1" aria-hidden="true" />
                </div>
              </Link>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
