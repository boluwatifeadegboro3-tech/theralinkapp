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
}

const MIN_SUBMIT_MS = 800;

export function EmailCaptureForm({
  source,
  role = 'therapist',
  buttonLabel,
  className,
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

    // Bot deterrents: honeypot + min time-to-submit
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
        // 23505 = unique violation
        if (error.code === '23505') {
          setStatus('success');
          setErrorMessage(t('emailCapture.duplicate'));
          return;
        }
        throw error;
      }

      // Fire-and-forget welcome email — never block the success state on this.
      supabase.functions
        .invoke('send-transactional-email', {
          body: {
            templateName: 'early-access-welcome',
            recipientEmail: parsed.data,
            idempotencyKey: `early-access-${parsed.data}`,
          },
        })
        .catch(() => {
          /* swallow — queue retries handle delivery */
        });

      setStatus('success');
    } catch (err) {
      setStatus('error');
      setErrorMessage(t('emailCapture.error'));
    }
  };

  if (status === 'success') {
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

  return (
    <form
      onSubmit={handleSubmit}
      className={cn('w-full max-w-md mx-auto', className)}
      noValidate
    >
      <div className="flex flex-col sm:flex-row gap-2">
        {/* Honeypot — hidden from real users */}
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
