import { useState, useEffect } from 'react';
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
import { assignmentRoute } from '@/lib/assignmentRoutes';
import { useSmartBack } from '@/hooks/useSmartBack';
import { BookmarkButton } from '@/components/tracks/BookmarkButton';
import { ExerciseFeedback, type FeedbackResponse } from './ExerciseFeedback';
import { findGuideForTool } from '@/config/libraryGuides';

// ─── Therapist-assigned tools block ────────────────────────────────────────
interface Assignment {
  id: string;
  assignment_id?: string | null;
  suggestion_type?: string | null;
  suggestion_target?: string | null;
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
      .select('id, title, instructions, assignment_type, assignment_id, suggestion_type, suggestion_target, status')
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
function ToolCard({ tool, onClick }: { tool: ToolDef; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className="w-full text-left bg-card border border-border/50 rounded-2xl px-5 py-4 hover:border-primary/30 hover:bg-primary/5 transition-colors group"
    >
      <div className="flex items-center gap-4">
        <span className="relative flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-primary/10" aria-hidden>
          <span className="absolute inset-0 rounded-full bg-primary/20 animate-[toolkit-breathe_4s_ease-in-out_infinite] motion-reduce:animate-none" />
          <span className="h-4 w-4 rounded-full bg-primary/70" />
        </span>
        <div className="min-w-0 flex-1">
          <span className="inline-block rounded-full bg-secondary px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-secondary-foreground">
            Exercise
          </span>
          <p className="mt-1.5 text-sm font-semibold text-foreground leading-tight group-hover:text-primary transition-colors">
            {tool.title}
          </p>
          <p className="text-xs text-muted-foreground mt-1 leading-snug line-clamp-2">{tool.description}</p>
          <span className="mt-2 inline-flex items-center gap-1 text-[11px] text-muted-foreground">
            <Clock className="h-3 w-3" /> {tool.time}
          </span>
        </div>
        <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground group-hover:text-primary transition-colors" />
      </div>
    </button>
  );
}

// ─── Main hub ────────────────────────────────────────────────────────────────
export interface HubNav { title: string; back: () => void }

export function AllToolsHub({ onActiveChange, onNavChange }: { onActiveChange?: (active: boolean) => void; onNavChange?: (nav: HubNav | null) => void } = {}) {
  const { t } = useTranslation('tools');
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

  const submitToolFeedback = (toolId: string, response: FeedbackResponse) => {
    if (!user) return;
    supabase.from('module_feedback').insert({ user_id: user.id, tool_type: toolId, response });
  };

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
    else if (activeTool && activeSection) onNavChange({ title: activeTool.title, back: () => { if (openedDirectly) { setOpenedDirectly(false); goBack(); } else setActiveToolId(null); } });
    else if (activeSection) onNavChange({ title: activeSection.label, back: () => setActiveSectionId(null) });
    else onNavChange(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeToolId, activeSectionId, therapistAssignment, activeTool?.title, activeSection?.label, onNavChange, openedDirectly]);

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
      navigate(activeTool.externalPath);
      return null;
    }
    const libraryGuide = findGuideForTool(activeTool.id);
    return (
      <div className="space-y-4">
        {!onNavChange && (
        <Button
          variant="ghost"
          size="sm"
          onClick={() => setActiveToolId(null)}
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
          <ExerciseFeedback onSubmit={(response) => submitToolFeedback(activeTool.id, response)} />
        </div>
        <section aria-label={t('guide.aria', { defaultValue: 'How to use this exercise' })} className="rounded-xl border border-border bg-muted/40 p-4 text-sm leading-6">
          <p className="font-medium text-foreground">{t('guide.what', { defaultValue: 'What this is' })}</p>
          <p className="text-muted-foreground">{activeTool.description}</p>
          <p className="mt-3 font-medium text-foreground">{t('guide.how', { defaultValue: 'How to use it' })}</p>
          <ol className="list-decimal pl-5 text-muted-foreground">
            <li>{t('guide.step1', { defaultValue: 'Find somewhere you can pause for about {{time}}.', time: activeTool.time })}</li>
            <li>{t('guide.step2', { defaultValue: 'Follow the prompts below one at a time — there are no wrong answers.' })}</li>
            <li>{t('guide.step3', { defaultValue: 'When you finish, notice how you feel compared with before. Your entry is saved to Saved Work.' })}</li>
          </ol>
          {libraryGuide && (
            <Link
              to={`/library?guide=${libraryGuide.id}`}
              className="mt-3 flex items-center gap-1.5 text-primary font-medium hover:underline"
            >
              <BookOpen className="h-3.5 w-3.5" /> {t('guide.readMore', { defaultValue: 'Read the Library guide: {{title}}', title: libraryGuide.title })}
            </Link>
          )}
        </section>
        {activeTool.component}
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
              onClick={() => setActiveToolId(tool.id)}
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
      <TherapistAssignedSection onOpen={(assignment) => navigate(assignmentRoute(assignment))} />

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

      {/* Section pills */}
      <div className="space-y-3">
        {SECTIONS.map((section) => (
          <button
            key={section.id}
            onClick={() => setActiveSectionId(section.id)}
            className="w-full text-left bg-card border border-border/50 rounded-2xl px-5 py-4 hover:border-primary/30 hover:bg-primary/5 transition-colors group"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <span className="text-xl leading-none">{section.emoji}</span>
                <div>
                  <p className="text-sm font-semibold text-foreground group-hover:text-primary transition-colors">
                    {section.label}
                  </p>
                  <p className="text-xs text-muted-foreground mt-0.5">{section.subtitle}</p>
                </div>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <Badge variant="secondary" className="h-5 px-1.5 text-xs">
                  {section.tools.length}
                </Badge>
                <ChevronRight className="h-4 w-4 text-muted-foreground group-hover:text-primary transition-colors" />
              </div>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}
