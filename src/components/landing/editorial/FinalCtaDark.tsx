import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';

export function FinalCtaDark() {
  return (
    <section
      className="ll-dark relative overflow-hidden px-6 md:px-12 py-32 md:py-44 text-center"
      style={{ background: 'var(--ll-ink)' }}
    >
      <div
        className="absolute -top-24 left-1/2 -translate-x-1/2 w-[600px] h-[400px] pointer-events-none"
        style={{
          background:
            'radial-gradient(ellipse, rgba(74,124,106,0.2) 0%, transparent 70%)',
        }}
      />
      <div className="relative max-w-[720px] mx-auto">
        <h2
          className="font-display text-[32px] md:text-[46px] leading-[1.15] mb-5"
          style={{ color: 'var(--ll-cream)' }}
        >
          Join therapists delivering{' '}
          <em>more connected care.</em>
        </h2>
        <p
          className="text-[16px] md:text-[17px] leading-[1.7] max-w-[560px] mx-auto mb-10"
          style={{ color: 'rgba(247,244,239,0.6)' }}
        >
          Theralink is built with therapists, for therapists, and is continually refined around real clinical practice. Join a platform designed to help you strengthen client relationships, reduce administrative burden, and make it easier for people seeking therapy to discover and connect with you.
        </p>
        <Button
          asChild
          className="h-12 rounded-full px-8 text-[14px] font-medium hover:-translate-y-0.5 transition-all"
          style={{ background: 'var(--ll-cream)', color: 'var(--ll-ink)' }}
        >
          <Link to="/auth?mode=signup">Create your therapist account →</Link>
        </Button>
        <p className="mt-4 text-[12px]" style={{ color: 'rgba(247,244,239,0.3)' }}>
          Free to start · No credit card · Available worldwide
        </p>

      </div>
    </section>
  );
}
