/**
 * The next check-in question, read out of the reply while it is still being
 * written, so nobody waits for the notes that follow it. Returns null until
 * the question and its tappable answers are complete, and for a check-in that
 * is finishing.
 */
export function earlyQuestion(partial: string): { question: string; suggestions: string[] } | null {
  const m = partial.match(/"done"\s*:\s*false\s*,\s*"question"\s*:\s*("(?:[^"\\]|\\.)*")\s*,\s*"suggestions"\s*:\s*(\[[^\]]*\])/);
  if (!m) return null;
  try {
    const question = String(JSON.parse(m[1])).trim().replace(/^["'“”]+|["'“”]+$/g, '').trim();
    const list = JSON.parse(m[2]);
    const suggestions = (Array.isArray(list) ? list : [])
      .filter((s): s is string => typeof s === 'string').map((s) => s.trim()).filter((s) => s && s.length <= 40).slice(0, 4);
    return question ? { question, suggestions } : null;
  } catch { return null; }
}
