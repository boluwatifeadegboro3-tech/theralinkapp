import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { mainButton, quietButton, StepActions, stepHeading } from '@/components/layout/StepParts';
import { PausableLink as Link } from '@/components/layout/PausableLink';
import { supabase } from '@/integrations/supabase/client';
import { useSay } from '@/i18n/plain';

type Answer = 'better' | 'same' | 'worse';

/** Asked once, after everything suggested for what someone ticked. What they ticked is not sent. */
export function FeelNow({ userId, onLeave }: { userId: string | undefined; onLeave: () => void }) {
  const say = useSay();
  const { t } = useTranslation('emergency');
  const [answer, setAnswer] = useState<Answer | null>(null);

  const choose = (picked: Answer) => {
    setAnswer(picked);
    if (!userId) return;
    void supabase.from('module_feedback')
      .insert({ user_id: userId, tool_type: 'needs_right_now', response: { better: 'yes', same: 'somewhat', worse: 'no' }[picked] })
      .then(({ error }) => { if (error) console.warn('needs answer not saved', error.code); });
  };

  if (!answer) {
    return (
      <div className="mx-auto max-w-2xl">
        <h1 className={stepHeading}>{say('How do you feel now?')}</h1>
        <div className="mt-7 grid gap-3">
          {([['better', say('Better')], ['same', say('About the same')], ['worse', say('Worse')]] as const).map(([id, label]) => (
            <button key={id} type="button" onClick={() => choose(id)} className="min-h-[62px] rounded-[20px] border border-card-border bg-card px-5 text-start text-[17px] font-semibold text-foreground transition-colors hover:bg-muted/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">{label}</button>
          ))}
        </div>
        <p className="mt-6 text-[15px] text-muted-foreground">{t('sequencePage.v2.inDanger', 'In danger right now?')}{' '}<Link to="/get-help" className="font-semibold text-forest underline underline-offset-4 dark:text-foreground">{t('sequencePage.v2.getHelpNow', 'Get help now')}</Link></p>
      </div>
    );
  }
  const finish = <button type="button" onClick={onLeave} className={answer === 'better' ? mainButton : quietButton}>{say('Finish')}</button>;
  return (
    <div className="mx-auto max-w-2xl" role="status">
      <h1 className={stepHeading}>{answer === 'better' ? say("That's good to hear") : answer === 'same' ? say("That's all right") : say("Let's not leave it there")}</h1>
      <p className="mt-3 text-[17px] leading-relaxed text-foreground">
        {answer === 'better' ? say('Remember what you did today. You can do it again the next time it gets hard.')
          : answer === 'same' ? say('Some things take more than one try, or another person. Talking it through can help.')
            : say('When something makes it worse, the next step is a person. You can reach one now.')}
      </p>
      <StepActions>
        {answer === 'same' && <Link to="/support-chat" className={mainButton}>{say('Talk it through with Thera')}</Link>}
        {answer === 'worse' && <><Link to="/get-help" className={mainButton}>{say('Get help now')}</Link><Link to="/support-chat" className={quietButton}>{say('Talk it through with Thera')}</Link></>}
        {finish}
      </StepActions>
    </div>
  );
}
