/**
 * Reads converse-checkin's reply. The question can come first, on its own, so
 * it is on screen while the rest is still being written. A server that answers
 * all at once is read just the same.
 */
export async function readCheckInReply(data: unknown, onQuestion: (question: string, suggestions: string[]) => void): Promise<Record<string, unknown>> {
  if (!(data instanceof Response)) return (data ?? {}) as Record<string, unknown>;
  const reader = data.body?.getReader();
  if (!reader) return {};
  const decoder = new TextDecoder();
  let waiting = '';
  let last: Record<string, unknown> = {};
  const take = (block: string) => {
    const line = block.trim();
    if (!line.startsWith('data:')) return;
    try { last = JSON.parse(line.slice(5)); } catch { return; }
    if (last.source === 'early' && typeof last.question === 'string') {
      onQuestion(last.question, Array.isArray(last.suggestions) ? last.suggestions.filter((s): s is string => typeof s === 'string') : []);
    }
  };
  for (;;) {
    const { done, value } = await reader.read();
    waiting += decoder.decode(value, { stream: !done });
    const blocks = waiting.split('\n\n');
    waiting = done ? '' : blocks.pop() ?? '';
    blocks.forEach(take);
    if (done) return last;
  }
}
