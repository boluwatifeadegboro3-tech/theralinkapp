import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { PausableLink } from '@/components/layout/PausableLink';
import { useTranslation } from 'react-i18next';
import { ArrowLeft, ChevronDown, ChevronRight } from 'lucide-react';
import photo from '@/assets/auth-forest-lake.webp';
import { TherapistPhotoImg } from '@/components/common/TherapistPhoto';
import { LoadFailed } from '@/components/common/LoadFailed';
import { DesktopShell } from '@/components/layout/DesktopShell';
import { MobileBottomNav } from '@/components/MobileBottomNav';
import { useShellBackBar } from '@/components/layout/shellContext';
import { useTherapistRequests, type TherapistRow } from '@/hooks/useTherapistRequests';
import { useTherapistInvites, INVITE_STATUS_LABEL } from '@/hooks/useTherapistInvites';
import { dateLanguage } from '@/lib/dateFormat';
import { useSay } from '@/i18n/plain';

const day = (iso: string) => new Date(iso).toLocaleDateString(dateLanguage(), { day: 'numeric', month: 'long' });
const quiet = 'ms-auto min-h-11 shrink-0 rounded-lg px-1 text-[15px] font-semibold text-forest hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-50 dark:text-foreground';
const line = 'flex min-h-[60px] items-center gap-3 rounded-lg px-1 py-3 text-[16px] font-semibold text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring';

function Person({ name, photo: src, note, children }: { name: string; photo?: string | null; note: string; children?: ReactNode }) {
  return (
    <li className="flex flex-wrap items-center gap-x-3.5 gap-y-1 border-t border-border py-3.5 first:border-t-0">
      <TherapistPhotoImg
        src={src ?? null}
        alt=""
        className="h-12 w-12 shrink-0 rounded-full object-cover"
        fallback={<span aria-hidden="true" className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-forest font-display text-[20px] text-forest-foreground">{name.replace(/^(dr|prof)\.?\s+/i, '').slice(0, 1).toUpperCase()}</span>}
      />
      <div className="min-w-0 flex-1 basis-32">
        <p className="break-words text-[16px] font-semibold text-foreground"><bdi>{name}</bdi></p>
        <p className="text-[14px] leading-snug text-muted-foreground">{note}</p>
      </div>
      {children}
    </li>
  );
}

const card = 'rounded-[20px] border border-border bg-card px-4';

function AskedRows({ rows, busy, onCancel }: { rows: TherapistRow[]; busy: string | null; onCancel: (id: string) => void }) {
  const say = useSay();
  return (
    <>
      {rows.map((r) => (
        <Person key={r.id} name={r.name} photo={r.photo} note={say('Asked on {{date}}', { date: day(r.date) })}>
          <button type="button" className={quiet} disabled={busy !== null} onClick={() => onCancel(r.id)} aria-label={say('Cancel your request to {{name}}', { name: r.name })}>{say('Cancel')}</button>
        </Person>
      ))}
    </>
  );
}

/** For someone who already has a therapist: anyone else they have asked. Shows nothing when there is no one. */
export function WaitingRequests() {
  const say = useSay();
  const { asked, busy, failed, load, cancelRequest } = useTherapistRequests();
  if (failed) return <LoadFailed onRetry={() => void load()} />;
  if (asked.length === 0) return null;
  return (
    <section aria-labelledby="waiting-requests">
      <h2 id="waiting-requests" className="mb-2 font-display text-xl text-foreground">{say('Waiting for a reply')}</h2>
      <ul className={card}><AskedRows rows={asked} busy={busy} onCancel={(id) => void cancelRequest(id)} /></ul>
    </section>
  );
}

/** My therapist before there is one: two ways to get one, and who has been asked so far. */
export function BeforeTherapist(props: { onBack: () => void; pendingName?: string | null }) {
  return (
    <div className="min-h-screen bg-background pb-24 md:pb-0">
      <DesktopShell><Choices {...props} /></DesktopShell>
      <MobileBottomNav />
    </div>
  );
}

function Choices({ onBack, pendingName }: { onBack: () => void; pendingName?: string | null }) {
  const say = useSay();
  const { t } = useTranslation('common');
  const { t: tD } = useTranslation('dashboard');
  const inShell = useShellBackBar();
  const requests = useTherapistRequests();
  const sent = useTherapistInvites();
  const { asked, invitedBy, past } = requests;
  const myInvites = sent.invites.filter((i) => i.status !== 'accepted');
  const pending = pendingName && asked.length === 0 ? pendingName : null;
  const waiting = asked.length > 0 || myInvites.length > 0 || !!pending;
  const ready = requests.loaded && sent.loaded;
  const failed = requests.failed || sent.failed;
  const someone = waiting || invitedBy.length > 0;

  return (
      <main className="md:px-8 md:py-8">
        {/* One level down: the app widens any width-capped block placed directly in a page. */}
        <div>
          <div className="mx-auto max-w-5xl md:grid md:grid-cols-2 md:gap-10">
            <div className="relative h-[250px] overflow-hidden md:h-[480px] md:rounded-[26px]">
              <img src={photo} alt="" width={900} height={1575} className="h-full w-full object-cover object-[50%_60%]" />
              <button type="button" onClick={onBack} aria-label={t('actions.back')} className={`absolute left-4 top-4 grid h-11 w-11 place-items-center rounded-full bg-background/90 text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${inShell ? 'md:hidden' : ''}`}>
                <ArrowLeft className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            <div className="px-6 pb-10 pt-7 md:px-0 md:pt-4" aria-busy={!ready}>
              <h1 className="font-display text-[32px] leading-[1.16] text-foreground md:text-[40px]">
                {invitedBy.length > 0 ? say('You have an invitation') : waiting ? say('Waiting for a reply') : say('Someone in your corner')}
              </h1>
              {!someone && <p className="mt-2.5 text-[17px] leading-relaxed text-muted-foreground">{say('A real person to talk to, when you want one.')}</p>}

              {failed && <LoadFailed className="mt-5" onRetry={() => { void requests.load(); void sent.load(); }} />}

              {invitedBy.length > 0 && (
                <ul className={`${card} mt-5`}>
                  {invitedBy.map((r) => (
                    <Person key={r.id} name={r.name} photo={r.photo} note={tD('pendingInvitationsCard.invitedYouToConnect')}>
                      <Link to={`/invite/${r.token}`} className={`${quiet} inline-flex items-center`}>{tD('pendingInvitationsCard.review')}</Link>
                    </Person>
                  ))}
                </ul>
              )}

              {waiting && (
                <>
                  {invitedBy.length > 0 && <h2 className="mt-7 font-display text-xl text-foreground">{say('Waiting for a reply')}</h2>}
                  <ul className={`${card} ${invitedBy.length > 0 ? 'mt-2' : 'mt-5'}`}>
                    {pending && <Person name={pending} note={t('myTherapist.invitationPending')} />}
                    <AskedRows rows={asked} busy={requests.busy} onCancel={(id) => void requests.cancelRequest(id)} />
                    {myInvites.map((i) => {
                      const name = i.therapist_name || i.therapist_email;
                      return (
                        <Person key={i.id} name={name} note={i.status === 'sent' ? say('Invitation sent') : say(INVITE_STATUS_LABEL[i.status] ?? i.status)}>
                          {i.status === 'sent' && (
                            <div className="ms-auto flex gap-4">
                              {i.sharing_agreement_id && <button type="button" className={quiet} disabled={sent.busy !== null} onClick={() => void sent.sendAgain(i.id)}>{say('Send again')}</button>}
                              <button type="button" className={quiet} disabled={sent.busy !== null} onClick={() => void sent.cancel(i.id)} aria-label={say('Cancel invitation to {{name}}', { name })}>{say('Cancel')}</button>
                            </div>
                          )}
                        </Person>
                      );
                    })}
                  </ul>
                </>
              )}

              <div className="mt-6">
                {someone ? (
                  <>
                    <PausableLink to="/therapists" className={line}><span className="flex-1">{say('Find another therapist')}</span><ChevronRight className="h-4 w-4 text-muted-foreground rtl:rotate-180" aria-hidden="true" /></PausableLink>
                    <Link to="/client-sharing-agreement" className={`${line} border-t border-border`}><span className="flex-1">{say('Invite my therapist')}</span><ChevronRight className="h-4 w-4 text-muted-foreground rtl:rotate-180" aria-hidden="true" /></Link>
                  </>
                ) : (
                  <>
                    <PausableLink to="/therapists" className="flex min-h-14 items-center justify-center rounded-full bg-forest px-6 py-3 text-center text-[17px] font-semibold leading-snug text-forest-foreground hover:bg-forest/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2">{say('Find a therapist')}</PausableLink>
                    <Link to="/client-sharing-agreement" className={`${line} mt-3`}>
                      <span className="flex-1">{say('Already seeing someone?')}<span className="mt-0.5 block text-[15px] font-normal text-muted-foreground">{say('Invite your therapist to Theralink')}</span></span>
                      <ChevronRight className="h-4 w-4 text-muted-foreground rtl:rotate-180" aria-hidden="true" />
                    </Link>
                  </>
                )}
                {past.length > 0 && (
                  <details id="requests" className="group border-t border-border">
                    <summary className={`${line} cursor-pointer list-none [&::-webkit-details-marker]:hidden`}>
                      <span className="flex-1">{say('Past requests')}</span>
                      <ChevronDown className="h-4 w-4 text-muted-foreground transition-transform group-open:rotate-180" aria-hidden="true" />
                    </summary>
                    <ul className="px-1 pb-4">
                      {past.map((r) => (
                        <li key={r.id} className="py-2.5">
                          <p className="text-[16px] font-medium text-foreground"><bdi>{r.name}</bdi></p>
                          <p className="text-[14px] leading-snug text-muted-foreground">{r.what} {day(r.date)}</p>
                        </li>
                      ))}
                    </ul>
                  </details>
                )}
              </div>
            </div>
          </div>
        </div>
      </main>
  );
}
