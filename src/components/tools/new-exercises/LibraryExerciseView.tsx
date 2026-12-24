import { GuidedWorksheet } from './GuidedWorksheet';
import { LIBRARY_EXERCISES, libraryToolType } from '@/config/exerciseLibrary';
import { useReading } from '@/hooks/useReading';

/** One exercise from the written library, shown one question at a time. */
export function LibraryExerciseView({ id }: { id: string }) {
  const { read } = useReading();
  const exercise = LIBRARY_EXERCISES[id];
  if (!exercise) return null;
  return (
    <div className="space-y-3">
      <GuidedWorksheet
        published
        config={{
          toolType: libraryToolType(id),
          title: exercise.title,
          summary: exercise.summary,
          howTo: exercise.howTo,
          fields: exercise.fields,
          saveLabel: exercise.saveLabel,
        }}
      />
      {exercise.basis && <p className="px-1 text-[12px] leading-snug text-muted-foreground">{read(`Based on: ${exercise.basis}`)}</p>}
    </div>
  );
}
