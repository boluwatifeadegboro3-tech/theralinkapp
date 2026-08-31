import { useState, useRef, FormEvent } from 'react';
import { z } from 'zod';
import { ArrowRight, Loader2, CheckCircle2 } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';
import { useTranslation } from 'react-i18next';

const emailSchema = z
  .string()
  .trim()
  .toLowerCase()
  .min(1, 'Email is required')
  .max(255, 'Email is too long')
  .email('Please enter a valid email');

interface EmailCaptureFormProps {
  source: 'landing_hero' | 'landing_final_cta';
  role?: 'therapist' | 'client' | 'other';
  buttonLabel?: string;
  className?: string;
  variant?: 'default' | 'editorial' | 'editorial-dark';
}

const MIN_SUBMIT_MS = 800;

export function EmailCaptureForm({
  source,
  role = 'therapist',
  buttonLabel,
  className,
  variant = 'default',
}: EmailCaptureFormProps) {
  const { t, i18n } = useTranslation('landing');
  const [email, setEmail] = useState('');
  const [honeypot, setHoneypot] = useState('');
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const mountedAt = useRef(Date.now());

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (status === 'loading' || status === 'success') return;

    if (honeypot.trim() !== '') {
      setStatus('success');
      return;
    }
    if (Date.now() - mountedAt.current < MIN_SUBMIT_MS) {
      setStatus('success');
      return;
    }

    const parsed = emailSchema.safeParse(email);
    if (!parsed.success) {
      setStatus('error');
      setErrorMessage(parsed.error.issues[0]?.message ?? 'Invalid email');
      return;
    }

    setStatus('loading');
    setErrorMessage(null);

    try {
      const { error } = await supabase.from('early_access_signups').insert({
        email: parsed.data,
        role,
        source,
        locale: i18n.language ?? 'en',
        user_agent:
          typeof navigator !== 'undefined' ? navigator.userAgent.slice(0, 500) : null,
      });

      if (error) {
        if (error.code === '23505') {
          setStatus('success');
          setErrorMessage(t('emailCapture.duplicate'));
          return;
        }
        throw error;
      }

      supabase.functions
        .invoke('send-transactional-email', {
          body: {
            templateName: 'early-access-welcome',
            recipientEmail: parsed.data,
            idempotencyKey: `early-access-${parsed.data}`,
          },
        })
        .catch(() => {});

      setStatus('success');
    } catch (err) {
      setStatus('error');
      setErrorMessage(t('emailCapture.error'));
    }
  };

  // Success state. variant-aware styling
  if (status === 'success') {
    if (variant === 'editorial-dark') {
      return (
        <div
          className={cn('flex items-center justify-center gap-2.5 px-5 py-3.5 rounded-xl text-[14px] font-medium max-w-[440px] mx-auto', className)}
          style={{
            background: 'rgba(74,124,106,0.2)',
            color: '#a8d4c0',
            border: '1px solid rgba(74,124,106,0.3)',
          }}
          role="status"
          aria-live="polite"
        >
          <CheckCircle2 className="h-5 w-5 shrink-0" />
          <span>{errorMessage ?? t('emailCapture.success')}</span>
        </div>
      );
    }
    if (variant === 'editorial') {
      return (
        <div
          className={cn('inline-flex items-center gap-2.5 px-5 py-3.5 rounded-xl text-[14px] font-medium', className)}
          style={{
            background: 'var(--ll-sage-light)',
            color: 'var(--ll-sage)',
            border: '1px solid rgba(74,124,106,0.2)',
          }}
          role="status"
          aria-live="polite"
        >
          <CheckCircle2 className="h-5 w-5 shrink-0" />
          <span>{errorMessage ?? t('emailCapture.success')}</span>
        </div>
      );
    }
    return (
      <div
        className={cn(
          'flex items-center justify-center gap-2 rounded-xl border border-primary/30 bg-primary/5 px-5 py-4 text-sm text-foreground',
          className,
        )}
        role="status"
        aria-live="polite"
      >
        <CheckCircle2 className="h-5 w-5 text-primary shrink-0" />
        <span>{errorMessage ?? t('emailCapture.success')}</span>
      </div>
    );
  }

  // Editorial variants. pill input + dark/cream button
  if (variant === 'editorial' || variant === 'editorial-dark') {
    const isDark = variant === 'editorial-dark';
    return (
      <form
        onSubmit={handleSubmit}
        className={cn('w-full', isDark ? 'max-w-[480px] mx-auto' : 'max-w-[460px]', className)}
        noValidate
      >
        <div className="flex flex-col sm:flex-row gap-2.5">
          <input
            type="text"
            name="company"
            tabIndex={-1}
            autoComplete="off"
            value={honeypot}
            onChange={(e) => setHoneypot(e.target.value)}
            className="absolute left-[-9999px] w-px h-px opacity-0"
            aria-hidden="true"
          />
          <input
            type="email"
            required
            inputMode="email"
            autoComplete="email"
            placeholder={t('emailCapture.placeholder')}
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              if (status === 'error') setStatus('idle');
            }}
            aria-label={t('emailCapture.placeholder')}
            aria-invalid={status === 'error'}
            disabled={status === 'loading'}
            className="flex-1 h-12 px-5 rounded-full text-[14px] outline-none transition-colors"
            style={
              isDark
                ? {
                    background: 'rgba(255,255,255,0.08)',
                    border: '1.5px solid rgba(247,244,239,0.2)',
                    color: 'var(--ll-cream)',
                    fontFamily: 'inherit',
                  }
                : {
                    background: 'var(--ll-warm-white)',
                    border: '1.5px solid var(--ll-border)',
                    color: 'var(--ll-ink)',
                    fontFamily: 'inherit',
                  }
            }
          />
          <button
            type="submit"
            disabled={status === 'loading'}
            className="h-12 px-7 rounded-full text-[14px] font-medium whitespace-nowrap transition-all hover:-translate-y-0.5 disabled:opacity-60 disabled:translate-y-0 inline-flex items-center justify-center gap-1.5"
            style={
              isDark
                ? { background: 'var(--ll-cream)', color: 'var(--ll-ink)', fontFamily: 'inherit' }
                : { background: 'var(--ll-ink)', color: 'hsl(var(--cream))', fontFamily: 'inherit' }
            }
          >
            {status === 'loading' ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <>
                {buttonLabel ?? t('emailCapture.button')}
                <ArrowRight className="h-4 w-4" />
              </>
            )}
          </button>
        </div>
        {status === 'error' && errorMessage && (
          <p
            className="mt-2 text-[13px]"
            style={{ color: isDark ? '#f5b8a0' : 'var(--ll-rust)' }}
            role="alert"
          >
            {errorMessage}
          </p>
        )}
      </form>
    );
  }

  // Default variant
  return (
    <form
      onSubmit={handleSubmit}
      className={cn('w-full max-w-md mx-auto', className)}
      noValidate
    >
      <div className="flex flex-col sm:flex-row gap-2">
        <input
          type="text"
          name="company"
          tabIndex={-1}
          autoComplete="off"
          value={honeypot}
          onChange={(e) => setHoneypot(e.target.value)}
          className="absolute left-[-9999px] w-px h-px opacity-0"
          aria-hidden="true"
        />
        <Input
          type="email"
          required
          inputMode="email"
          autoComplete="email"
          placeholder={t('emailCapture.placeholder')}
          value={email}
          onChange={(e) => {
            setEmail(e.target.value);
            if (status === 'error') setStatus('idle');
          }}
          aria-label={t('emailCapture.placeholder')}
          aria-invalid={status === 'error'}
          className="h-12 rounded-xl text-base"
          disabled={status === 'loading'}
        />
        <Button
          type="submit"
          variant="hero"
          size="lg"
          className="h-12 rounded-xl shrink-0 px-5"
          disabled={status === 'loading'}
        >
          {status === 'loading' ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <>
              {buttonLabel ?? t('emailCapture.button')}
              <ArrowRight className="ml-1.5 h-4 w-4" />
            </>
          )}
        </Button>
      </div>
      {status === 'error' && errorMessage && (
        <p className="mt-2 text-sm text-destructive text-center" role="alert">
          {errorMessage}
        </p>
      )}
    </form>
  );
}
