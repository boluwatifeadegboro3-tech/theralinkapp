import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { TIPPSkillTool } from '@/components/tools/emotional-regulation';
import { ToolFrame, type ToolStage } from '@/components/tools/toolFrame';
import { PhotoHeader } from '@/components/layout/PhotoHeader';
import HERO from '@/assets/topic-anxiety.webp';
import { usePageMeta } from '@/hooks/usePageMeta';
import { useSay } from '@/i18n/plain';

/** /tools/tipp: the Toolkit's TIPP exercise at its own address, for links from reads and Moments. */
export default function TIPP() {
  const say = useSay();
  const { t } = useTranslation('tools');
  usePageMeta({
    title: 'TIPP · Theralink',
    description: 'A four-step DBT physiological reset for overwhelming emotion.',
  });
  const [stage, setStage] = useState<ToolStage | null>('intro');
  const frame = useMemo(() => ({ setStage, leave: () => {}, setUnsaved: () => {} }), []);

  return (
    <div className="min-h-screen bg-background pb-28">
      <main className="mx-auto w-full max-w-2xl px-4 pt-4">
        {stage === 'intro' && (
          <PhotoHeader
            image={HERO}
            title={t('tippSkillTool.title')}
            subtitle={t('tippSkillTool.description')}
            back={{ fallback: '/dashboard', label: say('Back') }}
          />
        )}
        <div className={stage === 'intro' ? 'mt-4' : undefined}>
          <ToolFrame.Provider value={frame}><TIPPSkillTool /></ToolFrame.Provider>
        </div>
      </main>
    </div>
  );
}
