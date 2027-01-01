import { useNeedsRun } from '@/hooks/useNeedsRun';
import { REAL_EXERCISES } from '@/config/realExercises';
import { mainButton } from '@/components/layout/StepParts';
import { useReading } from '@/hooks/useReading';
import { safeReturnRoute, withReturnRoute } from '@/lib/returnRoute';
import { canGoBackInApp } from '@/lib/navStack';
import { sectionPhoto } from './sectionPhotos';
import { PhotoHeader } from '@/components/layout/PhotoHeader';
import { FocusTopicPicker } from '@/components/toolkit/FocusTopicPicker';
import { TopicPage } from '@/components/toolkit/TopicPage';
import { useFocusAreas } from '@/hooks/useFocusAreas';
import { topicsForFocus } from '@/config/focusTopics';
import { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { useHideRepeatedToolTitle } from '@/hooks/useHideRepeatedToolTitle';
import { ChevronRight, BookOpen } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { PausableLink as Link } from '@/components/layout/PausableLink';
import { useTranslation } from 'react-i18next';
import { ToolFrame, type ToolStage } from './toolFrame';
import { FollowUpCard } from './real/FollowUpCard';
import { useNeedGroups, useSavedOnlyTools, type ToolDef } from './useToolSections';
import { EarlierLadder } from './EarlierLadder';
import { currentToolId } from '@/lib/retired';
import { assignmentRoute, externalAssignmentUrl, opensExternally } from '@/lib/assignmentRoutes';
import { BookmarkButton } from '@/components/tracks/BookmarkButton';
import { ExerciseFeedback, type FeedbackResponse } from './ExerciseFeedback';
import { TOOL_READS } from '@/config/libraryLists';
import { toolWhenToUse } from '@/lib/toolkitGuidance';
import { useTypedWorkTracker } from '@/hooks/useTypedWorkTracker';
import { useUnsavedChangesGuard } from '@/hooks/useUnsavedChangesGuard';
import { DiscardChangesDialog, UnsavedChangesDialog } from '@/components/common/UnsavedChangesDialog';
import { useSay } from '@/i18n/plain';
import { keepsNothing } from '@/lib/privateExercises';

// ─── Therapist-assigned tools block ────────────────────────────────────────
interface Assignment {
  id: string;
  assignment_id?: string | null;
  suggestion_type?: string | null;
  suggestion_target?: string | null;
  resource_url?: string | null;
  title: string;
  instructions: string | null;
  assignment_type: string;
  status: string;
}

function TherapistAssignedSection({ onOpen }: { onOpen: (assignment: Assignment) => void }) {
  const { t } = useTranslation('tools');
  const { user } = useAuth();
  const [assignments, setAssignments] = useState<Assignment[]>([]);

  useEffect(() => {
    if (!user) return;
    supabase
      .from('therapist_assignments')
      .select('id, title, instructions, assignment_type, assignment_id, suggestion_type, suggestion_target, resource_url, status')
      .eq('client_id', user.id)
      .neq('status', 'completed')
      .limit(5)
      .then(({ data }) => {
        if (data) setAssignments(data as Assignment[]);
      });
  }, [user]);

  if (!assignments.length) return null;

  return (
    <div className="border-t border-border px-1">
      <h3 id="from-therapist" className="pt-5 font-sans text-[14px] font-normal tracking-normal text-muted-foreground">{t('allToolsHub.fromYourTherapist')}</h3>
      <PlainRows labelledBy="from-therapist" rows={assignments} onOpen={onOpen} />
    </div>
  );
}

/** Names on plain lines, for the few things that belong to this person only. */
function PlainRows<T extends { id: string; title: string }>({ rows, labelledBy, onOpen }: { rows: T[]; labelledBy: string; onOpen: (row: T) => void }) {
  return (
    <ul aria-labelledby={labelledBy} className="divide-y divide-border pb-1">
      {rows.map((row) => (
        <li key={row.id}>
          <button type="button" onClick={() => onOpen(row)} className="flex min-h-[52px] w-full items-center justify-between gap-3 py-2.5 text-start text-[17px] font-medium leading-snug text-foreground hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
            <span className="min-w-0 break-words">{row.title}</span>
            <ChevronRight className="h-[18px] w-[18px] shrink-0 text-muted-foreground rtl:rotate-180" aria-hidden="true" />
          </button>
        </li>
      ))}
    </ul>
  );
}

/** Saved exercises shown before "See all". */
const SAVED_SHOWN = 3;

function SavedExercisesSection({ tools, bookmarkedIds, onOpen }: { tools: ToolDef[]; bookmarkedIds: Set<string>; onOpen: (toolId: string) => void }) {
  const { t } = useTranslation('tools');
  const say = useSay();
  const [all, setAll] = useState(false);
  // An exercise can sit in more than one topic, but is saved once.
  const saved = [...new Map(tools.filter((tool) => bookmarkedIds.has(tool.id)).map((tool) => [tool.id, tool])).values()];
  if (!saved.length) return null;
  const more = !all && saved.length > SAVED_SHOWN + 1;

  return (
    <div className="border-t border-border px-1">
      <h3 id="saved-exercises" className="pt-5 font-sans text-[14px] font-normal tracking-normal text-muted-foreground">{t('allToolsHub.savedExercises')}</h3>
      <PlainRows labelledBy="saved-exercises" rows={more ? saved.slice(0, SAVED_SHOWN) : saved} onOpen={(tool) => onOpen(tool.id)} />
      {more && (
        <button type="button" onClick={() => setAll(true)} className="min-h-11 rounded-lg text-[15px] font-semibold text-forest hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
          {say('See all')}
        </button>
      )}
    </div>
  );
}

/** Topic names short enough to sit on a photo. */
const shortTopic = (label: string) => label.replace(/ right now$/i, '').replace(/^Stuck in a thought$/i, 'Stuck in a thought').replace(/ & /g, ' and ');

// ─── Main hub ────────────────────────────────────────────────────────────────
export interface HubNav { back: () => void }

export function AllToolsHub({ onActiveChange, onNavChange }: { onActiveChange?: (active: boolean) => void; onNavChange?: (nav: HubNav | null) => void } = {}) {
  const { t, i18n } = useTranslation('tools');
  const { user } = useAuth();
  const { read } = useReading();
  const SECTIONS = useNeedGroups(t);
  const savedOnly = useSavedOnlyTools(t);
  const allTools = [...new Map(SECTIONS.flatMap((s) => s.tools).map((tl) => [tl.id, tl])).values()];
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const [activeSectionId, setActiveSectionId] = useState<string | null>(null);
  const [activeToolId, setActiveToolId] = useState<string | null>(null);
  const [therapistAssignment, setTherapistAssignment] = useState<Assignment | null>(null);
  // Opened straight into a tool from elsewhere: back leaves to where the person came from.
  const [openedDirectly, setOpenedDirectly] = useState(false);
  // Opened from the Toolkit's own page (saved, or "How did it go?"): back returns there, not to its topic.
  const fromPicker = useRef(false);
  // Each exercise keeps its own typed state, so the hub watches typing inside
  // the open exercise and asks before anything would throw it away.
  const { onInputCapture, hasUnsavedWork: hasTypedWork, reset: resetTypedWork } = useTypedWorkTracker();
  // Step-by-step exercises say which page they are on and whether answers wait to be saved.
  const [toolStage, setToolStage] = useState<ToolStage | null>(null);
  const unsavedAnswers = useRef(false);
  const setUnsaved = useCallback((unsaved: boolean) => { unsavedAnswers.current = unsaved; }, []);
  const hasUnsavedWork = useCallback(() => unsavedAnswers.current || hasTypedWork(), [hasTypedWork]);
  const toolGuard = useUnsavedChangesGuard(hasUnsavedWork);
  const [pendingLeave, setPendingLeave] = useState<(() => void) | null>(null);
  const leaveTool = useCallback((action: () => void) => {
    if (hasUnsavedWork()) {
      setPendingLeave(() => action);
      return;
    }
    resetTypedWork();
    action();
  }, [hasUnsavedWork, resetTypedWork]);
  const discardAndLeave = () => {
    const action = pendingLeave;
    setPendingLeave(null);
    resetTypedWork();
    unsavedAnswers.current = false;
    action?.();
  };
  const returnTo = safeReturnRoute(searchParams.get('returnTo'));
  // Where the list of topics was scrolled to, so Back from a topic lands on the same photo.
  const hubScroll = useRef(0);
  const wasInside = useRef(false);
  const backFromTool = useCallback(() => leaveTool(() => {
    if (openedDirectly) {
      setOpenedDirectly(false);
      // Step back to the screen that opened it rather than adding a new
      // history entry, so the next Back does not return to this exercise.
      if (canGoBackInApp()) navigate(-1);
      else if (returnTo) navigate(returnTo, { replace: true });
      else setActiveToolId(null);
    } else {
      setActiveToolId(null);
      if (fromPicker.current) { fromPicker.current = false; setActiveSectionId(null); }
    }
  }), [leaveTool, openedDirectly, returnTo, navigate]);
  const sectionReturn = (sectionId: string) => {
    const params = new URLSearchParams(searchParams);
    params.delete('tool');
    params.set('section', sectionId);
    return `/toolkit?${params.toString()}`;
  };
  const [bookmarkedTools, setBookmarkedTools] = useState<Set<string>>(new Set());

  useEffect(() => {
    if (!user) return;
    supabase
      .from('user_module_bookmarks')
      .select('tool_type')
      .eq('user_id', user.id)
      .not('tool_type', 'is', null)
      .then(({ data }) => {
        if (data) setBookmarkedTools(new Set(data.map((row) => row.tool_type).filter((id): id is string => id !== null).map(currentToolId)));
      });
  }, [user]);

  const setToolBookmarked = (toolId: string, isBookmarked: boolean) => {
    setBookmarkedTools((prev) => {
      const next = new Set(prev);
      if (isBookmarked) next.add(toolId);
      else next.delete(toolId);
      return next;
    });
  };

  const submitToolFeedback = async (toolId: string, response: FeedbackResponse) => {
    if (!user) return;
    const { error } = await supabase.from('module_feedback').insert({ user_id: user.id, tool_type: toolId, response });
    if (error) throw error;
  };

  const submitToolComment = async (toolId: string, response: FeedbackResponse, comment: string) => {
    if (!user) return;
    const name = SECTIONS.flatMap((s) => s.tools).find((tl) => tl.id === toolId)?.title ?? toolId;
    const { error } = await supabase.from('user_feedback').insert({
      user_id: user.id, feedback_type: 'tool_helpful_note',
      message: `Follow-up on ${name} (${toolId}), answered "${response}": ${comment.slice(0, 1000)}`,
      page_url: window.location.href,
    });
    if (error) throw error;
  };

  // Returning from a practice opened from a group: /toolkit?section=anxious-now
  const requestedSection = searchParams.get('section');
  useEffect(() => {
    if (!requestedSection) return;
    if (SECTIONS.some((s) => s.id === requestedSection)) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- URL-driven
      setActiveSectionId(requestedSection);
    }
    const next = new URLSearchParams(searchParams);
    next.delete('section');
    setSearchParams(next, { replace: true });
  }, [requestedSection]);

  // Deep link straight into a tool: /tools?tool=behaviour-log
  const requestedTool = searchParams.get('tool');
  useEffect(() => {
    if (!requestedTool) return;
    // A replaced exercise opens the one that took its place, unless the link is to something saved in it.
    const keepsOld = searchParams.has('entryId') && savedOnly.some((tl) => tl.id === requestedTool);
    const current = currentToolId(requestedTool);
    const section = SECTIONS.find((s) => s.tools.some((tl) => tl.id === current));
    if (section) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- deep-link sync from the ?tool= URL param; genuinely external-state-driven, not render-derivable
      setActiveSectionId(section.id);
      setActiveToolId(keepsOld ? requestedTool : current);
      setOpenedDirectly(true);
    }
    const next = new URLSearchParams(searchParams);
    next.delete('tool');
    setSearchParams(next, { replace: true });
  }, [requestedTool]);

  useEffect(() => {
    const inside = Boolean(activeSectionId || activeToolId || therapistAssignment);
    // Arriving on the Toolkit itself leaves the scroll alone; only stepping in and out moves it.
    if (inside) window.scrollTo({ top: 0, behavior: 'auto' });
    else if (wasInside.current) { window.scrollTo({ top: hubScroll.current, behavior: 'auto' }); hubScroll.current = 0; }
    wasInside.current = inside;
  }, [activeSectionId, activeToolId, therapistAssignment]);

  // Let the page around the hub know a tool is open, so the finder and the
  // section switcher can step out of the way instead of sitting above it.
  useEffect(() => {
    onActiveChange?.(Boolean(activeSectionId || activeToolId || therapistAssignment));
  }, [activeSectionId, activeToolId, therapistAssignment, onActiveChange]);

  const activeSection = SECTIONS.find((s) => s.id === activeSectionId);
  const say = useSay();
  const [allTopics, setAllTopics] = useState(false);
  // The topic whose whole list is open, so Back from an exercise returns to the same list.
  const [wholeTopic, setWholeTopic] = useState<string | null>(null);
  const { suggestIds: focusIds, loading: focusLoading } = useFocusAreas();
  const focusTopics = topicsForFocus(focusIds, 'exercises', SECTIONS.map((s) => s.id));
  const openFromHub = (toolId: string) => {
    const section = SECTIONS.find((x) => x.tools.some((tl) => tl.id === toolId));
    if (!section) return;
    fromPicker.current = true;
    setActiveSectionId(section.id);
    setActiveToolId(toolId);
  };
  const startAssignment = (assignment: Assignment) => {
    if (opensExternally(assignment)) window.open(externalAssignmentUrl(assignment)!, '_blank', 'noopener,noreferrer');
    else navigate(assignmentRoute(assignment));
  };
  // What a therapist wrote is read before the thing they sent. Writing tasks
  // open straight away, because the note is already the question on that page.
  const openAssignment = (assignment: Assignment) => {
    if (assignment.instructions?.trim() && !assignmentRoute(assignment).startsWith('/journal/new')) setTherapistAssignment(assignment);
    else startAssignment(assignment);
  };
  const activeTool = activeSection && [...activeSection.tools, ...savedOnly].find((t) => t.id === activeToolId);
  const isSavedOnly = savedOnly.some((tl) => tl.id === activeToolId);
  const whenToUse = activeToolId ? say(toolWhenToUse(activeToolId) ?? '') : '';
  // One of the things suggested for what someone ticked: finishing it leads to the next, and how they feel is asked after the last.
  const run = useNeedsRun(activeToolId ?? 'none');
  const nextLabel = run?.label ?? null;
  const runGo = run?.go;
  const goNext = useCallback(() => { if (runGo) leaveTool(runGo); }, [leaveTool, runGo]);
  const toolFrame = useMemo(() => ({
    setStage: setToolStage, setUnsaved, leave: backFromTool, whenToUse,
    next: nextLabel ? { label: nextLabel, go: goNext } : undefined,
  }), [setUnsaved, backFromTool, whenToUse, nextLabel, goNext]);
  const toolFrameRef = useRef<HTMLDivElement>(null);
  useHideRepeatedToolTitle(toolFrameRef, activeTool?.id);

  // The page header shows one back button that steps up a single level:
  // tool -> its section -> all exercises.
  useEffect(() => {
    if (!onNavChange) return;
    if (therapistAssignment) onNavChange({ back: () => setTherapistAssignment(null) });
    else if (activeTool && activeSection) onNavChange({ back: backFromTool });
    else if (activeSection) onNavChange({ back: () => setActiveSectionId(null) });
    else onNavChange(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeToolId, activeSectionId, therapistAssignment, onNavChange, openedDirectly, backFromTool]);

  // What the therapist wrote, then the way to what they sent.
  if (therapistAssignment) {
    return (
      <div>
        <PhotoHeader
          image={sectionPhoto('therapy-prep')}
          kicker={t('allToolsHub.fromYourTherapist')}
          title={therapistAssignment.title}
          back={{ label: t('allToolsHub.back'), onClick: () => setTherapistAssignment(null) }}
        />
        <p className="mt-6 whitespace-pre-line break-words px-1 text-[17px] leading-relaxed text-foreground">{therapistAssignment.instructions}</p>
        <Button type="button" onClick={() => startAssignment(therapistAssignment)} className="mt-7 h-[52px] w-full rounded-full text-[16px] font-semibold sm:w-auto sm:px-12">{t('needFinder.open')}</Button>
      </div>
    );
  }

  // Tool view
  if (activeTool && activeSection) {
    if (activeTool.externalPath) {
      // Back or cancel inside the opened practice returns to this group's options.
      const back = openedDirectly && returnTo ? returnTo : sectionReturn(activeSection.id);
      const sep = activeTool.externalPath.includes('?') ? '&' : '?';
      navigate(`${activeTool.externalPath}${sep}returnTo=${encodeURIComponent(back)}`);
      return null;
    }
    const libraryGuide = TOOL_READS[activeTool.id];
    return (
      <div className="space-y-5">
        {(!toolStage || toolStage === 'intro') && <PhotoHeader
          image={sectionPhoto(activeSection.id)}
          kicker={[activeTool.time, activeSection.label].filter(Boolean).join(' · ')}
          title={activeTool.title}
          subtitle={activeTool.description}
          back={{ label: t('allToolsHub.backTo', { defaultValue: 'Back to {{section}}', section: activeSection.label }), onClick: backFromTool }}
          corner={keepsNothing(activeTool.id) || isSavedOnly ? undefined :
            <div className="rounded-full bg-card/90 [&_button]:h-10 [&_button]:rounded-full">
              <BookmarkButton
                toolType={activeTool.id}
                isBookmarked={bookmarkedTools.has(activeTool.id)}
                onToggle={(isBookmarked) => setToolBookmarked(activeTool.id, isBookmarked)}
                variant="button"
              />
            </div>
          }
        />}
        {whenToUse && !toolStage && (
          <p className="px-1 text-[15px] leading-relaxed text-muted-foreground"><span className="font-semibold text-foreground">{say('Use it when:')}</span> {whenToUse}</p>
        )}
        <div onInputCapture={keepsNothing(activeTool.id) ? undefined : onInputCapture} ref={toolFrameRef}><ToolFrame.Provider value={toolFrame}>{activeTool.component}</ToolFrame.Provider></div>
        {activeTool.id === 'fear-first-ladder' && <EarlierLadder onOpen={() => leaveTool(() => setActiveToolId('exposure-ladder'))} />}
        {nextLabel && (!toolStage || (toolStage === 'done' && !REAL_EXERCISES[activeTool.id])) && (
          <div className="md:max-w-md"><button type="button" onClick={goNext} className={mainButton}>{nextLabel}</button></div>
        )}
        {!run && (!toolStage || toolStage === 'done') && !keepsNothing(activeTool.id) && !isSavedOnly && <div key={activeTool.id} className="rounded-2xl border border-border/60 bg-muted/20 px-4 py-3">
          <ExerciseFeedback onSubmit={(response) => submitToolFeedback(activeTool.id, response)} onComment={(response, comment) => submitToolComment(activeTool.id, response, comment)} />
        </div>}
        {!run && libraryGuide && (!toolStage || toolStage === 'done') && (
          <Link
            to={withReturnRoute(`/library?guide=${libraryGuide.id}`, `/toolkit?tool=${activeTool.id}`)}
            className="flex items-center gap-1.5 text-sm font-medium text-primary hover:underline"
          >
            <BookOpen className="h-3.5 w-3.5" aria-hidden="true" /> {t('guide.readMore', { defaultValue: 'Read the Library guide: {{title}}', title: read(libraryGuide.title) })}
          </Link>
        )}
        <UnsavedChangesDialog guard={toolGuard} whatIsLost={t('allToolsHub.unsavedWhat', "what you've written in this exercise")} />
        <DiscardChangesDialog
          open={pendingLeave !== null}
          whatIsLost={t('allToolsHub.unsavedWhat', "what you've written in this exercise")}
          onKeepEditing={() => setPendingLeave(null)}
          onDiscard={discardAndLeave}
        />
      </div>
    );
  }

  // One topic
  if (activeSection) {
    return (
      <TopicPage
        image={sectionPhoto(activeSection.id)}
        title={activeSection.label}
        subtitle={activeSection.subtitle}
        note={activeSection.id === 'check-in-self' ? activeSection.info : undefined}
        backLabel={t('allToolsHub.back')}
        onBack={() => setActiveSectionId(null)}
        rows={activeSection.tools}
        showAll={wholeTopic === activeSection.id}
        onShowAll={() => setWholeTopic(activeSection.id)}
        onOpen={(id) => {
          const tool = activeSection.tools.find((tl) => tl.id === id);
          if (tool?.externalPath) navigate(`${tool.externalPath}${tool.externalPath.includes('?') ? '&' : '?'}returnTo=${encodeURIComponent(sectionReturn(activeSection.id))}`);
          else setActiveToolId(id);
        }}
      />
    );
  }

  // Hub overview
  return (
    <div className="space-y-7">
      <FollowUpCard onOpen={openFromHub} />
      {focusLoading ? <div className="h-[190px] animate-pulse rounded-2xl bg-muted" aria-hidden="true" /> : (
        <FocusTopicPicker
          items={SECTIONS.map((section) => ({ id: section.id, label: shortTopic(section.label), image: sectionPhoto(section.id) }))}
          focusTopics={focusTopics}
          showAll={allTopics}
          onShowAll={setAllTopics}
          onSelect={(id) => { hubScroll.current = window.scrollY; setActiveSectionId(id); }}
        />
      )}
      <TherapistAssignedSection onOpen={openAssignment} />
      <SavedExercisesSection tools={allTools} bookmarkedIds={bookmarkedTools} onOpen={openFromHub} />
    </div>
  );
}
