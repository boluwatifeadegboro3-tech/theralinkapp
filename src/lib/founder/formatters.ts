// Founder dashboard formatters — plain-language helpers

export function fmtRelativeExact(iso: string | null): string {
  if (!iso) return "Never";
  const d = new Date(iso);
  const diffMs = Date.now() - d.getTime();
  const diffMin = Math.floor(diffMs / 60000);
  const diffHr = Math.floor(diffMs / 3600000);
  const diffDay = Math.floor(diffMs / 86400000);
  const time = d.toLocaleTimeString("en-GB", { hour: "numeric", minute: "2-digit", hour12: true });
  if (diffMin < 1) return "Just now";
  if (diffMin < 60) return `${diffMin}m ago`;
  if (diffHr < 24 && diffDay === 0) return `Today, ${time}`;
  if (diffDay === 1) return `Yesterday, ${time}`;
  if (diffDay < 7) return `${diffDay} days ago`;
  return d.toLocaleDateString("en-GB", { month: "short", day: "numeric", year: "2-digit" });
}

export function fmtDate(iso: string | null): string {
  if (!iso) return ".";
  return new Date(iso).toLocaleDateString("en-GB", { month: "short", day: "numeric", year: "2-digit" });
}

export function humanRate(num: number, den: number, unit = "users"): string {
  if (!den) return `Not enough data yet`;
  if (den <= 10) return `${num} in ${den} ${unit}`;
  const pct = Math.round((num / den) * 100);
  return `${num} of ${den} ${unit} (${pct}%)`;
}

export type Light = "green" | "amber" | "red";

export function lightForRate(num: number, den: number, greenThr = 0.4, amberThr = 0.2): Light {
  if (!den) return "amber";
  const r = num / den;
  if (r >= greenThr) return "green";
  if (r >= amberThr) return "amber";
  return "red";
}

export function lightForDelta(curr: number, prev: number): Light {
  if (curr > prev) return "green";
  if (curr === prev) return "amber";
  return "red";
}

export function frequencyColor(freq: string): string {
  switch (freq) {
    case "Daily": return "#3F6B4F";
    case "Weekly": return "#5C7E5C";
    case "Occasional": return "#B8862F";
    default: return "#B85A3E";
  }
}
