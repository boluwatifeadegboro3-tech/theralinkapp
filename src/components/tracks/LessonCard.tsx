import { useState } from 'react';
import { Volume2, Pause } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';

interface Exercise {
  name: string;
  purpose?: string;
  instructions: string[] | string;
}

interface LessonCardProps {
  number: number;
  title: string;
  content: string;
  exercise: Exercise;
}

export function LessonCard({ number, title, content, exercise }: LessonCardProps) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [speechSupported] = useState(() => 'speechSynthesis' in window);

  // Normalize instructions to array
  const normalizedInstructions = Array.isArray(exercise.instructions)
    ? exercise.instructions
    : exercise.instructions.split('\n').filter(line => line.trim());

  const handleReadAloud = () => {
    if (!speechSupported) return;

    if (isPlaying) {
      window.speechSynthesis.cancel();
      setIsPlaying(false);
      return;
    }

    const textToRead = `Lesson ${number}. ${title}. ${content}. Exercise: ${exercise.name}. ${exercise.purpose ? `Purpose: ${exercise.purpose}. ` : ''}${normalizedInstructions.join('. ')}`;
    
    const utterance = new SpeechSynthesisUtterance(textToRead);
    utterance.rate = 0.9;
    utterance.onend = () => setIsPlaying(false);
    utterance.onerror = () => setIsPlaying(false);
    
    window.speechSynthesis.speak(utterance);
    setIsPlaying(true);
  };

  // Split content into paragraphs - handle non-string content
  const contentStr = typeof content === 'string' ? content : String(content || '');
  const paragraphs = contentStr.split('\n\n').filter(p => p.trim());

  return (
    <div className="space-y-4">
      {/* Lesson Header */}
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-start gap-3">
          <div className="flex-shrink-0 w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-sm font-bold">
            {number}
          </div>
          <h3 className="text-lg font-semibold text-foreground leading-tight pt-1">
            {title}
          </h3>
        </div>
        {speechSupported && (
          <Button
            variant="ghost"
            size="sm"
            onClick={handleReadAloud}
            className="text-muted-foreground hover:text-primary flex-shrink-0"
          >
            {isPlaying ? (
              <Pause className="h-4 w-4" />
            ) : (
              <Volume2 className="h-4 w-4" />
            )}
          </Button>
        )}
      </div>

      {/* Lesson Content */}
      <div className="prose prose-sm max-w-none pl-11">
        {paragraphs.map((paragraph, idx) => (
          <p key={idx} className="text-foreground leading-relaxed mb-3 last:mb-0">
            {paragraph}
          </p>
        ))}
      </div>

      {/* Exercise Box */}
      <Card className="ml-11 bg-primary/5 border-primary/20">
        <CardContent className="py-4 space-y-3">
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold uppercase tracking-wide text-primary">
              Exercise
            </span>
            <span className="text-sm font-medium text-foreground">
              {exercise.name}
            </span>
          </div>
          
          {exercise.purpose && (
            <p className="text-sm text-muted-foreground italic">
              Purpose: {exercise.purpose}
            </p>
          )}
          
          <div className="space-y-2">
            <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              Instructions
            </p>
            <ol className="list-decimal list-inside space-y-1.5">
              {normalizedInstructions.map((instruction, idx) => (
                <li key={idx} className="text-sm text-foreground leading-relaxed">
                  {instruction}
                </li>
              ))}
            </ol>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
