import { replacedBy } from '@/lib/retired';
import { BrandLoader } from '@/components/BrandLoader';
import { useState } from 'react';
import { Bookmark, BookmarkCheck } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth';
import { cn } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';
import { useTranslation } from 'react-i18next';

type BookmarkTarget = { moduleId: string; toolType?: never } | { moduleId?: never; toolType: string };

type BookmarkButtonProps = BookmarkTarget & {
  isBookmarked: boolean;
  onToggle: (isBookmarked: boolean) => void;
  variant?: 'icon' | 'button';
  className?: string;
};

export function BookmarkButton({
  moduleId,
  toolType,
  isBookmarked,
  onToggle,
  variant = 'icon',
  className,
}: BookmarkButtonProps) {
  const [isLoading, setIsLoading] = useState(false);
  const { user } = useAuth();
  const { toast } = useToast();
  const { t } = useTranslation(['tracks', 'common']);
  const column = moduleId ? 'module_id' : 'tool_type';
  const value = moduleId ?? toolType;

  const handleToggle = async () => {
    if (!user || isLoading) return;

    setIsLoading(true);

    try {
      if (isBookmarked) {
        // Remove bookmark
        const { error } = await supabase
          .from('user_module_bookmarks')
          .delete()
          .eq('user_id', user.id)
          .in(column, [value, ...replacedBy(value)]);
        if (error) throw error;

        onToggle(false);
        toast({
          description: t('bookmarkButton.removedToast'),
          duration: 2000,
        });
      } else {
        // Add bookmark
        const { error } = await supabase
          .from('user_module_bookmarks')
          .insert({
            user_id: user.id,
            [column]: value,
          } as { user_id: string; module_id?: string; tool_type?: string });
        // 23505: already saved, which is what they asked for.
        if (error && error.code !== '23505') throw error;

        onToggle(true);
        toast({
          description: t('bookmarkButton.addedToast'),
          duration: 2000,
        });
      }
    } catch (error) {
      toast({
        title: t('bookmarkButton.errorTitle'),
        description: t('bookmarkButton.errorDescription'),
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  };

  if (variant === 'button') {
    return (
      <Button
        variant="ghost"
        size="sm"
        onClick={handleToggle}
        disabled={isLoading}
        className={cn('gap-2', className)}
      >
        {isLoading ? (
          <BrandLoader className="h-4 w-4 animate-spin" />
        ) : isBookmarked ? (
          <BookmarkCheck className="h-4 w-4 text-primary" />
        ) : (
          <Bookmark className="h-4 w-4" />
        )}
        <span>{isBookmarked ? t('bookmarkButton.saved') : t('common:actions.save')}</span>
      </Button>
    );
  }

  return (
    <button
      onClick={handleToggle}
      disabled={isLoading}
      className={cn(
        'p-2 rounded-full transition-all duration-200',
        'hover:bg-muted focus:outline-none focus:ring-2 focus:ring-primary/20',
        isBookmarked && 'text-primary',
        className
      )}
      aria-label={isBookmarked ? t('bookmarkButton.ariaRemove') : t('bookmarkButton.ariaAdd')}
    >
      {isLoading ? (
        <BrandLoader className="h-5 w-5 animate-spin" />
      ) : isBookmarked ? (
        <BookmarkCheck className="h-5 w-5 fill-current" />
      ) : (
        <Bookmark className="h-5 w-5" />
      )}
    </button>
  );
}
