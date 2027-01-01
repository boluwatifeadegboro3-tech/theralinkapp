// Steps nobody generates: what a person sees when they may be in danger, for
// concerns AI must not answer, and when the AI is unavailable. Each one is
// written here once and said in the person's language.
import { voiceInLanguage } from "../_shared/email-voice.ts";

export interface FixedStep { title: string; body: string; route: string | null; category: string; duration: number | null }

/** For someone who may be in danger today. */
export function safetySteps(language: string): (FixedStep & { slot: "right_now" | "later_today" | "this_afternoon" | "tonight" })[] {
  const { say } = voiceInLanguage(language);
  return [
    {
      slot: "right_now",
      title: say("Get somewhere you feel safe"),
      body: say("If you are in danger right now, move to a safer place or call your local emergency number."),
      route: "/get-help", category: "safety", duration: null,
    },
    {
      slot: "later_today",
      title: say("Think of one person you trust"),
      body: say("One text or call to someone safe is enough. You do not have to explain everything."),
      route: "/chat", category: "safety", duration: null,
    },
    {
      slot: "this_afternoon",
      title: say("Write down what happened, only if it feels safe"),
      body: say("A few lines, in your own words. You can stop at any point."),
      route: "/journal", category: "safety", duration: null,
    },
    {
      slot: "tonight",
      title: say("See the support available to you"),
      body: say("Confidential helplines and services you can contact today."),
      route: "/get-help", category: "safety", duration: null,
    },
  ];
}

/** The one step for a focus area AI must never write about. `concern` stays in English: it is how the area is matched. */
export function unreviewedStep(concernId: string, language: string): FixedStep & { concern: string } {
  const { say } = voiceInLanguage(language);
  return concernId === "hurt_myself_when_too_much"
    ? {
      title: say("Have a plan for when the urge comes"),
      body: say("Write down three things to try first, such as holding ice, going where other people are or texting someone, and save a helpline number in your phone. If you are in danger or have hurt yourself badly, call your local emergency number now."),
      category: "safety", concern: "hurt myself when things get too much", route: "/get-help", duration: null,
    }
    : {
      title: say("A note on what you shared"),
      body: say("We don't yet have dedicated guidance for this kind of thought, and we'd rather tell you that honestly than guess. The International OCD Foundation specialises in this. You can find their details on the Get Help page."),
      category: "unreviewed_support", concern: "thoughts that scare me", route: "/get-help", duration: null,
    };
}

/**
 * One ready-made step for a focus area when the AI could not write one and the
 * person does not read English. They never name the area, because its name is
 * kept in English. `area` is that name with anything they wrote about it.
 */
export function readyStep(area: string, language: string, used: ReadonlySet<string>): FixedStep {
  const { say } = voiceInLanguage(language);
  const has = (re: RegExp) => re.test(area.toLowerCase());
  const fits: FixedStep[] = [];
  const add = (title: string, body: string, category: string, duration: number) => fits.push({ title, body, category, duration, route: null });
  if (has(/\b(family|parents?|mum|mom|dad|partner|relationships?|friends?|friendships?|conflict|argu\w*|boss|colleagues?)\b/)) {
    add(say("Write one calm sentence to say"), say("Write the one thing you want them to understand, in one sentence starting with \"I feel\". Keep it on your phone for the next conversation."), "relationships", 5);
  }
  if (has(/\b(too much|overwhelm\w*|swamped|drowning)\b/)) {
    add(say("Empty your head onto paper"), say("Write down everything on your mind for two minutes, then circle the one thing that matters most today."), "practical", 5);
  }
  if (has(/\b(stuck|motivat\w*|procrastinat\w*|work|job|study|exams?|school|uni|deadline|burnout|money|debt|bills?)\b/)) {
    add(say("Do just the first two minutes"), say("Pick one thing you have been putting off and do only the first two minutes of it. Stopping after that is fine."), "practical", 3);
  }
  if (has(/\b(anx\w*|worr\w*|panic\w*|fears?|afraid|scared|nervous|overthink\w*|ruminat\w*)\b/)) {
    add(say("Write the worry, then one fact"), say("Write what you are worried will happen, then one thing you know is true right now."), "thoughts", 5);
  }
  if (has(/\b(sleep\w*|tired|insomnia|energy|exhaust\w*)\b/)) {
    add(say("Wind down 30 minutes earlier"), say("Tonight, put your phone away 30 minutes before bed and dim the lights. If something is on your mind, write it down first so it can wait until morning."), "sleep", 5);
  }
  if (has(/\b(sad\w*|low|lonel\w*|grief|griev\w*|loss|lost someone|depress\w*|alone|dying|death|died|numb|empty)\b/)) {
    add(say("Message one person today"), say("Send a short message to someone you trust. It can be as simple as \"thinking of you\"."), "connection", 3);
  }
  add(say("Name the part you can change"), say("Write one sentence that starts with \"The hardest part is\". Under it, write one thing about that part you could change, ask for or put off this week."), "reflection", 5);
  return fits.find((step) => !used.has(step.title)) ?? fits[0];
}
