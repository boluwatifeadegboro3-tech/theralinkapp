/**
 * An exercise that is carried into real life: why it helps, a worked example,
 * a few questions, a plan, and (when `after` is set) a second part once the
 * person has done it. All text is Theralink's own English and is shown through
 * read(), like the Library; nothing a person writes is ever part of it.
 */
export interface AskStep {
  id: string;
  ask: string;
  hint?: string;
  /** Shown under the box: what makes a useful answer. */
  tip?: string;
  /**
   * write: a text box. one / many: tap to choose. when: a date and time.
   * wait: tap how long to wait (`minutes` matches `options`).
   * days: give each thing chosen in `from` a day. each: say how each one went.
   */
  kind: 'write' | 'one' | 'many' | 'when' | 'wait' | 'days' | 'each';
  options?: string[];
  minutes?: number[];
  from?: string[];
  /** People can add an answer of their own to the options. */
  own?: boolean;
  /** An option such as "None of these", which needs no line on the plan. */
  none?: number;
  optional?: boolean;
  /** This answer in the worked example. */
  eg?: string;
}

/** One line on the plan or the result: an answer, an answer before and after, or fixed text. */
export interface Row { label: string; from?: string; now?: string; text?: string }

export interface RealExercise {
  id: string;
  toolType: string;
  why: string;
  /** The worked example in one or two sentences: who, and what is going on. */
  scene?: string;
  /** Who should not do this, or what needs a person instead. */
  careful?: string;
  /** Say `careful` again above the first question, where someone may be at risk. */
  carefulFirst?: true;
  basis: string;
  ask: AskStep[][];
  go?: {
    title: string;
    rows: Row[];
    /** Minutes after the chosen time before we ask; or days from now when no time is asked for. */
    askAfter?: number;
    askInDays?: number;
  };
  after?: AskStep[][];
  found: { title: string; rows: Row[]; /** What to try next, by the option picked in `by`. */ next: { by?: string; texts: string[] } };
}

type Extra = Omit<AskStep, 'id' | 'ask' | 'kind'>;
export const write = (id: string, ask: string, extra: Extra = {}): AskStep => ({ id, ask, kind: 'write', ...extra });
export const one = (id: string, ask: string, options: string[], extra: Extra = {}): AskStep => ({ id, ask, kind: 'one', options, ...extra });
export const many = (id: string, ask: string, options: string[], extra: Extra = {}): AskStep => ({ id, ask, kind: 'many', options, own: true, ...extra });
export const when = (id: string, ask: string, extra: Extra = {}): AskStep => ({ id, ask, kind: 'when', optional: true, ...extra });
export const HOW_IT_WENT = ['Easier than I expected', 'About as hard as I expected', 'Harder than I expected', "I didn't get to it"];
