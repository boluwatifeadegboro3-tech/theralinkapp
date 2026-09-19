import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Mail, Users, MessageCircleHeart } from 'lucide-react';
import { MomentChrome } from '@/components/moments/MomentChrome';
import { MomentReflection } from '@/components/moments/MomentReflection';
import { usePageMeta } from '@/hooks/usePageMeta';

const INK = '#3a2c1d';
const SOFT = 'rgba(58,44,29,0.62)';

/** 06 · I'm lonely — warm cream-amber. The unsent letter is the primary tool. */
export default function Lonely() {
  usePageMeta({ title: 'Feeling lonely. Theralink', description: '' });
  const { t } = useTranslation('moments');
  const navigate = useNavigate();
  const [letter, setLetter] = useState('');
  const [writing, setWriting] = useState(false);
  const [done, setDone] = useState(false);

  const card = {
    background: 'rgba(255,255,255,0.5)',
    border: '1px solid rgba(58,44,29,0.12)',
    color: INK,
  };

  return (
    <MomentChrome
      background="linear-gradient(180deg, #f6ead6 0%, #f0dfc4 55%, #f5e8d5 100%)"
      labelColor="rgba(58,44,29,0.42)"
    >
      {!done ? (
        <div className="pt-4">
          <h1 className="text-[26px] leading-tight" style={{ fontFamily: "'Cormorant Garamond', serif", color: INK }}>
            {t('lonely.headingPlain')} <em>{t('lonely.headingEmphasis')}</em>
          </h1>
          <p className="text-[13.5px] mt-2" style={{ color: SOFT }}>
            {t('lonely.subtitle')}
          </p>
          <p
            className="text-[14px] italic mt-5 mb-6"
            style={{ fontFamily: "'Cormorant Garamond', serif", color: 'rgba(58,44,29,0.8)' }}
          >
            “{t('lonely.quote')}”
          </p>

          {!writing ? (
            <button
              type="button"
              onClick={() => setWriting(true)}
              className="w-full rounded-2xl px-4 py-4 text-left flex items-start gap-3"
              style={card}
            >
              <Mail className="h-4 w-4 mt-0.5 shrink-0" strokeWidth={1.5} />
              <span>
                <span className="block text-[14px]">{t('lonely.writeLetterTitle')}</span>
                <span className="block text-[12.5px]" style={{ color: SOFT }}>
                  {t('lonely.writeLetterBody')}
                </span>
              </span>
            </button>
          ) : (
            <div className="rounded-2xl p-4" style={card}>
              <p className="text-[13px] mb-2" style={{ color: SOFT }}>{t('lonely.dearPrefix')}</p>
              <textarea
                autoFocus
                value={letter}
                onChange={(e) => setLetter(e.target.value)}
                rows={8}
                placeholder={t('lonely.letterPlaceholder')}
                className="w-full rounded-xl p-3 text-[14px] bg-transparent outline-none resize-none"
                style={{ border: '1px solid rgba(58,44,29,0.16)', color: INK }}
              />
              <button
                type="button"
                onClick={() => setDone(true)}
                className="mt-3 w-full rounded-full py-2.5 text-[13px]"
                style={{ background: 'rgba(58,44,29,0.1)', border: '1px solid rgba(58,44,29,0.18)', color: INK }}
              >
                {t('lonely.keepItUnsent')}
              </button>
            </div>
          )}

          <div className="rounded-2xl px-4 py-4 mt-2.5 flex items-start gap-3" style={card}>
            <Users className="h-4 w-4 mt-0.5 shrink-0" strokeWidth={1.5} />
            <div>
              <p className="text-[14px]">{t('lonely.connectionTitle')}</p>
              <p className="text-[12.5px]" style={{ color: SOFT }}>
                {t('lonely.connectionBody')}
              </p>
              <button
                type="button"
                onClick={() => navigate('/circles')}
                className="mt-2 text-[12.5px] underline"
                style={{ color: '#8a5a20' }}
              >
                {t('lonely.sitInCircle')}
              </button>
            </div>
          </div>

          <button
            type="button"
            onClick={() => navigate('/thera?from=moment_lonely')}
            className="w-full rounded-2xl px-4 py-4 mt-2.5 text-left flex items-start gap-3"
            style={card}
          >
            <MessageCircleHeart className="h-4 w-4 mt-0.5 shrink-0" strokeWidth={1.5} />
            <span>
              <span className="block text-[14px]">{t('lonely.talkToThera')}</span>
              <span className="block text-[12.5px]" style={{ color: SOFT }}>
                {t('lonely.talkToTheraBody')}
              </span>
            </span>
          </button>

          <button type="button" onClick={() => setDone(true)} className="w-full mt-5 text-[12.5px] underline" style={{ color: SOFT }}>
            {t('lonely.enoughForNow')}
          </button>
        </div>
      ) : (
        <div className="flex-1 flex flex-col items-center justify-center pt-8 text-center">
          <p className="text-[22px] italic" style={{ fontFamily: "'Cormorant Garamond', serif", color: INK }}>
            {t('lonely.done')}
          </p>
          <MomentReflection
            momentId="lonely"
            pillBg="rgba(255,255,255,0.55)"
            pillBorder="rgba(58,44,29,0.14)"
            pillText={INK}
            accentColor="#a8722c"
          />
        </div>
      )}
    </MomentChrome>
  );
}
