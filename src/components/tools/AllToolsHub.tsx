import { useReading } from '@/hooks/useReading';
import { safeReturnRoute, withReturnRoute } from '@/lib/returnRoute';
import { canGoBackInApp } from '@/lib/navStack';
import { sectionPhoto } from './sectionPhotos';
import { PhotoHeader } from '@/components/layout/PhotoHeader';
import { FocusTopicPicker } from '@/components/toolkit/FocusTopicPicker';
import { useFocusAreas } from '@/hooks/useFocusAreas';
import { topicsForFocus } from '@/config/focusTopics';
import { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { useHideRepeatedToolTitle } from '@/hooks/useHideRepeatedToolTitle';
import { Clock, ChevronRight, ArrowLeft, Star, Bookmark, BookOpen } from 'lucide-react';
import { FeatureInfo } from '@/components/ui/feature-info';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { PausableLink as Link } from '@/components/layout/PausableLink';
import { useTranslation } from 'react-i18next';
import { ToolFrame, type ToolStage } from './toolFrame';
import { FollowUpCard } from './real/FollowUpCard';
import { useNeedGroups, type ToolDef } from './useToolSections';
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
    <div className="mb-6">
      <div className="flex items-center gap-2 mb-3">
        <Star className="h-4 w-4 text-primary" />
        <h3 className="text-sm font-semibold text-foreground uppercase tracking-wide">{t('allToolsHub.fromYourTherapist')}</h3>
      </div>
      <div className="space-y-2">
        {assignments.map((a) => (
          <button
            key={a.id}
            onClick={() => onOpen(a)}
            className="w-full text-left bg-primary/5 border border-primary/20 rounded-xl px-4 py-3 hover:bg-primary/10 transition-colors"
          >
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <p className="text-sm font-semibold text-foreground leading-tight">{a.title}</p>
                {a.instructions && (
                  <p className="text-xs text-muted-foreground mt-0.5 line-clamp-1">{a.instructions}</p>
                )}
              </div>
              <span className="shrink-0 rounded-full bg-card px-2.5 py-0.5 text-[11.5px] font-medium text-muted-foreground">{t(`allToolsHub.assignmentKind.${ASSIGNMENT_KIND[a.assignment_type] ?? 'practice'}`, ASSIGNMENT_KIND_FALLBACK[ASSIGNMENT_KIND[a.assignment_type] ?? 'practice'])}</span>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}

/** Plain words for what a therapist shared, never the stored type name. */
const ASSIGNMENT_KIND: Record<string, 'read' | 'practice' | 'writing' | 'checkup' | 'course' | 'link' | 'moment'> = {
  library_guide: 'read', module: 'course', track: 'course', journal: 'writing', assessment: 'checkup',
  external_link: 'link', moment: 'moment', skill: 'practice', custom: 'practice',
};
const ASSIGNMENT_KIND_FALLBACK = { read: 'Read', practice: 'Practice', writing: 'Writing', checkup: 'Check-up', course: 'Course', link: 'Link', moment: 'Moment' };

// ─── Saved exercises block ──────────────────────────────────────────────────
function SavedExercisesSection({
  tools,
  bookmarkedIds,
  onOpen,
  onUnbookmark,
}: {
  tools: ToolDef[];
  bookmarkedIds: Set<string>;
  onOpen: (toolId: string) => void;
  onUnbookmark: (toolId: string) => void;
}) {
  const { t } = useTranslation('tools');
  const saved = tools.filter((tool) => bookmarkedIds.has(tool.id));
  if (!saved.length) return null;

  return (
    <div className="mb-6">
      <div className="flex items-center gap-2 mb-3">
        <Bookmark className="h-4 w-4 text-primary" />
        <h3 className="text-sm font-semibold text-foreground uppercase tracking-wide">{t('allToolsHub.savedExercises')}</h3>
      </div>
      <div className="space-y-2">
        {saved.map((tool) => (
          <Card key={tool.id}>
          <CardContent className="px-4 py-3 flex items-center gap-2">
            <button
              onClick={() => onOpen(tool.id)}
              className="min-w-0 flex-1 text-left"
            >
              <p className="text-sm font-semibold text-foreground leading-tight">{tool.title}</p>
              <p className="text-xs text-muted-foreground mt-0.5 line-clamp-1">{tool.description}</p>
            </button>
            <BookmarkButton
              toolType={tool.id}
              isBookmarked
              onToggle={(isBookmarked) => {
                if (!isBookmarked) onUnbookmark(tool.id);
              }}
            />
          </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}

// ─── Tool card ───────────────────────────────────────────────────────────────
function ToolCard({ tool, onClick, photo }: { tool: ToolDef; onClick: () => void; photo: string }) {
  const say = useSay();
  const { i18n } = useTranslation('tools');
  const whenToUse = say(toolWhenToUse(tool.id) ?? '');
  return (
    <button
      onClick={onClick}
      className="group flex min-h-[220px] w-full overflow-hidden rounded-2xl border border-border/50 bg-card text-left transition-all duration-300 hover:-translate-y-0.5 hover:border-primary/30 hover:shadow-md motion-reduce:transition-none motion-reduce:hover:translate-y-0"
    >
      <div className="flex items-stretch">
        <div className="relative w-24 shrink-0 overflow-hidden sm:w-28" aria-hidden>
          <img src={photo} alt="" loading="lazy" decoding="async" className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105 motion-reduce:transition-none" />
        </div>
        <div className="flex min-w-0 flex-1 items-center gap-3 px-4 py-4 sm:px-5">
          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold leading-tight text-foreground transition-colors group-hover:text-primary">
              {tool.title}
            </p>
              <p className="mt-1 line-clamp-2 min-h-8 text-xs leading-snug text-muted-foreground">{tool.description}</p>
            {whenToUse && (
              <p className="mt-1.5 line-clamp-2 min-h-8 text-xs leading-snug text-foreground">
                <span className="font-semibold">{say('Use it when:')} </span>{whenToUse}
              </p>
            )}
            {tool.time && <span className="mt-2 inline-flex items-center gap-1 rounded-full bg-secondary px-2 py-0.5 text-[11px] text-secondary-foreground">
              <Clock className="h-3 w-3" aria-hidden /> {tool.time}
            </span>}
          </div>
          <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground rtl:rotate-180 transition-colors group-hover:text-primary" aria-hidden />
        </div>
      </div>
    </button>
  );
}

/** Topic names short enough to sit under a round photo. */
const shortTopic = (label: string) => label.replace(/ right now$/i, '').replace(/^Stuck in a thought$/i, 'Stuck in a thought').replace(/ & /g, ' and ');

// ─── Main hub ────────────────────────────────────────────────────────────────
export interface HubNav { title: string; back: () => void; /** The open exercise shows its own photo header with a back button. */ hero?: boolean }

export function AllToolsHub({ onActiveChange, onNavChange }: { onActiveChange?: (active: boolean) => void; onNavChange?: (nav: HubNav | null) => void } = {}) {
  const { t, i18n } = useTranslation('tools');
  const { user } = useAuth();
  const { read } = useReading();
  const SECTIONS = useNeedGroups(t);
  const allTools = SECTIONS.flatMap((s) => s.tools);
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const [activeSectionId, setActiveSectionId] = useState<string | null>(null);
  const [activeToolId, setActiveToolId] = useState<string | null>(null);
  const [therapistAssignment, setTherapistAssignment] = useState<Assignment | null>(null);
  // Opened straight into a tool from elsewhere: back leaves to where the person came from.
  const [openedDirectly, setOpenedDirectly] = useState(false);
  // Opened from the topic picker: back returns to the picker, not the full list.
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
  const toolFrame = useMemo(() => ({ setStage: setToolStage, setUnsaved, leave: backFromTool }), [setUnsaved, backFromTool]);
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
        if (data) setBookmarkedTools(new Set(data.map((row) => row.tool_type).filter((id): id is string => id !== null)));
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
    const section = SECTIONS.find((s) => s.tools.some((tl) => tl.id === requestedTool));
    if (section) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- deep-link sync from the ?tool= URL param; genuinely external-state-driven, not render-derivable
      setActiveSectionId(section.id);
      setActiveToolId(requestedTool);
      setOpenedDirectly(true);
    }
    const next = new URLSearchParams(searchParams);
    next.delete('tool');
    setSearchParams(next, { replace: true });
  }, [requestedTool]);

  useEffect(() => {
    if (activeSectionId || activeToolId) window.scrollTo({ top: 0, behavior: 'auto' });
  }, [activeSectionId, activeToolId]);

  // Let the page around the hub know a tool is open, so the finder and the
  // section switcher can step out of the way instead of sitting above it.
  useEffect(() => {
    onActiveChange?.(Boolean(activeSectionId || activeToolId || therapistAssignment));
  }, [activeSectionId, activeToolId, therapistAssignment, onActiveChange]);

  const activeSection = SECTIONS.find((s) => s.id === activeSectionId);
  const { ids: focusIds, loading: focusLoading } = useFocusAreas();
  const focusTopics = topicsForFocus(focusIds, 'exercises', SECTIONS.map((s) => s.id));
  const [pickedId, setPickedId] = useState<string | null>(null);
  const pickedSection = SECTIONS.find((s) => s.id === pickedId) ?? SECTIONS.find((s) => s.id === focusTopics[0]) ?? SECTIONS[0];
  const openFromPicker = (sectionId: string, tool: ToolDef) => {
    if (tool.externalPath) {
      const back = sectionReturn(sectionId);
      navigate(`${tool.externalPath}${tool.externalPath.includes('?') ? '&' : '?'}returnTo=${encodeURIComponent(back)}`);
      return;
    }
    fromPicker.current = true;
    setActiveSectionId(sectionId);
    setActiveToolId(tool.id);
  };
  const activeTool = activeSection?.tools.find((t) => t.id === activeToolId);
  const toolFrameRef = useRef<HTMLDivElement>(null);
  useHideRepeatedToolTitle(toolFrameRef, activeTool?.id);

  // The page header shows one back button that steps up a single level:
  // tool -> its section -> all exercises.
  useEffect(() => {
    if (!onNavChange) return;
    if (therapistAssignment) onNavChange({ title: therapistAssignment.title, back: () => setTherapistAssignment(null) });
    else if (activeTool && activeSection) onNavChange({ title: activeTool.title, back: backFromTool, hero: true });
    else if (activeSection) onNavChange({ title: activeSection.label, back: () => setActiveSectionId(null) });
    else onNavChange(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeToolId, activeSectionId, therapistAssignment, activeTool?.title, activeSection?.label, onNavChange, openedDirectly, backFromTool]);

  // Therapist assignment detail view
  if (therapistAssignment) {
    return (
      <div className="space-y-4">
        {!onNavChange && (
        <Button
          variant="ghost"
          size="sm"
          onClick={() => setTherapistAssignment(null)}
          className="text-muted-foreground -ml-1"
        >
          <ArrowLeft className="h-3.5 w-3.5 mr-1" /> {t('allToolsHub.back')}
        </Button>
        )}
        <div className="bg-primary/5 border border-primary/20 rounded-xl p-4">
          <div className="flex items-center gap-2 mb-1">
            <Star className="h-4 w-4 text-primary" />
            <span className="text-xs text-primary font-medium uppercase tracking-wide">{t('allToolsHub.fromYourTherapist')}</span>
          </div>
          <h3 className="font-semibold text-foreground">{therapistAssignment.title}</h3>
          {therapistAssignment.instructions && (
            <p className="text-sm text-muted-foreground mt-1">{therapistAssignment.instructions}</p>
          )}
        </div>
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
          corner={keepsNothing(activeTool.id) ? undefined :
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
        <div onInputCapture={keepsNothing(activeTool.id) ? undefined : onInputCapture} ref={toolFrameRef}><ToolFrame.Provider value={toolFrame}>{activeTool.component}</ToolFrame.Provider></div>
        {(!toolStage || toolStage === 'done') && !keepsNothing(activeTool.id) && <div key={activeTool.id} className="rounded-2xl border border-border/60 bg-muted/20 px-4 py-3">
          <ExerciseFeedback onSubmit={(response) => submitToolFeedback(activeTool.id, response)} onComment={(response, comment) => submitToolComment(activeTool.id, response, comment)} />
        </div>}
        {libraryGuide && (!toolStage || toolStage === 'done') && (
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

  // Section view
  if (activeSection) {
    return (
      <div className="space-y-3">
        {!onNavChange && (
        <Button
          variant="ghost"
          size="sm"
          onClick={() => setActiveSectionId(null)}
          className="text-muted-foreground -ml-1"
        >
          <ArrowLeft className="h-3.5 w-3.5 mr-1" /> {t('allToolsHub.allExercises')}
        </Button>
        )}
        <div className="mb-4">
          <div className="flex items-center gap-2">
            <h3 className="text-base font-semibold text-foreground flex items-center gap-2">
              {activeSection.label}
            </h3>
            <FeatureInfo info={activeSection.info} />
          </div>
          <p className="text-xs text-muted-foreground mt-0.5">{activeSection.subtitle}</p>
        </div>
        <div className="space-y-4">
          {activeSection.tools.map((tool) => (
            <ToolCard
              key={tool.id}
              tool={tool}
              photo={sectionPhoto(activeSection.id)}
              onClick={() => {
                if (tool.externalPath) {
                  const back = sectionReturn(activeSection.id);
                  navigate(`${tool.externalPath}${tool.externalPath.includes('?') ? '&' : '?'}returnTo=${encodeURIComponent(back)}`);
                } else setActiveToolId(tool.id);
              }}
            />
          ))}
        </div>
      </div>
    );
  }

  // Hub overview
  return (
    <div className="space-y-8">
      <FollowUpCard onOpen={(toolId) => { const section = SECTIONS.find((x) => x.tools.some((tl) => tl.id === toolId)); if (section) { fromPicker.current = true; setActiveSectionId(section.id); setActiveToolId(toolId); } }} />

      {/* Therapist-assigned tools */}
      <TherapistAssignedSection onOpen={(assignment) => { if (opensExternally(assignment)) { window.open(externalAssignmentUrl(assignment)!, '_blank', 'noopener,noreferrer'); return; } navigate(assignmentRoute(assignment)); }} />

      {/* Saved exercises */}
      <SavedExercisesSection
        tools={allTools}
        bookmarkedIds={bookmarkedTools}
        onOpen={(toolId) => {
          const section = SECTIONS.find((s) => s.tools.some((tl) => tl.id === toolId));
          if (!section) return;
          setActiveSectionId(section.id);
          setActiveToolId(toolId);
        }}
        onUnbookmark={(toolId) => setToolBookmarked(toolId, false)}
      />

      {/* Pick a topic, then its exercises show underneath (like the focus areas). */}
      {focusLoading ? <div className="h-[100px] animate-pulse rounded-2xl bg-muted" aria-hidden="true" /> : <FocusTopicPicker
        label={t('allToolsHub.pickTopic', 'Pick a topic')}
        items={SECTIONS.map((section) => ({ id: section.id, label: shortTopic(section.label), image: sectionPhoto(section.id) }))}
        selected={pickedSection?.id ?? ''}
        onSelect={setPickedId}
        focusTopics={focusTopics}
      />}
      {!focusLoading && pickedSection && (
        <div>
          <section aria-labelledby="picked-topic" className="overflow-hidden rounded-[24px] border border-card-border bg-card">
            <div className="px-5 pb-4 pt-5">
              <h3 id="picked-topic" className="font-display text-[21px] leading-tight text-foreground">{pickedSection.label}</h3>
              <p className="mt-1 text-[14px] leading-snug text-muted-foreground">{pickedSection.subtitle}</p>
            </div>
            <ul>
              {pickedSection.tools.slice(0, 5).map((tool) => (
                <li key={tool.id} className="border-t border-border/50">
                  <button
                    type="button"
                    onClick={() => openFromPicker(pickedSection.id, tool)}
                    className="flex w-full items-center gap-3 px-5 py-4 text-left transition-colors hover:bg-muted/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring"
                  >
                    <span className="min-w-0 flex-1">
                      <span className="block text-[15px] font-semibold leading-snug text-foreground">{tool.title}</span>
                      <span className="mt-0.5 line-clamp-2 text-[13px] leading-snug text-muted-foreground">{tool.description}</span>
                    </span>
                    {tool.time && <span className="max-w-24 shrink-0 text-right text-[12px] text-muted-foreground">{tool.time}</span>}
                    <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground rtl:rotate-180" aria-hidden="true" />
                  </button>
                </li>
              ))}
            </ul>
          </section>
          {pickedSection.tools.length > 5 && (
            <button type="button" onClick={() => setActiveSectionId(pickedSection.id)} className="mt-3 w-full rounded-full border border-card-border bg-card py-3.5 text-[15px] font-semibold text-forest transition-colors hover:bg-muted/40">
              {t('allToolsHub.seeAllInTopic', { defaultValue: 'See all {{count}} in this topic', count: pickedSection.tools.length })}
            </button>
          )}
        </div>
      )}
    </div>
  );
}
