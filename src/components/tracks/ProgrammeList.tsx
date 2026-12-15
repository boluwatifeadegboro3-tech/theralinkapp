import { Button } from '@/components/ui/button';
import { PhotoHeader } from '@/components/layout/PhotoHeader';
import headerPhoto from '@/assets/home-valley.webp';
import { programmePhotoMap, featuredProgrammes } from '@/lib/programmePhotos';

export interface StartedProgramme {
  track_id: string;
  last_module_id: string | null;
  last_lesson_index: number;
}

interface ProgrammeListProps {
  tracks: { id: string; name: string }[];
  started: StartedProgramme[];
  getTrackModules: (trackId: string) => { id: string; title: string; order_index: number }[];
  getTrackProgress: (trackId: string) => number;
  onResume: (row: StartedProgramme) => void;
  onOpen: (trackId: string) => void;
  onBrowse: () => void;
}

/** "My programme": the course in progress first, other started ones below, popular courses when none is started. */
export function ProgrammeList({ tracks, started, getTrackModules, getTrackProgress, onResume, onOpen, onBrowse }: ProgrammeListProps) {
  const photos = programmePhotoMap(tracks);
  const startedRows = started.filter((row) => tracks.some((tr) => tr.id === row.track_id));
  const [current, ...others] = startedRows;
  const moduleCount = (trackId: string) => getTrackModules(trackId).length;
  const currentInfo = (() => {
    if (!current) return null;
    const track = tracks.find((tr) => tr.id === current.track_id)!;
    const trackModules = [...getTrackModules(track.id)].sort((x, y) => x.order_index - y.order_index);
    const last = trackModules.find((m) => m.id === current.last_module_id);
    const position = last ? trackModules.indexOf(last) + 1 : 1;
    return { track, total: trackModules.length, position, last, pct: getTrackProgress(track.id) };
  })();
  const featured = featuredProgrammes(tracks);
  const popular = [...featured, ...tracks.filter((tr) => !featured.includes(tr))].slice(0, 4);
  const sectionLabel = 'mx-1 mb-2.5 font-sans text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground';

  return (
      <>
        <PhotoHeader
          image={headerPhoto}
          kicker="Your courses"
          title="My programme"
          subtitle={currentInfo ? 'Pick up where you left off.' : 'Short courses, one lesson at a time.'}
          back={{ fallback: '/dashboard', label: 'Back' }}
        />
        <div className="mx-auto max-w-3xl px-5 pt-6">
          {currentInfo ? (
            <>
              <section aria-labelledby="continue-heading">
                <h2 id="continue-heading" className={sectionLabel}>Continue</h2>
                <div className="overflow-hidden rounded-3xl border border-border bg-card">
                  <div className="relative h-40 sm:h-48">
                    <img src={photos.get(currentInfo.track.id)} alt="" className="absolute inset-0 h-full w-full object-cover" />
                    <div className="absolute inset-0 bg-gradient-to-b from-transparent to-forest/80" aria-hidden="true" />
                    <p className="absolute inset-x-5 bottom-4 font-serif text-2xl leading-tight text-primary-foreground">{currentInfo.track.name}</p>
                  </div>
                  <div className="p-5">
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-muted" aria-hidden="true">
                      <div className="h-full rounded-full bg-forest" style={{ width: `${currentInfo.pct}%` }} />
                    </div>
                    <p className="mt-2 flex justify-between text-sm text-muted-foreground">
                      <span>{currentInfo.pct === 100 ? 'Finished' : `Module ${currentInfo.position} of ${currentInfo.total}`}</span>
                      <span>{currentInfo.pct}%</span>
                    </p>
                    {currentInfo.last && (
                      <>
                        <p className="mt-4 text-xs font-bold uppercase tracking-[0.12em] text-muted-foreground">Up next</p>
                        <p className="mt-1 font-semibold text-foreground">{currentInfo.last.title}</p>
                        <p className="text-sm text-muted-foreground">Page {current.last_lesson_index + 1}</p>
                      </>
                    )}
                    <Button className="mt-5 h-12 w-full rounded-full text-base" onClick={() => onResume(current)}>
                      Continue
                    </Button>
                  </div>
                </div>
              </section>

              {others.length > 0 && (
                <section aria-labelledby="also-heading" className="mt-7">
                  <h2 id="also-heading" className={sectionLabel}>Also started</h2>
                  <ul className="space-y-2">
                    {others.map((row) => {
                      const track = tracks.find((tr) => tr.id === row.track_id)!;
                      const pct = getTrackProgress(track.id);
                      return (
                        <li key={row.track_id}>
                          <button
                            type="button"
                            onClick={() => onResume(row)}
                            className="flex w-full items-center gap-4 rounded-2xl border border-border bg-card p-2.5 pr-4 text-left transition-colors hover:bg-muted/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                          >
                            <img src={photos.get(track.id)} alt="" className="h-14 w-14 shrink-0 rounded-xl object-cover" />
                            <span className="min-w-0 flex-1">
                              <span className="block font-semibold text-foreground">{track.name}</span>
                              <span className="block text-sm text-muted-foreground">{moduleCount(track.id)} modules</span>
                            </span>
                            <span className="text-sm font-semibold text-forest">{pct === 100 ? 'Finished' : `${pct}%`}</span>
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                </section>
              )}
            </>
          ) : (
            <>
              <p className="rounded-2xl border border-border bg-card p-4 text-foreground/85">
                You haven't started one yet. Pick a course and it stays here, so you can carry on any time.
              </p>
              {popular.length > 0 && (
                <section aria-labelledby="popular-heading" className="mt-7">
                  <h2 id="popular-heading" className={sectionLabel}>Popular to start with</h2>
                  <ul className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                    {popular.map((track) => (
                      <li key={track.id}>
                        <button
                          type="button"
                          onClick={() => onOpen(track.id)}
                          aria-label={`${track.name}, ${moduleCount(track.id)} modules`}
                          className="relative block h-40 w-full overflow-hidden rounded-2xl text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        >
                          <img src={photos.get(track.id)} alt="" className="absolute inset-0 h-full w-full object-cover" />
                          <span className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-forest/85" aria-hidden="true" />
                          <span className="absolute inset-x-3 bottom-2.5 text-primary-foreground">
                            <span className="block font-semibold leading-tight">{track.name.replace(/:.*$/, '')}</span>
                            <span className="block text-xs opacity-90">{moduleCount(track.id)} modules</span>
                          </span>
                        </button>
                      </li>
                    ))}
                  </ul>
                </section>
              )}
            </>
          )}

          <p className="mt-6 text-center">
            <button
              type="button"
              onClick={() => onBrowse()}
              className="text-sm font-semibold text-forest underline-offset-4 hover:underline"
            >
              {currentInfo ? 'Browse more programmes' : 'See all programmes'}
            </button>
          </p>
        </div>
      </>
  );
}
