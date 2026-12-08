import { safeReturnRoute, withReturnRoute } from '@/lib/returnRoute';
import { sectionPhoto } from './sectionPhotos';
import { useState, useEffect, useCallback } from 'react';
import { Badge } from '@/components/ui/badge';
import { Clock, ChevronRight, ArrowLeft, Star, Bookmark, BookOpen } from 'lucide-react';
import { FeatureInfo } from '@/components/ui/feature-info';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useNeedGroups, type ToolDef } from './useToolSections';
import { assignmentRoute, externalAssignmentUrl, opensExternally } from '@/lib/assignmentRoutes';
import { useSmartBack } from '@/hooks/useSmartBack';
import { BookmarkButton } from '@/components/tracks/BookmarkButton';
import { ExerciseFeedback, type FeedbackResponse } from './ExerciseFeedback';
import { findGuideForTool } from '@/config/libraryGuides';
import { toolWhenToUse } from '@/lib/toolkitGuidance';
import { useTypedWorkTracker } from '@/hooks/useTypedWorkTracker';
import { useUnsavedChangesGuard } from '@/hooks/useUnsavedChangesGuard';
import { DiscardChangesDialog, UnsavedChangesDialog } from '@/components/common/UnsavedChangesDialog';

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
              <Badge variant="secondary" className="shrink-0 text-xs capitalize">{a.assignment_type}</Badge>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}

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
  const { i18n } = useTranslation('tools');
  const whenToUse = (i18n.language ?? 'en').startsWith('en') ? toolWhenToUse(tool.id) : null;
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
                <span className="font-semibold">Use it when: </span>{whenToUse}
              </p>
            )}
            <span className="mt-2 inline-flex items-center gap-1 rounded-full bg-secondary px-2 py-0.5 text-[11px] text-secondary-foreground">
              <Clock className="h-3 w-3" aria-hidden /> {tool.time}
            </span>
          </div>
          <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground transition-colors group-hover:text-primary" aria-hidden />
        </div>
      </div>
    </button>
  );
}

// ─── Main hub ────────────────────────────────────────────────────────────────
export interface HubNav { title: string; back: () => void }

export function AllToolsHub({ onActiveChange, onNavChange }: { onActiveChange?: (active: boolean) => void; onNavChange?: (nav: HubNav | null) => void } = {}) {
  const { t, i18n } = useTranslation('tools');
  const { user } = useAuth();
  const SECTIONS = useNeedGroups(t);
  const allTools = SECTIONS.flatMap((s) => s.tools);
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const [activeSectionId, setActiveSectionId] = useState<string | null>(null);
  const [activeToolId, setActiveToolId] = useState<string | null>(null);
  const [therapistAssignment, setTherapistAssignment] = useState<Assignment | null>(null);
  // Opened straight into a tool from elsewhere: back leaves to where the person came from.
  const [openedDirectly, setOpenedDirectly] = useState(false);
  const { goBack } = useSmartBack('/toolkit');
  // Each exercise keeps its own typed state, so the hub watches typing inside
  // the open exercise and asks before anything would throw it away.
  const { onInputCapture, hasUnsavedWork, reset: resetTypedWork } = useTypedWorkTracker();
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
    action?.();
  };
  const returnTo = safeReturnRoute(searchParams.get('returnTo'));
  const backFromTool = useCallback(() => leaveTool(() => {
    if (openedDirectly) {
      setOpenedDirectly(false);
      if (returnTo) navigate(returnTo);
      else goBack();
    } else setActiveToolId(null);
  }), [leaveTool, openedDirectly, returnTo, navigate, goBack]);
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
  const activeTool = activeSection?.tools.find((t) => t.id === activeToolId);

  // The page header shows one back button that steps up a single level:
  // tool -> its section -> all exercises.
  useEffect(() => {
    if (!onNavChange) return;
    if (therapistAssignment) onNavChange({ title: therapistAssignment.title, back: () => setTherapistAssignment(null) });
    else if (activeTool && activeSection) onNavChange({ title: activeTool.title, back: backFromTool });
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
    const libraryGuide = findGuideForTool(activeTool.id);
    return (
      <div className="space-y-4">
        {!onNavChange && (
        <Button
          variant="ghost"
          size="sm"
          onClick={backFromTool}
          className="text-muted-foreground -ml-1"
        >
          <ArrowLeft className="h-3.5 w-3.5 mr-1" /> {activeSection.label}
        </Button>
        )}
        <div className="flex justify-end">
          <BookmarkButton
            toolType={activeTool.id}
            isBookmarked={bookmarkedTools.has(activeTool.id)}
            onToggle={(isBookmarked) => setToolBookmarked(activeTool.id, isBookmarked)}
            variant="button"
          />
        </div>
        <div key={activeTool.id} className="rounded-xl border border-border/60 bg-muted/20 px-4 py-3">
          <ExerciseFeedback onSubmit={(response) => submitToolFeedback(activeTool.id, response)} onComment={(response, comment) => submitToolComment(activeTool.id, response, comment)} />
        </div>
        <section aria-label={t('guide.aria', { defaultValue: 'How to use this exercise' })} className="rounded-xl border border-border bg-muted/40 p-4 text-sm leading-6">
          <p className="font-medium text-foreground">{t('guide.what', { defaultValue: 'What this is' })}</p>
          <p className="text-muted-foreground">{activeTool.description}</p>
          {i18n.language?.startsWith('en') && toolWhenToUse(activeTool.id) && (
            <>
              <p className="mt-3 font-medium text-foreground">When to use it</p>
              <p className="text-muted-foreground">{toolWhenToUse(activeTool.id)}</p>
            </>
          )}
          <p className="mt-3 font-medium text-foreground">{t('guide.how', { defaultValue: 'How to use it' })}</p>
          <ol className="list-decimal pl-5 text-muted-foreground">
            <li>{t('guide.step1', { defaultValue: 'Find somewhere you can pause for about {{time}}.', time: activeTool.time })}</li>
            <li>{t('guide.step2', { defaultValue: 'Follow the prompts below one at a time — there are no wrong answers.' })}</li>
            <li>{t('guide.step3', { defaultValue: 'When you finish, notice how you feel compared with before. Your entry is saved to Saved Work.' })}</li>
          </ol>
          {libraryGuide && (
            <Link
              to={withReturnRoute(`/library?guide=${libraryGuide.id}`, `/toolkit?tool=${activeTool.id}`)}
              className="mt-3 flex items-center gap-1.5 text-primary font-medium hover:underline"
            >
              <BookOpen className="h-3.5 w-3.5" /> {t('guide.readMore', { defaultValue: 'Read the Library guide: {{title}}', title: libraryGuide.title })}
            </Link>
          )}
        </section>
        <div onInputCapture={onInputCapture}>{activeTool.component}</div>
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
              <span>{activeSection.emoji}</span> {activeSection.label}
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
    <div className="space-y-5">
      <div>
        <p className="text-xs text-muted-foreground">{t('allToolsHub.evidenceBasedSubtitle')}</p>
      </div>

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

      {/* Category photo cards */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {SECTIONS.map((section) => (
          <button
            key={section.id}
            onClick={() => setActiveSectionId(section.id)}
            className="group relative h-36 overflow-hidden rounded-2xl text-left shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:shadow-lg motion-reduce:transition-none motion-reduce:hover:translate-y-0"
          >
            <img src={sectionPhoto(section.id)} alt="" loading="lazy" decoding="async" aria-hidden className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105 motion-reduce:transition-none" />
            <span className="absolute inset-0 bg-gradient-to-t from-foreground/80 via-foreground/35 to-transparent" aria-hidden />
            <span className="absolute right-3 top-3 rounded-full bg-background/90 px-2 py-0.5 text-[11px] font-medium text-foreground">
              {section.tools.length}
            </span>
            <span className="absolute inset-x-0 bottom-0 p-4">
              <span className="block text-base font-semibold leading-tight text-background">{section.label}</span>
              <span className="mt-1 block line-clamp-2 text-xs leading-snug text-background/85">{section.subtitle}</span>
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}
