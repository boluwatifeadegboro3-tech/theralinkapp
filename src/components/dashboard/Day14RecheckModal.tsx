import { useNavigate } from 'react-router-dom';
import { useDay14Recheck } from '@/hooks/useDay14Recheck';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Sparkles } from 'lucide-react';

export function Day14RecheckModal() {
  const { show, dismiss, complete } = useDay14Recheck();
  const navigate = useNavigate();

  if (!show) return null;

  const onRetune = async () => {
    await complete();
    navigate('/profile?section=focus');
  };

  return (
    <Dialog open={show} onOpenChange={(o) => !o && dismiss()}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <div className="flex items-center gap-2 mb-1">
            <Sparkles className="h-4 w-4 text-primary" />
            <span className="text-xs uppercase tracking-wider text-muted-foreground font-medium">
              Two weeks in
            </span>
          </div>
          <DialogTitle className="font-display text-xl">
            What'