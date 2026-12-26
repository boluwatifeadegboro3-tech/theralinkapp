import ts from 'typescript';
import { readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';
import { SUBTOPICS, WELLBEING_AREAS } from '@/config/libraryLists';
import { AREA_SHORT } from '@/config/libraryThemes';

/**
 * Every English text looked up by its own wording (see src/i18n/plain.tsx):
 * literals passed to `say(...)`, plus the content those screens are built from.
 */
type Fields = { fields?: string[]; calls?: Record<string, number[]>; consts?: string[]; /** Every sentence in the file is shown. */ all?: true };

const STEP_FIELDS = ['label', 'body', 'placeholder', 'doneLabel', 'options', 'optionTags', 'resumeTitle'];
const CONTENT: Record<string, Fields> = {
  'src/components/therapist/GuideBriefView.tsx': { consts: ['TAG_WORDS'] },
  'src/lib/momentVariants.ts': { fields: STEP_FIELDS, calls: { v: [0, 1] } },
  'src/pages/MomentsAll.tsx': { fields: ['title', 'label'], calls: { m: [1] } },
  'src/pages/QuickMomentCapture.tsx': { fields: ['title', 'prompt'] },
  'src/components/calm/CalmNowButton.tsx': { fields: ['label', 'hint'] },
  'src/components/invite/InviteMyTherapistCard.tsx': { fields: [], consts: ['STATUS_LABEL', 'errorText'] },
  'src/components/settings/JoinOrganisationSection.tsx': { fields: [], consts: ['SERVER_REASONS', 'UNKNOWN_REASON'] },
  // Content kept apart from the screens that show it.
  'src/lib/checkups.ts': { fields: ['name'] },
  'src/config/safetySteps.ts': { fields: ['label', 'hint'] },
  'src/components/coping/safetyPlan.ts': { fields: ['label', 'hint'] },
  'src/components/therapist/safety/SafetyPage.tsx': { consts: ['KIND_TITLE'] },
  'src/components/therapist/safety/SafetyRecordView.tsx': { consts: ['KIND_TITLE'] },
  'src/config/needs.ts': { fields: ['label', 'title', 'time'] },
  'src/lib/firstWeekGuide.ts': { all: true },
  'src/lib/toolkitGuidance.ts': { all: true },
  'src/lib/customMomentTopics.ts': { all: true },
  'src/lib/eveningClosure.ts': { all: true },
  'src/lib/focusGoalPlan.ts': { all: true },
  'src/lib/sharingAgreement.ts': { all: true },
  'src/lib/therapistFocusAreas.ts': { all: true },
  'src/lib/worryTreeIdeas.ts': { all: true },
  'src/lib/momentPractice.ts': { fields: ['rawLabel', 'rawBody'] },
  'src/config/questionnaireConfig.ts': { fields: ['question', 'label', 'placeholder'] },
  'src/lib/guestTherapistOnboarding.ts': { calls: { need: [2] } },
  'src/lib/crisisDirectory.ts': { fields: ['description', 'title'], consts: ['DESCRIPTIONS'] },
  'src/lib/therapistSubscription.ts': { fields: ['features'], consts: ['SHARED_FEATURES'] },
  'src/lib/humanLabels.ts': { consts: ['SPECIFIC_LABELS'] },
  'src/lib/checkInAcknowledgement.ts': { consts: ['SESSION_LINE'] },
  'src/lib/calendarInvite.ts': { consts: ['CALENDAR_EVENT_TITLE'] },
  'src/lib/dailyRhythm.ts': { consts: ['WEEKDAYS'] },
  'src/lib/wellbeing.ts': { fields: ['title', 'reason'] },
  'src/pages/Library.tsx': { consts: ['PRACTICE_LABEL'] },
  'src/components/tracks/LessonTryThis.tsx': { consts: ['PRACTICE_LABEL'] },
  'src/config/practiceGroups.ts': { fields: ['label'] },
  'src/lib/eveningWindDown.ts': { fields: ['title', 'body'] },
  'src/components/coping/copingPlanFields.ts': { fields: ['label', 'hint'] },
  'src/hooks/useClinicalAssessments.ts': { consts: ['SEVERITY_EXPLANATIONS'] },
  'src/components/growth/MonthInReview.tsx': { fields: ['label'] },
  'src/components/growth/InsightSections.tsx': { fields: ['title'] },
  'src/components/library/SleepSounds.tsx': { fields: ['label', 'hint', 'title'] },
  'src/components/library/WaysToUse.tsx': { fields: ['label', 'hint'] },
  'src/components/findSupport/TherapistDiscoveryPanel.tsx': { consts: ['MODALITIES', 'LANGUAGES', 'UK_REGIONS'] },
  'src/components/findSupport/TherapistMatching.tsx': { consts: ['FALLBACK'] },
  'src/components/landing/editorial/OrganisationsBand.tsx': { fields: ['title', 'body'] },
  'src/components/tracks/MilestoneModal.tsx': { fields: ['title', 'subtitle'] },
  'src/components/therapist/TreatmentPlanEditor.tsx': { fields: ['label', 'placeholder'] },
  'src/components/therapist/BillingDetailsCard.tsx': { fields: ['label', 'hint'] },
  'src/components/therapist/ImportClientsDialog.tsx': { fields: ['label'] },
  'src/components/therapist/dashboard/SetupChecklist.tsx': { fields: ['label', 'action'] },
  'src/components/tools/focus/FocusBlockScheduler.tsx': { fields: ['label'] },
  'src/components/tools/transitions/ChangeReadinessWorksheet.tsx': { fields: ['label', 'description', 'prompts'] },
  'src/components/client/AboutMyTherapist.tsx': { consts: ['FORMAT_LABEL'] },
  'src/components/client/SharedTreatmentPlanCard.tsx': { fields: ['label'] },
  'src/components/dashboard/DailyFlow.tsx': { fields: ['label', 'time'] },
  'src/pages/TherapistOnboarding.tsx': { fields: ['fallback'], consts: ['MODALITIES', 'LANGUAGE_PRESETS', 'ACCREDITATION_BODIES'] },
  'src/pages/CheckInFlow.tsx': { consts: ['FALLBACK_QUESTIONS'] },
  'src/pages/Toolkit.tsx': { fields: ['kind', 'hint'] },
  'src/pages/ClinicalEvidence.tsx': { fields: ['title', 'body', 'measures', 'why'] },
  'src/pages/MentalHealthApp.tsx': { fields: ['title', 'body'], consts: ['LIMITS'] },
  'src/pages/tools/ColdReset.tsx': { fields: ['label', 'detail'] },
  'src/components/toolkit/SkillsPanel.tsx': { fields: ['label'] },
  'src/components/support/TheraModePicker.tsx': { consts: ['CHOSEN'] },
  'src/components/therapist/SessionRequestsCard.tsx': { consts: ['STATUS_LABEL'] },
  'src/components/tools/psychoeducation/CognitiveDistortionsGuide.tsx': { fields: ['name', 'example', 'fix'] },
  'src/config/libraryThemes.ts': { fields: ['title'] },
  'src/pages/FocusAreas.tsx': { consts: ['GROUP_SHORT'] },
  'src/pages/Assessment.tsx': { fields: ['title', 'name'] },
  'src/pages/Auth.tsx': { consts: ['FORM_ERRORS'] },
  'src/pages/ResetPassword.tsx': { consts: ['FORM_ERRORS'] },
  'src/pages/Growth.tsx': { fields: ['text', 'explain'], consts: ['KIND_LABEL'] },
};
for (const file of readdirSync('src/components/tools/new-exercises').filter((f) => f.endsWith('.tsx'))) {
  CONTENT[`src/components/tools/new-exercises/${file}`] = { fields: ['title', 'summary', 'howTo', 'label', 'hint', 'options', 'saveLabel', 'placeholder', 'intro', 'description'] };
}
for (const file of readdirSync('src/pages/moments').filter((f) => f.endsWith('.tsx'))) {
  CONTENT[`src/pages/moments/${file}`] = { fields: [...STEP_FIELDS, 'title'] };
}

const literal = (node: ts.Node | undefined): string | undefined =>
  (node && ts.isStringLiteralLike(node) ? node.text : node && ts.isJsxExpression(node) ? literal(node.expression) : undefined);

export function collectPlainTexts(): string[] {
  const found = new Set<string>();
  const add = (text: string | undefined) => {
    if (text && /[A-Za-z]{2}/.test(text)) found.add(text);
  };
  const literalsIn = (node: ts.Node) => {
    if (ts.isStringLiteralLike(node) && /^[A-Z].*/.test(node.text)) add(node.text);
    ts.forEachChild(node, literalsIn);
  };

  /** The text itself, or each text in `a ? 'x' : 'y'` and `a ?? 'x'`. */
  const choicesIn = (node: ts.Node | undefined): void => {
    if (!node) return;
    if (ts.isParenthesizedExpression(node)) choicesIn(node.expression);
    else if (ts.isConditionalExpression(node)) { choicesIn(node.whenTrue); choicesIn(node.whenFalse); }
    else if (ts.isBinaryExpression(node)) choicesIn(node.right);
    else add(literal(node));
  };

  const visitFile = (file: string) => {
    const code = readFileSync(file, 'utf8');
    const content = CONTENT[file];
    if (!content && !/\bsay\(|usePageMeta\(/.test(code)) return;
    const source = ts.createSourceFile(file, code, ts.ScriptTarget.Latest, true, file.endsWith('x') ? ts.ScriptKind.TSX : ts.ScriptKind.TS);
    const visit = (node: ts.Node) => {
      if (ts.isCallExpression(node) && ts.isIdentifier(node.expression)) {
        const name = node.expression.text;
        if (name === 'say' || name === 'print') choicesIn(node.arguments[0]);
        if (name === 'usePageMeta' && node.arguments[0] && ts.isObjectLiteralExpression(node.arguments[0])) {
          for (const prop of node.arguments[0].properties) if (ts.isPropertyAssignment(prop)) choicesIn(prop.initializer);
        }
        content?.calls?.[name]?.forEach((i) => add(literal(node.arguments[i])));
      }
      if (content && (ts.isPropertyAssignment(node) || ts.isJsxAttribute(node))) {
        const name = node.name.getText();
        const value = node.initializer;
        if (value && content.fields?.includes(name)) {
          add(literal(value));
          if (ts.isArrayLiteralExpression(value)) value.elements.forEach((element) => add(literal(element)));
        }
        if (value && name === 'headingPlain') {
          const siblings = node.parent.properties as ts.NodeArray<ts.Node>;
          const emphasis = siblings.find((x): x is ts.PropertyAssignment | ts.JsxAttribute =>
            (ts.isPropertyAssignment(x) || ts.isJsxAttribute(x)) && x.name.getText() === 'headingEmphasis');
          const [plain, stressed] = [literal(value), literal(emphasis?.initializer)];
          if (plain && stressed) add(`${plain} <em>${stressed}</em>`);
        }
      }
      if (content?.consts && ts.isVariableDeclaration(node) && content.consts.includes(node.name.getText()) && node.initializer) literalsIn(node.initializer);
      ts.forEachChild(node, visit);
    };
    if (content?.all) source.statements.filter((part) => !ts.isImportDeclaration(part)).forEach(literalsIn);
    visit(source);
  };

  const walk = (dir: string) => {
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      const file = path.posix.join(dir, entry.name);
      if (entry.isDirectory()) { if (!/__tests__|i18n|integrations|^test$/.test(entry.name)) walk(file); }
      else if (/\.tsx?$/.test(entry.name) && !/\.test\./.test(entry.name)) visitFile(file);
    }
  };
  walk('src');
  // The Library's own headings, which reach the page from its lists.
  ['Short reads', 'Courses', ...WELLBEING_AREAS.map((area) => area.title), ...Object.values(AREA_SHORT), ...Object.values(SUBTOPICS).flat()].forEach((text) => add(text));
  return [...found];
}

type Tree = Record<string, unknown>;

/** Flat `a.b.c` keys of one language file, whichever way the file nests them. */
export function flatKeys(tree: Tree, prefix = '', out = new Set<string>()): Set<string> {
  for (const [key, value] of Object.entries(tree)) {
    const full = prefix ? `${prefix}.${key}` : key;
    if (value && typeof value === 'object') flatKeys(value as Tree, full, out);
    else if (typeof value === 'string' && value.trim()) out.add(full);
  }
  return out;
}

/**
 * Every `t('key', 'English')` as `file:key`, with the file that `t` really reads.
 * A label of the same name in another file does not count as a translation.
 */
export function collectKeyedTexts(skip: (file: string) => boolean): Map<string, string> {
  const found = new Map<string, string>();
  const visitFile = (file: string) => {
    const code = readFileSync(file, 'utf8');
    if (!code.includes('useTranslation(')) return;
    const source = ts.createSourceFile(file, code, ts.ScriptTarget.Latest, true, file.endsWith('x') ? ts.ScriptKind.TSX : ts.ScriptKind.TS);
    const hooks: { scope: ts.Node; name: string; ns: string }[] = [];
    const findHooks = (node: ts.Node) => {
      if (ts.isVariableDeclaration(node) && node.initializer && ts.isCallExpression(node.initializer)
        && node.initializer.expression.getText() === 'useTranslation' && ts.isObjectBindingPattern(node.name)) {
        const arg = node.initializer.arguments[0];
        const ns = literal(arg && ts.isArrayLiteralExpression(arg) ? arg.elements[0] : arg) ?? 'common';
        let scope: ts.Node = node;
        while (!ts.isBlock(scope) && !ts.isSourceFile(scope)) scope = scope.parent;
        for (const el of node.name.elements) {
          if ((el.propertyName ?? el.name).getText() === 't') hooks.push({ scope, name: el.name.getText(), ns });
        }
      }
      ts.forEachChild(node, findHooks);
    };
    findHooks(source);
    const nsFor = (node: ts.Node, name: string) => {
      for (let up: ts.Node | undefined = node; up; up = up.parent) {
        const hook = hooks.find((h) => h.scope === up && h.name === name);
        if (hook) return hook.ns;
      }
      return undefined;
    };
    const visit = (node: ts.Node) => {
      if (ts.isCallExpression(node) && ts.isIdentifier(node.expression)) {
        let ns = nsFor(node, node.expression.text);
        let key = literal(node.arguments[0]);
        if (ns && key) {
          let english = literal(node.arguments[1]);
          for (const arg of node.arguments.slice(1)) {
            if (!ts.isObjectLiteralExpression(arg)) continue;
            for (const prop of arg.properties) {
              if (!ts.isPropertyAssignment(prop)) continue;
              if (prop.name.getText() === 'ns') ns = literal(prop.initializer) ?? ns;
              if (prop.name.getText() === 'defaultValue') english = literal(prop.initializer);
            }
          }
          if (/^\w+:/.test(key)) [ns, key] = key.split(':');
          if (english?.trim()) found.set(`${ns}:${key}`, english);
        }
      }
      ts.forEachChild(node, visit);
    };
    visit(source);
  };
  const walk = (dir: string) => {
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      const file = path.posix.join(dir, entry.name);
      if (entry.isDirectory()) { if (!/__tests__|i18n|integrations|^test$/.test(entry.name)) walk(file); }
      else if (/\.tsx?$/.test(entry.name) && !/\.test\./.test(entry.name) && !skip(file)) visitFile(file);
    }
  };
  walk('src');
  return found;
}
