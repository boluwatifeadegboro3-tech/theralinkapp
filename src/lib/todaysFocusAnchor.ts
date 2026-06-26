// Today's Focus — Layer 1 (predictable anchor)
// Pure time-of-day phrase. Always shown, never empty.

export type TimeBand = 'morning' | 'midday' | 'evening' | 'late_night';

export interface TimeAnchor {
  band: TimeBand;
  text: string;
}

export function getTimeBand(date: Date = new Date()): TimeBand {
  const h = date.getHours();
  if (h >= 6 && h < 12) return 'morning';
  if (h >= 12 && h < 17) return 'midday';
  if (h >= 17 && h < 24) return 'evening';
  return 'late_night';
}

const ANCHORS: Record<TimeBand, string> = {
  morning: 'Good morning. A good day to start with one small thing.',
  midday: "Halfway through. How's the day sitting with you?",
  evening: 'The day is winding down. Give yourself permission to let it.',
  late_night:
    "It's late. Whatever brought you here, you don't have to figure it out tonight.",
};

export function getTimeAnchor(date: Date = new Date()): TimeAnchor {
  const band = getTimeBand(date);
  return { band, text: ANCHORS[band] };
}
