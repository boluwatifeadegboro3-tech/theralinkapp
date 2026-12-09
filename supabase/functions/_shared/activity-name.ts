/**
 * Mirror of src/lib/activityName.ts. Completed activities are saved under
 * short names ("Overthinking" for the Overthinking Moment), so prompts and
 * summaries name them through this rule instead of using the bare title.
 */
export function activityName(title: string | null | undefined, source?: string | null): string {
  const name = (title ?? "").trim();
  if (!name) return "An activity";
  switch (source) {
    case "moment":
      return /moment$/i.test(name) ? `The ${name}` : `The ${name} Moment`;
    case "skill":
      return /practice$/i.test(name) ? name : `${name} practice`;
    case "track_module":
      return `The "${name}" lesson`;
    default:
      return `"${name}"`;
  }
}
