/** A copied, stale view opens Home; a view already in this tab's history must survive reload and Back. */
export function shouldResetConsoleEntry(navigationType: string, params: URLSearchParams, depth: number): boolean {
  return navigationType === 'POP' && depth === 0 && !!params.get('view')
    && !['client', 'section', 'tab', 'chat', 'subscription', 'payments'].some((key) => params.has(key));
}