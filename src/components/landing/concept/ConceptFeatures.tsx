import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { motion, useReducedMotion } from 'framer-motion';
import { HeartHandshake, Lock, MessageCircle, LineChart, Users, Wind, ClipboardList, Stethoscope, Building2, ArrowRight } from 'lucide-react';

type Audience = 'therapist' | 'client';

/**
 * "Everything you need" four-card band from the approved landing concept.
 * Each card describes a real part of Theralink and links to where it lives.
 */
export function ConceptFeatures({ audience }: { audience: Audience }) {
  const { t } = useTranslation('landing');
  const reduce = useReducedMotion();

  const items = audience === 'client'
    ? [
        { icon: Wind, title: t('concept.f2.c1t', 'Help in the hard moment'), body: t('concept.f2.c1b', "Short guided resets for panic, overthinking, low mood and nights you can't sleep. No account needed.") },
        { icon: MessageCircle, title: t('concept.f2.c2t', 'Somewhere to let it out'), body: t('concept.f2.c2b', 'Talk it through with Thera, or write it down for yourself. No one at Theralink reads it.') },
        { icon: LineChart, title: t('concept.f2.c3t', 'One small step a day'), body: t('concept.f2.c3b', 'A two-minute check-in turns how you feel into one step that fits the day you are actually having.') },
        { icon: HeartHandshake, title: t('concept.f2.c4t', 'Your therapist, between sessions'), body: t('concept.f2.c4b', 'If you see a therapist, share only what you choose and bring it to your next session.') },
      ]
    : [
        { icon: ClipboardList, title: t('concept.f.t1t', 'Client management'), body: t('concept.f.t1b', 'A unified view of your clients, sessions, notes and between-session work.') },
        { icon: Lock, title: t('concept.f.t2t', 'Secure and compliant'), body: t('concept.f.t2b', 'AES-256 encryption, strict access rules and GDPR-aligned data handling.') },
        { icon: LineChart, title: t('concept.f.t3t', 'Actionable insights'), body: t('concept.f.t3b', 'Pre-session summaries built from what clients actually logged.') },
        { icon: Users, title: t('concept.f.t4t', 'Flexible for every setting'), body: t('concept.f.t4b', 'Designed for solo practitioners, group practices and organisations.') },
      ];

  return (
    <section className="px-6 py-20 md:px-12 md:py-28" style={{ background: 'var(--ll-cream)' }} aria-labelledby="concept-features">
      <div className="mx-auto max-w-[1200px] text-center">
        <p className="text-[12px] font-medium uppercase tracking-[0.2em]" style={{ color: 'var(--ll-ink-light)' }}>
          {audience === 'client' ? t('concept.featuresEyebrowClient', 'What it does') : t('concept.featuresEyebrow', 'A more human way forward')}
        </p>
        <h2 id="concept-features" className="mt-4 font-display text-[32px] leading-tight tracking-tight md:text-[46px]" style={{ color: 'hsl(var(--forest))' }}>
          {audience === 'client' ? t('concept.featuresTitleClient', 'Small things that help, when you need them') : t('concept.featuresTitle', 'Everything you need for better mental healthcare')}
        </h2>
        <p className="mx-auto mt-4 max-w-[640px] text-[17px] leading-relaxed" style={{ color: 'var(--ll-ink-light)' }}>
          {audience === 'client' ? t('concept.featuresSubClient', 'For the moments between appointments, whether or not you have a therapist.') : t('concept.featuresSub', 'Integrated tools. Meaningful insights. A more connected experience for everyone.')}
        </p>

        <div className="mt-14 grid gap-5 text-left sm:grid-cols-2 lg:grid-cols-4">
          {items.map(({ icon: Icon, title, body }, i) => (
            <motion.div
              key={title}
              initial={reduce ? false : { opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-60px' }}
              transition={{ duration: 0.6, delay: i * 0.08, ease: [0.22, 0.61, 0.36, 1] }}
              className="group rounded-[22px] border bg-card/80 p-7 transition-[transform,box-shadow,border-color] duration-300 hover:-translate-y-1 hover:shadow-[0_24px_48px_-28px_hsl(var(--forest)/0.45)] motion-reduce:transform-none"
              style={{ borderColor: 'var(--ll-border)' }}
            >
              <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-sage-pale text-forest transition-colors duration-300 group-hover:bg-forest group-hover:text-forest-foreground">
                <Icon className="h-5 w-5" strokeWidth={1.6} aria-hidden="true" />
              </span>
              <h3 className="mt-6 font-sans text-[18px] font-semibold text-foreground">{title}</h3>
              <p className="mt-2 text-[14.5px] leading-relaxed text-muted-foreground">{body}</p>
            </motion.div>
          ))}
        </div>

        <div className="mt-12 flex flex-wrap justify-center gap-3">
          <Link to="/become-therapist" className="inline-flex items-center gap-2 rounded-full border bg-card px-5 py-2.5 text-sm font-medium text-foreground transition-colors hover:bg-muted" style={{ borderColor: 'var(--ll-border)' }}>
            <Stethoscope className="h-4 w-4 text-forest" aria-hidden="true" />{t('concept.forProviders', 'For providers')}<ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
          <Link to="/organisations" className="inline-flex items-center gap-2 rounded-full border bg-card px-5 py-2.5 text-sm font-medium text-foreground transition-colors hover:bg-muted" style={{ borderColor: 'var(--ll-border)' }}>
            <Building2 className="h-4 w-4 text-forest" aria-hidden="true" />{t('concept.forOrganisations', 'For organisations')}<ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </section>
  );
}
