/** A different public practice, never sign-up or the one just completed. */
export function anotherMomentPath(id: string): string {
  if (['ground', 'faraway', 'numb', 'sensory_overload'].includes(id)) return '/moments/restless';
  if (['low', 'lonely', 'grief', 'heartbreak'].includes(id)) return id === 'lonely' ? '/moments/low' : '/moments/lonely';
  if (['cant_sleep', 'cant-sleep', 'bad-dream'].includes(id)) return '/moments/overthinking';
  return '/moments/ground';
}
