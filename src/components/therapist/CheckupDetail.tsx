import { useTranslation } from 'react-i18next';
import { ChevronDown } from 'lucide-react';
import { AssessmentTrendChart } from '@/components/assessments/AssessmentTrendChart';
import {
  getAssessmentInfo, getDASS21Subscores, getDASS21SubscoreSeverity, getSeverityLabel, isSelfHarmQuestion, reportsSelfHarm, type ClinicalAssessment,
} from '@/hooks/useClinicalAssessments';
import { format } from '@/lib/dateFormat';
import { useSay } from '@/i18n/plain';

/** Each question with the answer given; for DASS-21, the three parts first. */
function Answers({ result }: { result: ClinicalAssessment }) {
  const { t } = useTranslation('assessments');
  const info = getAssessmentInfo(t, result.assessment_type);
  const parts = result.assessment_type === 'dass21' ? getDASS21Subscores(result.responses) : null;
  return (
    <>
      {parts && (
        <div className="mb-3 text-[15px]">
          <dl className="space-y-1.5">
          {([['depression', t('results.subscaleDepression')], ['anxiety', t('results.subscaleAnxiety')], ['stress', t('results.subscaleStress')]] as const).map(([key, label]) => (
            <div key={key} className="flex justify-between gap-3">
              <dt className="font-semibold text-foreground">{label}</dt>
              <dd className="text-foreground">{parts[key]}, {getSeverityLabel(t, getDASS21SubscoreSeverity(key, parts[key]))}</dd>
            </div>
          ))}
          </dl>
          <p className="pt-1 text-[13px] text-muted-foreground">{t('results.dass21Norm')}</p>
        </div>
      )}
      <dl className="divide-y divide-border">
        {info.questions.map((q, i) => {
          const serious = isSelfHarmQuestion(result.assessment_type, i) && reportsSelfHarm(result.assessment_type, result.responses);
          return (
            <div key={q.id} className={`py-3 text-[14.5px] leading-relaxed ${serious ? 'text-destructive' : ''}`}>
              <dt className={serious ? '' : 'text-muted-foreground'}>{q.text}</dt>
              <dd className={`font-semibold ${serious ? '' : 'text-foreground'}`}>{info.responseOptions[result.responses[i]]?.label || t('results.notAvailable')}</dd>
            </div>
          );
        })}
      </dl>
    </>
  );
}

/** One check-up, opened by the therapist: how it moved over three or more times, the latest answers, then each earlier time. `results` are newest first. */
export default function CheckupDetail({ results }: { results: ClinicalAssessment[] }) {
  const say = useSay();
  const { t } = useTranslation('assessments');
  const [latest, ...earlier] = results;
  const info = getAssessmentInfo(t, latest.assessment_type);
  return (
    <div className="space-y-3">
      {results.length > 2 && <AssessmentTrendChart assessments={results} type={latest.assessment_type} />}
      <Answers result={latest} />
      {earlier.map((a) => (
        <details key={a.id} className="group rounded-[18px] border border-card-border">
          <summary className="flex min-h-[52px] cursor-pointer list-none items-center justify-between gap-3 px-4 py-2 text-[15px] text-foreground [&::-webkit-details-marker]:hidden">
            <span>{format(new Date(a.created_at), 'd MMM yyyy')}: {say('{{score}} of {{max}}', { score: a.total_score, max: info.maxScore })}, {getSeverityLabel(t, a.severity, a.assessment_type === 'who5')}</span>
            <ChevronDown className="h-4 w-4 shrink-0 text-muted-foreground transition-transform group-open:rotate-180" aria-hidden="true" />
          </summary>
          <div className="px-4 pb-3"><Answers result={a} /></div>
        </details>
      ))}
    </div>
  );
}
