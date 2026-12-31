import { Link, useSearchParams } from 'react-router-dom';
import { Trans, useTranslation } from 'react-i18next';
import type { TFunction } from 'i18next';
import type { ReactNode } from 'react';
import { AdminList, AdminRow } from '@/components/admin/AdminList';
import { LegalPage } from '@/components/legal/LegalPage';
import { usePageMeta } from '@/hooks/usePageMeta';
import { useBackOverride } from '@/lib/backOverride';
import { useSay } from '@/i18n/plain';

const LAST_REVIEWED = 'May 12, 2026';
const ICO_NUMBER = import.meta.env.VITE_ICO_REGISTRATION_NUMBER as string | undefined;

const PARTS = ['who', 'ai', 'rights', 'stored', 'encryption', 'account', 'wrong', 'companies', 'notyet', 'documents'] as const;
type Part = (typeof PARTS)[number];

function getSubprocessors(t: TFunction) {
  return [
    { name: t('securityPrivacy.subprocessors.row1Name'), purpose: t('securityPrivacy.subprocessors.row1Purpose'), region: t('securityPrivacy.subprocessors.row1Region') },
    { name: t('securityPrivacy.subprocessors.row2Name'), purpose: t('securityPrivacy.subprocessors.row2Purpose'), region: t('securityPrivacy.subprocessors.row2Region') },
    { name: t('securityPrivacy.subprocessors.row3Name'), purpose: t('securityPrivacy.subprocessors.row3Purpose'), region: t('securityPrivacy.subprocessors.row3Region') },
    { name: t('securityPrivacy.subprocessors.row4Name'), purpose: t('securityPrivacy.subprocessors.row4Purpose'), region: t('securityPrivacy.subprocessors.row4Region') },
    { name: t('securityPrivacy.subprocessors.row5Name'), purpose: t('securityPrivacy.subprocessors.row5Purpose'), region: t('securityPrivacy.subprocessors.row5Region') },
    { name: t('securityPrivacy.subprocessors.row6Name'), purpose: t('securityPrivacy.subprocessors.row6Purpose'), region: t('securityPrivacy.subprocessors.row6Region') },
    { name: t('securityPrivacy.subprocessors.row7Name'), purpose: t('securityPrivacy.subprocessors.row7Purpose'), region: t('securityPrivacy.subprocessors.row7Region') },
    { name: t('securityPrivacy.subprocessors.row8Name'), purpose: t('securityPrivacy.subprocessors.row8Purpose'), region: t('securityPrivacy.subprocessors.row8Region') },
  ];
}

/** Four promises and a short list; each part opens on its own page in the address (`?part=`). */
export default function SecurityPrivacy() {
  const say = useSay();
  const { t } = useTranslation('legal');
  const [params, setParams] = useSearchParams();
  const part = PARTS.find((p) => p === params.get('part'));

  usePageMeta({
    title: t('securityPrivacy.pageTitle'),
    description: t('securityPrivacy.pageDescription'),
  });
  useBackOverride(part ? () => setParams({}, { replace: true }) : null);

  const titles: Record<Part, string> = {
    who: say('Who can see what you write'),
    ai: say('AI and your information'),
    rights: t('securityPrivacy.section9.title'),
    stored: say('Where it is stored'),
    encryption: t('securityPrivacy.section4.title'),
    account: say('Keeping your account safe'),
    wrong: t('securityPrivacy.section11.title'),
    companies: say('Companies we work with'),
    notyet: say('What we do not have yet'),
    documents: say('Documents'),
  };

  const bodies: Record<Part, ReactNode> = {
    who: (
      <>
        <p><Trans t={t} i18nKey="securityPrivacy.section6.bullet5" components={{ 1: <strong className="text-foreground" /> }} /></p>
        <section className="space-y-3">
          <h2>{t('securityPrivacy.section2.title')}</h2>
          <ul className="list-disc pl-5 space-y-1.5">
            <li>{t('securityPrivacy.section2.bullet1')}</li>
            <li>{t('securityPrivacy.section2.bullet2')}</li>
            <li>{t('securityPrivacy.section2.bullet3')}</li>
            <li>{t('securityPrivacy.section2.bullet4')}</li>
          </ul>
        </section>
        <section className="space-y-3">
          <h2>{t('securityPrivacy.section8.title')}</h2>
          <ul className="list-disc pl-5 space-y-1.5">
            <li>{t('securityPrivacy.section8.bullet1')}</li>
            <li>{t('securityPrivacy.section8.bullet2')}</li>
            <li>{t('securityPrivacy.section8.bullet3')}</li>
          </ul>
        </section>
      </>
    ),
    ai: (
      <>
        <p>
          {t('securityPrivacy.section3.body')}
        </p>
        <p>
          <Trans
            t={t}
            i18nKey="securityPrivacy.section3.readMore"
            components={{ 1: <Link to="/ai-transparency" className="text-primary hover:underline" /> }}
          />
        </p>
        <ul className="list-disc space-y-1.5 pl-5">
          <li>{t('securityPrivacy.section8.bullet2')}</li>
        </ul>
      </>
    ),
    rights: (
      <>
        <p>{t('securityPrivacy.section9.intro')}</p>
        <ul className="list-disc pl-5 space-y-1.5">
          <li>{t('securityPrivacy.section9.bullet1')}</li>
          <li>{t('securityPrivacy.section9.bullet2')}</li>
          <li>{t('securityPrivacy.section9.bullet3')}</li>
          <li>{t('securityPrivacy.section9.bullet4')}</li>
          <li>{t('securityPrivacy.section9.bullet5')}</li>
        </ul>
        <p>
          <Trans
            t={t}
            i18nKey="securityPrivacy.section9.contactLine"
            components={{ 1: <a className="text-primary hover:underline" href="mailto:info@theralinkapp.me" /> }}
          />
        </p>
      </>
    ),
    stored: (
      <>
        <p>
          {t('securityPrivacy.section1.body')}
        </p>
        <section className="space-y-3">
          <h2>{t('securityPrivacy.section7.title')}</h2>
          <p>
            {t('securityPrivacy.section7.body')}
          </p>
        </section>
      </>
    ),
    encryption: (
      <>
        <p>
          <Trans t={t} i18nKey="securityPrivacy.section4.transit" components={{ 1: <strong className="text-foreground" /> }} />
        </p>
        <p>
          <Trans t={t} i18nKey="securityPrivacy.section4.atRest" components={{ 1: <strong className="text-foreground" /> }} />
        </p>
        <p>
          <Trans t={t} i18nKey="securityPrivacy.section4.e2eeNote" components={{ 1: <strong className="text-foreground" /> }} />
        </p>
        <section className="space-y-3">
          <h2>{t('securityPrivacy.section5.title')}</h2>
          <ul className="list-disc pl-5 space-y-1.5">
            <li>{t('securityPrivacy.section5.bullet1')}</li>
            <li>{t('securityPrivacy.section5.bullet2')}</li>
            <li>{t('securityPrivacy.section5.bullet3')}</li>
            <li>{t('securityPrivacy.section5.bullet4')}</li>
            <li>{t('securityPrivacy.section5.bullet5')}</li>
          </ul>
        </section>
      </>
    ),
    account: (
      <>
        <ul className="list-disc pl-5 space-y-1.5">
          <li><Trans t={t} i18nKey="securityPrivacy.section6.bullet1" components={{ 1: <strong className="text-foreground" /> }} /></li>
          <li><Trans t={t} i18nKey="securityPrivacy.section6.bullet2" components={{ 1: <strong className="text-foreground" /> }} /></li>
          <li><Trans t={t} i18nKey="securityPrivacy.section6.bullet3" components={{ 1: <strong className="text-foreground" /> }} /></li>
          <li><Trans t={t} i18nKey="securityPrivacy.section6.bullet4" components={{ 1: <strong className="text-foreground" /> }} /></li>
          <li><Trans t={t} i18nKey="securityPrivacy.section6.bullet6" components={{ 1: <strong className="text-foreground" /> }} /></li>
        </ul>
      </>
    ),
    wrong: (
      <>
        <p>
          {t('securityPrivacy.section11.body')}
        </p>
        <p>
          <Trans
            t={t}
            i18nKey="securityPrivacy.section11.linksLine"
            components={{
              1: <Link to="/security/incident-response" className="text-primary hover:underline" />,
              2: <Link to="/security/responsible-disclosure" className="text-primary hover:underline" />,
            }}
          />
        </p>
      </>
    ),
    companies: (
      <>
        <p>{t('securityPrivacy.section10.intro')}</p>
        <dl className="divide-y divide-border/60 rounded-[22px] border border-card-border bg-card px-5">
          {getSubprocessors(t).map((s) => (
            <div key={s.name} className="py-4">
              <dt className="text-[16px] font-semibold text-foreground">{s.name}</dt>
              <dd className="mt-1 text-[15px] leading-relaxed text-muted-foreground">{s.purpose}</dd>
              <dd className="mt-1 text-[14px] text-muted-foreground">{t('securityPrivacy.subprocessors.headerRegion')}: {s.region}</dd>
            </div>
          ))}
        </dl>
      </>
    ),
    notyet: (
      <>
        <p>
          {t('securityPrivacy.section13.body')}
        </p>
      </>
    ),
    documents: (
      <>
        <ul className="list-disc pl-5 space-y-1.5">
          <li><Link to="/privacy-policy" className="text-primary hover:underline">{t('securityPrivacy.section12.linkPrivacyPolicy')}</Link></li>
          <li><Link to="/dpa" className="text-primary hover:underline">{t('securityPrivacy.section12.linkDpa')}</Link></li>
          <li><Link to="/dpia" className="text-primary hover:underline">{t('securityPrivacy.section12.linkDpia')}</Link></li>
          <li><Link to="/safeguarding" className="text-primary hover:underline">{t('securityPrivacy.section12.linkSafeguarding')}</Link></li>
          <li><Link to="/acceptable-use" className="text-primary hover:underline">{t('securityPrivacy.section12.linkAcceptableUse')}</Link></li>
          <li><Link to="/terms" className="text-primary hover:underline">{t('securityPrivacy.section12.linkTerms')}</Link></li>
        </ul>
        {ICO_NUMBER && (
          <p className="text-sm">
            <Trans
              t={t}
              i18nKey="securityPrivacy.section12.icoLine"
              values={{ number: ICO_NUMBER }}
              components={{ 1: <strong className="text-foreground" /> }}
            />
          </p>
        )}
        <p className="text-sm">
          {t('securityPrivacy.section12.contactLabel')}{' '}
          <a className="text-primary hover:underline" href="mailto:info@theralinkapp.me">
            info@theralinkapp.me
          </a>
        </p>
      </>
    ),
  };

  if (part) return <LegalPage key={part} back="/trust" title={titles[part]}>{bodies[part]}</LegalPage>;

  const groups: { label: string; parts: Part[] }[] = [
    { label: say('About you'), parts: ['who', 'ai', 'rights'] },
    { label: say('How we protect it'), parts: ['stored', 'encryption', 'account', 'wrong'] },
    { label: say('For organisations and therapists'), parts: ['companies', 'notyet', 'documents'] },
  ];
  const promises = [
    say('What you write is private until you choose to share it.'),
    say('We never sell your information.'),
    say('We never use what you write to train AI.'),
    say('You can delete your account at any time.'),
  ];

  return (
    <LegalPage key="all" back="/trust" title={t('securityPrivacy.title')} intro={say('The short version first. Open anything you want to know more about.')}>
      <ul className="divide-y divide-white/20 rounded-[22px] bg-[#1f4736] px-5 py-2">
        {promises.map((promise) => (
          <li key={promise} className="py-3"><span className="text-[16px] text-white">{promise}</span></li>
        ))}
      </ul>
      {groups.map((group) => (
        <div key={group.label}>
          <p className="mb-2.5 px-1">{group.label}</p>
          <AdminList label={group.label}>
            {group.parts.map((p) => <AdminRow key={p} title={titles[p]} onClick={() => setParams({ part: p })} />)}
          </AdminList>
        </div>
      ))}
      <div className="space-y-2">
        <p>
<Trans
                  t={t}
                  i18nKey="securityPrivacy.section14.body"
                  components={{
                    1: <a className="text-primary hover:underline" href="mailto:info@theralinkapp.me" />,
                    2: <Link to="/security-faq" className="text-primary hover:underline" />,
                  }}
                />
        </p>
        <p>{t('securityPrivacy.lastReviewed', { date: LAST_REVIEWED })}</p>
      </div>
    </LegalPage>
  );
}
