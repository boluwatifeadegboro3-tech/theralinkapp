import type { NeedId } from '@/config/needs';

// What someone ticked, kept only in memory: never saved, sent, put in the
// address, or seen by another account on the same device.
let current: { userId: string; ids: NeedId[] } | null = null;

export const readNeeds = (userId: string | undefined): NeedId[] => (userId && current?.userId === userId ? current.ids : []);
export const keepNeeds = (userId: string, ids: NeedId[]) => { current = { userId, ids }; };
export const clearNeeds = () => { current = null; };
