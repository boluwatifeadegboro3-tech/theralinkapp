import { useState, type ReactNode } from 'react';
import { useSearchParams } from 'react-router-dom';
import type { ExerciseIntro } from '@/config/realExercises/intros';
import { useToolFrame } from '../toolFrame';
import { IntroPage } from './IntroPage';

function Working({ children }: { children: ReactNode }) {
  useToolFrame(null);
  return <>{children}</>;
}

/** Gives an exercise with its own screen the same first page as the others. */
export function WithIntro({ intro, children }: { intro: ExerciseIntro; children: ReactNode }) {
  const [params] = useSearchParams();
  // Opened at something already saved: straight to it.
  const [begun, setBegun] = useState(() => params.has('entryId'));
  return begun ? <Working>{children}</Working> : <IntroPage {...intro} onBegin={() => setBegun(true)} />;
}
