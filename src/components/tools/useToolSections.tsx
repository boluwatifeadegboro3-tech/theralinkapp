import { useTranslation } from 'react-i18next';
import { EXERCISE_GROUPS } from '@/config/exerciseLibrary';
import { REAL_EXERCISES } from '@/config/realExercises';
import { EXERCISE_INTROS } from '@/config/realExercises/intros';
import { RealExerciseView } from './real/RealExerciseView';
import { SleepDiaryView } from './real/SleepDiaryView';
import { WithIntro } from './real/WithIntro';
import { LibraryExerciseView } from './new-exercises/LibraryExerciseView';
import { useReading } from '@/hooks/useReading';
import { useSay } from '@/i18n/plain';

// Tool components
import { ThoughtChallenger, ExposureLadder, WorryTimeScheduler } from './anxiety';
import { WorryTree } from './overthinking';
import { BurnoutDiagnostic, EnergyAudit } from './burnout';
import { BehavioralActivationLog } from './depression';
import { RuminationTimer } from './overthinking';
import { BoundaryBuilder, CommunicationTemplates } from './relationships';
import { InnerCriticTranslator } from './self-worth';
import { TIPPSkillTool, SafePlaceVisualization, SelfSoothingKit } from './emotional-regulation';
import { SocialConfidenceTracker } from './social';
import { FocusBlockScheduler } from './focus';
import { ChangeReadinessWorksheet } from './transitions';
import { UrgeSurfingTimer } from './recovery';
import { TriggerTracker, SessionPrep, WeeklyReflection } from './session-prep';
import { AnxietyCycleExplainer, CognitiveDistortionsGuide, StressResponseExplainer, AttachmentStylesGuide, WindowOfToleranceExplainer } from './psychoeducation';
import { HabitTracker, MicroTaskGoals } from './behaviour-change';
import { CrisisCopingPlan, RelapsePreventionPlan } from './safety';
import { OppositeActionPlanner, LeavesOnAStream, ValuesCompass, JoyMenu, VagusNerveReset, TaskDeescalator } from './new-exercises';
import { SleepWindDown } from './sleep';
import { RejectionReframe } from './rejection';
import { ButterflyTap, ParkTheWorry, OneSmallWin, ReachOutDraft } from './new-exercises/quickReliefExtra';
import { NeedsYouMissed, RideOutACompulsion, AdhdDaySetup, EnergyAndMasking, DrinkingCheck, AfterBetrayal, KnowYourWindow, ComingBackToNow, PrepareForAppointment, CarryingWhatHappened, FertilityCarePlan, BeforeGoodbye, GriefAndLife, AfterJobLoss, PanicRecord, AfterSocialEvent, HealthWorryCheck, PerformancePrep, ContactDecision, CoParentingMessage, NewParentCheck, RepairWithChild, CarerLoad, SensoryProfile, RejectionCheck, AdjustmentsPlan, LookingBack, RelapsePlan, GamblingBarriers, ScreenReset, LovedOneUses, EdSupportPlan, RegularEating, NewFoodSteps, BodyChecking, IdentityReflection, ComingOutPlan, FaithValues, BetweenCultures, AfterRacism, PacingPlan, LivingWithIllness, CycleMoodDiary, EarlyWarningSigns, UrgePlan, AskSomeone } from './new-exercises/clinicalExercises';
import { KindToYourself, TestAWorry, SolveOneProblem, UnderTheAnger, LetterToSomeoneYouMiss, ComparisonCheck, AskForWhatYouNeed, ThreeGoodThings, MoneyWorryPlan, ImposterCheck, WorkConversation, SleepDiary } from './new-exercises/moreExercises';

/** The exercise's own screen, or the newer step-by-step one when it has been written. */
function componentFor(id: string, title: string, component: React.ReactNode): React.ReactNode {
  if (id === 'sleep-diary') return <SleepDiaryView title={title} />;
  if (REAL_EXERCISES[id]) return <RealExerciseView id={id} title={title} />;
  if (EXERCISE_INTROS[id]) return <WithIntro key={id} intro={EXERCISE_INTROS[id]}>{component}</WithIntro>;
  return component;
}

export interface ToolDef {
  id: string;
  title: string;
  description: string;
  time: string;
  component: React.ReactNode | null;
  externalPath?: string;
}

export interface Section {
  id: string;
  label: string;
  subtitle: string;
  info: string;
  tools: ToolDef[];
}

interface ToolStructDef {
  id: string;
  component: React.ReactNode | null;
  externalPath?: string;
}

interface SectionStructDef {
  id: string;
  tools: ToolStructDef[];
}

const SECTION_STRUCT: SectionStructDef[] = [
  {
    id: 'thinking',
    tools: [
      { id: 'thought-challenge', component: <ThoughtChallenger /> },
      { id: 'belief-examination', component: <InnerCriticTranslator /> },
      { id: 'worry-tree', component: <WorryTree /> },
      { id: 'exposure-ladder', component: <ExposureLadder /> },
      { id: 'leaves-stream', component: <LeavesOnAStream /> },
      { id: 'rejection-reframe', component: <RejectionReframe /> },
      { id: 'park-the-worry', component: <ParkTheWorry /> },
      { id: 'test-a-worry', component: <TestAWorry /> },
      { id: 'imposter-check', component: <ImposterCheck /> },
      { id: 'comparison-check', component: <ComparisonCheck /> },
      { id: 'ride-out-a-compulsion', component: <RideOutACompulsion /> },
      { id: 'panic-record', component: <PanicRecord /> },
      { id: 'health-worry-check', component: <HealthWorryCheck /> },
      { id: 'after-social-event', component: <AfterSocialEvent /> },
      { id: 'performance-prep', component: <PerformancePrep /> },
      { id: 'rejection-check', component: <RejectionCheck /> },
      { id: 'looking-back', component: <LookingBack /> },
      { id: 'body-checking', component: <BodyChecking /> },
      { id: 'identity-reflection', component: <IdentityReflection /> },
      { id: 'faith-values', component: <FaithValues /> },
      { id: 'living-with-illness', component: <LivingWithIllness /> },
    ],
  },
  {
    id: 'emotions',
    tools: [
      { id: 'breathing', component: null, externalPath: '/emergency-calm?start=breathing' },
      { id: 'grounding', component: null, externalPath: '/emergency-calm?start=grounding' },
      { id: 'tipp', component: <TIPPSkillTool /> },
      { id: 'urge-surfing', component: <UrgeSurfingTimer /> },
      { id: 'safe-place', component: <SafePlaceVisualization /> },
      { id: 'self-soothing', component: <SelfSoothingKit /> },
      { id: 'opposite-action', component: <OppositeActionPlanner /> },
      { id: 'vagus-reset', component: <VagusNerveReset /> },
      { id: 'butterfly-tap', component: <ButterflyTap /> },
      { id: 'kind-to-yourself', component: <KindToYourself /> },
      { id: 'under-the-anger', component: <UnderTheAnger /> },
      { id: 'needs-you-missed', component: <NeedsYouMissed /> },
      { id: 'after-betrayal', component: <AfterBetrayal /> },
      { id: 'contact-decision', component: <ContactDecision /> },
      { id: 'co-parenting-message', component: <CoParentingMessage /> },
      { id: 'repair-with-child', component: <RepairWithChild /> },
      { id: 'know-your-window', component: <KnowYourWindow /> },
      { id: 'coming-back-to-now', component: <ComingBackToNow /> },
      { id: 'carrying-what-happened', component: <CarryingWhatHappened /> },
      { id: 'before-goodbye', component: <BeforeGoodbye /> },
      { id: 'grief-and-life', component: <GriefAndLife /> },
      { id: 'fertility-care-plan', component: <FertilityCarePlan /> },
    ],
  },
  {
    id: 'patterns',
    tools: [
      { id: 'behaviour-log', component: <BehavioralActivationLog /> },
      { id: 'rumination-timer', component: <RuminationTimer /> },
      { id: 'trigger-tracker', component: <TriggerTracker /> },
      { id: 'energy-audit', component: <EnergyAudit /> },
      { id: 'boundary-builder', component: <BoundaryBuilder /> },
      { id: 'joy-menu', component: <JoyMenu /> },
      { id: 'sleep-wind-down', component: <SleepWindDown /> },
      { id: 'one-small-win', component: <OneSmallWin /> },
      { id: 'reach-out', component: <ReachOutDraft /> },
      { id: 'solve-one-problem', component: <SolveOneProblem /> },
      { id: 'three-good-things', component: <ThreeGoodThings /> },
      { id: 'letter-someone-you-miss', component: <LetterToSomeoneYouMiss /> },
      { id: 'adhd-day-setup', component: <AdhdDaySetup /> },
      { id: 'energy-and-masking', component: <EnergyAndMasking /> },
      { id: 'drinking-check', component: <DrinkingCheck /> },
      { id: 'relapse-plan', component: <RelapsePlan /> },
      { id: 'gambling-barriers', component: <GamblingBarriers /> },
      { id: 'screen-reset', component: <ScreenReset /> },
      { id: 'money-worry-plan', component: <MoneyWorryPlan /> },
      { id: 'work-conversation', component: <WorkConversation /> },
      { id: 'sleep-diary', component: <SleepDiary /> },
      { id: 'loved-one-uses', component: <LovedOneUses /> },
      { id: 'coming-out-plan', component: <ComingOutPlan /> },
      { id: 'between-cultures', component: <BetweenCultures /> },
      { id: 'after-racism', component: <AfterRacism /> },
      { id: 'ed-support-plan', component: <EdSupportPlan /> },
      { id: 'regular-eating', component: <RegularEating /> },
      { id: 'new-food-steps', component: <NewFoodSteps /> },
      { id: 'pacing-plan', component: <PacingPlan /> },
      { id: 'cycle-mood-diary', component: <CycleMoodDiary /> },
      { id: 'prepare-for-appointment', component: <PrepareForAppointment /> },
      { id: 'after-job-loss', component: <AfterJobLoss /> },
      { id: 'new-parent-check', component: <NewParentCheck /> },
      { id: 'carer-load', component: <CarerLoad /> },
      { id: 'sensory-profile', component: <SensoryProfile /> },
      { id: 'adjustments-plan', component: <AdjustmentsPlan /> },
    ],
  },
  {
    id: 'psychoeducation',
    tools: [
      { id: 'anxiety-cycle', component: <AnxietyCycleExplainer /> },
      { id: 'cognitive-distortions', component: <CognitiveDistortionsGuide /> },
      { id: 'stress-response', component: <StressResponseExplainer /> },
      { id: 'attachment-styles', component: <AttachmentStylesGuide /> },
      { id: 'window-of-tolerance', component: <WindowOfToleranceExplainer /> },
    ],
  },
  {
    id: 'behaviour-change',
    tools: [
      { id: 'habit-tracker', component: <HabitTracker /> },
      { id: 'micro-goals', component: <MicroTaskGoals /> },
      { id: 'values-compass', component: <ValuesCompass /> },
      { id: 'task-deescalator', component: <TaskDeescalator /> },
    ],
  },
  {
    id: 'safety',
    tools: [
      { id: 'crisis-plan', component: <CrisisCopingPlan /> },
      { id: 'relapse-prevention', component: <RelapsePreventionPlan /> },
      { id: 'early-warning-signs', component: <EarlyWarningSigns /> },
      { id: 'urge-plan', component: <UrgePlan /> },
      { id: 'ask-someone', component: <AskSomeone /> },
    ],
  },
  {
    id: 'session-prep',
    tools: [
      { id: 'session-prep', component: <SessionPrep /> },
      { id: 'weekly-reflection', component: <WeeklyReflection /> },
      { id: 'worry-time', component: <WorryTimeScheduler /> },
      { id: 'change-readiness', component: <ChangeReadinessWorksheet /> },
      { id: 'communication-templates', component: <CommunicationTemplates /> },
      { id: 'ask-for-what-you-need', component: <AskForWhatYouNeed /> },
      { id: 'social-confidence', component: <SocialConfidenceTracker /> },
    ],
  },
  {
    id: 'quick',
    tools: [
      { id: 'reset', component: null, externalPath: '/emergency-calm' },
      { id: 'panic-reset', component: null, externalPath: '/moments/panicky' },
      { id: 'racing-heart-reset', component: null, externalPath: '/moments/racing-heart' },
      { id: 'sensory-reset', component: null, externalPath: '/moments/sensory-overload' },
      { id: 'anger-cool-down', component: null, externalPath: '/moments/anger' },
      { id: 'restless-release', component: null, externalPath: '/moments/restless' },
      { id: 'cant-sleep-settle', component: null, externalPath: '/moments/cant-sleep' },
      { id: 'overwhelm-reset', component: null, externalPath: '/moments/overwhelmed' },
      { id: 'come-back-to-now', component: null, externalPath: '/moments/faraway' },
      { id: 'numb-reconnect', component: null, externalPath: '/moments/numb' },
      { id: 'thought-loop-break', component: null, externalPath: '/moments/overthinking' },
      { id: 'self-doubt-steady', component: null, externalPath: '/moments/self-doubt' },
      { id: 'low-mood-lift', component: null, externalPath: '/moments/low' },
      { id: 'lonely-ease', component: null, externalPath: '/moments/lonely' },
      { id: 'shame-ease', component: null, externalPath: '/moments/ashamed' },
      { id: 'tearful-settle', component: null, externalPath: '/moments/tearful' },
      { id: 'heartbreak-ease', component: null, externalPath: '/moments/heartbreak' },
      { id: 'message-ex-pause', component: null, externalPath: '/moments/message-my-ex' },
      { id: 'ex-on-my-mind', component: null, externalPath: '/moments/thinking-about-them' },
      { id: 'jealousy-settle', component: null, externalPath: '/moments/jealous' },
      { id: 'homesick-comfort', component: null, externalPath: '/moments/homesick' },
      { id: 'exam-nerves-steady', component: null, externalPath: '/moments/exam-nerves' },
      { id: 'after-argument-cool', component: null, externalPath: '/moments/after-argument' },

      { id: 'dread-step', component: null, externalPath: '/moments/dreading' },
      { id: 'guilt-check', component: null, externalPath: '/moments/guilty' },
      { id: 'pressure-fear-of-failure', component: null, externalPath: '/moments/fear-of-failure' },
      { id: 'pressure-saying-no', component: null, externalPath: '/moments/saying-no' },
      { id: 'pressure-rest-guilt', component: null, externalPath: '/moments/rest-guilt' },
      { id: 'pressure-feeling-stuck', component: null, externalPath: '/moments/feeling-stuck' },
      { id: 'pressure-starting-again', component: null, externalPath: '/moments/starting-again' },
      { id: 'pressure-not-enough', component: null, externalPath: '/moments/not-enough' },
      { id: 'pressure-disappointing-people', component: null, externalPath: '/moments/disappointing-people' },
      { id: 'pressure-all-or-nothing', component: null, externalPath: '/moments/all-or-nothing' },
      { id: 'pressure-too-hard-on-yourself', component: null, externalPath: '/moments/too-hard-on-yourself' },
      { id: 'pressure-overthinking-exhaustion', component: null, externalPath: '/moments/overthinking-exhaustion' },
      { id: 'pressure-control-everything', component: null, externalPath: '/moments/control-everything' },
      { id: 'pressure-asking-for-help', component: null, externalPath: '/moments/asking-for-help' },
      { id: 'pressure-life-figured-out', component: null, externalPath: '/moments/life-figured-out' },


      { id: 'focus-block', component: <FocusBlockScheduler /> },
      { id: 'burnout-check', component: <BurnoutDiagnostic /> },
    ],
  },
  {
    id: 'assessments',
    tools: [
      { id: 'phq9', component: null, externalPath: '/assessment/phq9' },
      { id: 'gad7', component: null, externalPath: '/assessment/gad7' },
      { id: 'dass21', component: null, externalPath: '/assessment/dass21' },
      { id: 'assessment-history', component: null, externalPath: '/assessment/history' },
    ],
  },
];

export function useToolSections(t: (key: string) => string): Section[] {
  const { read } = useReading();
  const say = useSay();
  // The written exercise library, one section holding every library exercise.
  const library: Section = {
    id: 'library',
    label: say('Exercises'),
    subtitle: '',
    info: '',
    tools: EXERCISE_GROUPS.flatMap((g) => g.exercises.map((e) => ({
      id: e.id,
      title: read(e.title),
      description: read(e.summary),
      time: read(e.time),
      component: componentFor(e.id, read(e.title), <LibraryExerciseView id={e.id} />),
    }))),
  };
  return [...SECTION_STRUCT.map((s) => ({
    id: s.id,
    label: t(`allToolsHub.sections.${s.id}.label`),
    subtitle: t(`allToolsHub.sections.${s.id}.subtitle`),
    info: t(`allToolsHub.sections.${s.id}.info`),
    tools: s.tools.map((tl) => ({
      id: tl.id,
      title: t(`allToolsHub.sections.${s.id}.tools.${tl.id}.title`),
      description: t(`allToolsHub.sections.${s.id}.tools.${tl.id}.description`),
      // Past results has no length. An empty text comes back as its own name, so never show that.
      time: tl.id === 'assessment-history' ? '' : t(`allToolsHub.sections.${s.id}.tools.${tl.id}.time`),
      component: componentFor(tl.id, t(`allToolsHub.sections.${s.id}.tools.${tl.id}.title`), tl.component),
      externalPath: tl.externalPath,
    })),
  })), library];
}

/**
 * Regroups the same 41 tools above by what the person is going through
 * rather than by clinical modality — "Anxious right now" instead of
 * "Emotions", "Stuck in a thought" instead of "Thinking" — so someone can
 * scan and pick without already knowing a tool's name or category. Every
 * tool id below must appear in exactly one group (enforced by a test).
 *
 * Reuses each tool's already-resolved title/description/time from
 * useToolSections() rather than re-keying i18n content under new group
 * ids — only the 8 group-level label/subtitle/info strings are new.
 */
const NEED_GROUPS: { id: string; toolIds: string[] }[] = [
  {
    id: 'anxious-now',
    toolIds: [
      'breathing', 'grounding', 'reset', 'tipp', 'urge-surfing', 'know-your-window', 'coming-back-to-now',
      'safe-place', 'self-soothing', 'opposite-action', 'vagus-reset', 'anxiety-cycle', 'window-of-tolerance',
      'panic-reset', 'racing-heart-reset', 'sensory-reset', 'anger-cool-down', 'restless-release',
      'overwhelm-reset', 'come-back-to-now', 'numb-reconnect', 'tearful-settle', 'dread-step', 'butterfly-tap', 'exam-nerves-steady',
    ],
  },
  {
    id: 'thought-loop',
    toolIds: [
      'thought-challenge', 'belief-examination', 'worry-tree',
      'exposure-ladder', 'rumination-timer', 'cognitive-distortions', 'leaves-stream',
      'thought-loop-break', 'self-doubt-steady', 'shame-ease', 'guilt-check', 'park-the-worry',
      'pressure-fear-of-failure', 'pressure-saying-no', 'pressure-rest-guilt', 'pressure-feeling-stuck', 'pressure-starting-again', 'pressure-not-enough',
      'pressure-disappointing-people', 'pressure-all-or-nothing', 'pressure-too-hard-on-yourself', 'pressure-overthinking-exhaustion', 'pressure-control-everything', 'pressure-asking-for-help', 'pressure-life-figured-out',
      'test-a-worry', 'kind-to-yourself', 'comparison-check', 'ride-out-a-compulsion', 'carrying-what-happened', 'panic-record', 'health-worry-check', 'rejection-check', 'body-checking', 'imposter-check',
    ],
  },
  {
    id: 'running-empty',
    toolIds: ['energy-audit', 'burnout-check', 'stress-response', 'behaviour-log', 'focus-block', 'joy-menu', 'task-deescalator', 'low-mood-lift', 'one-small-win', 'solve-one-problem', 'three-good-things', 'adhd-day-setup', 'energy-and-masking', 'prepare-for-appointment', 'after-job-loss', 'new-parent-check', 'carer-load', 'sensory-profile', 'adjustments-plan', 'looking-back', 'pacing-plan', 'living-with-illness', 'money-worry-plan', 'work-conversation'],
  },
  {
    id: 'new-habit',
    toolIds: ['habit-tracker', 'micro-goals', 'change-readiness', 'values-compass', 'drinking-check', 'relapse-plan', 'gambling-barriers', 'screen-reset', 'regular-eating', 'new-food-steps'],
  },
  {
    id: 'relationships',
    toolIds: ['boundary-builder', 'communication-templates', 'social-confidence', 'after-social-event', 'performance-prep', 'attachment-styles', 'lonely-ease', 'reach-out', 'jealousy-settle', 'after-argument-cool', 'homesick-comfort', 'ask-for-what-you-need', 'under-the-anger', 'after-betrayal', 'needs-you-missed', 'contact-decision', 'co-parenting-message', 'repair-with-child', 'loved-one-uses', 'coming-out-plan', 'between-cultures', 'after-racism'],
  },
  {
    id: 'therapy-prep',
    toolIds: ['session-prep', 'weekly-reflection', 'trigger-tracker', 'worry-time', 'ed-support-plan'],
  },
  {
    id: 'safety-planning',
    toolIds: ['crisis-plan', 'relapse-prevention', 'early-warning-signs', 'urge-plan', 'ask-someone'],
  },
  {
    id: 'check-in-self',
    toolIds: ['phq9', 'gad7', 'dass21', 'assessment-history', 'identity-reflection', 'faith-values', 'cycle-mood-diary'],
  },
  {
    id: 'sleep-difficulties',
    toolIds: ['sleep-diary', 'sleep-wind-down', 'cant-sleep-settle'],
  },
  {
    id: 'rejection',
    toolIds: ['rejection-reframe', 'heartbreak-ease', 'message-ex-pause', 'ex-on-my-mind', 'letter-someone-you-miss', 'before-goodbye', 'grief-and-life', 'fertility-care-plan'],
  },
];

export function useNeedGroups(t: (key: string) => string): Section[] {
  const sections = useToolSections(t);
  const toolById = new Map<string, ToolDef>();
  for (const section of sections) {
    for (const tool of section.tools) toolById.set(tool.id, tool);
  }
  const { read } = useReading();
  return [
    ...NEED_GROUPS.map((group) => ({
      id: group.id,
      label: t(`allToolsHub.needGroups.${group.id}.label`),
      subtitle: t(`allToolsHub.needGroups.${group.id}.subtitle`),
      info: t(`allToolsHub.needGroups.${group.id}.info`),
      tools: group.toolIds.map((id) => toolById.get(id)).filter((tool): tool is ToolDef => Boolean(tool)),
    })),
    ...EXERCISE_GROUPS.map((group) => ({
      id: group.id,
      label: read(group.label),
      subtitle: read(group.subtitle),
      info: read(group.info),
      tools: group.exercises.map((e) => toolById.get(e.id)).filter((tool): tool is ToolDef => Boolean(tool)),
    })),
  ];
}

/**
 * A flat, searchable index of every evidence-based exercise, translated into
 * the active language, used by the Toolkit finder.
 */
export function useToolIndex() {
  const { t } = useTranslation('tools');
  const sections = useToolSections(t);
  return sections.flatMap((section) =>
    section.tools.map((tool) => ({
      id: tool.id,
      title: tool.title,
      detail: tool.description,
      meta: `${tool.time} · ${section.label}`,
      text: `${tool.title} ${tool.description} ${section.label} ${section.subtitle} ${section.info}`,
    })),
  );
}
