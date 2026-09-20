import { useNavigate } from 'react-router-dom';
import { Trans, useTranslation } from 'react-i18next';
import { CheckCircle2, Clock, Mail, ShieldCheck } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';

/**
 * Polished post-submission screen shown to therapists after their application
 * is received. Calm, professional — no confetti, no toast.
 *
 * Used both by the (Turn B) new onboarding flow and can replace the inline
 * "done" state in TherapistIntake.
 */
export function TherapistSubmittedScreen({ email }: { email?: string | null }) {
  const navigate = useNavigate();
  const { t } = useTranslation('therapist');

  return (
    <main className="container mx-auto px-4 py-12 max-w-2xl">
      <Card className="border-primary/30 bg-primary/5">
        <CardHeader className="text-center pb-4">
          <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center mx-auto mb-4">
            <CheckCircle2 className="h-8 w-8 text-primary" />
          </div>
          <CardTitle className="text-2xl" style={{ fontFamily: 'Cormorant Garamond, serif' }}>
            {t('submittedScreen.cardTitle')}
          </CardTitle>
          <CardDescription className="text-base mt-2">
            {t('submittedScreen.cardDescription')}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="rounded-lg border border-border bg-card p-4 space-y-3 text-sm">
            <Row icon={<CheckCircle2 className="h-4 w-4 text-primary" />} title={t('submittedScreen.applicationReceived')}>
              {email ? (
                <Trans
                  i18nKey="submittedScreen.signedInAs"
                  t={t}
                  values={{ email }}
                  components={{ mono: <span className="font-mono" /> }}
                />
              ) : (
                t('submittedScreen.submissionOnFile')
              )}
            </Row>
            <Row icon={<Clock className="h-4 w-4 text-muted-foreground" />} title={t('submittedScreen.reviewTimeTitle')}>
              {t('submittedScreen.reviewTimeBody')}
            </Row>
            <Row icon={<ShieldCheck className="h-4 w-4 text-muted-foreground" />} title={t('submittedScreen.whatsNextTitle')}>
              {t('submittedScreen.whatsNextBody')}
            </Row>
            <Row icon={<Mail className="h-4 w-4 text-muted-foreground" />} title={t('submittedScreen.howWeReachYouTitle')}>
              {t('submittedScreen.howWeReachYouBody')}
            </Row>
          </div>

          <div className="rounded-lg bg-muted/40 border border-border p-4">
            <p className="text-sm text-foreground font-medium mb-1">{t('submittedScreen.whileYouWaitTitle')}</p>
            <p className="text-xs text-muted-foreground">
              {t('submittedScreen.whileYouWaitBody')}
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-2">
            <Button
              className="flex-1"
              onClick={() => {
                try { sessionStorage.setItem('therapist_preview_client', '1'); } catch {}
                navigate('/dashboard?as=client');
              }}
            >
              {t('submittedScreen.exploreWhileYouWait')}
            </Button>
            <Button variant="outline" className="flex-1" onClick={() => navigate('/contact')}>
              <Mail className="h-4 w-4 mr-2" /> {t('submittedScreen.contactSupport')}
            </Button>
          </div>
          <p className="text-xs text-muted-foreground text-center">
            <Trans
              i18nKey="submittedScreen.orEmail"
              t={t}
              components={{
                mail: (
                  <a
                    href="mailto:info@theralinkapp.me?subject=Therapist%20application"
                    className="font-medium text-primary underline underline-offset-4"
                  />
                ),
              }}
            />
          </p>
        </CardContent>
      </Card>
    </main>
  );
}

function Row({ icon, title, children }: { icon: React.ReactNode; title: string; children: React.ReactNode }) {
  return (
    <div className="flex items-start gap-3">
      <div className="mt-0.5 shrink-0">{icon}</div>
      <div>
        <p className="font-medium text-foreground">{title}</p>
        <p className="text-muted-foreground text-xs mt-0.5">{children}</p>
      </div>
    </div>
  );
}
