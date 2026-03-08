import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { FileText, Plus, Tag, ListTodo, Target, Save, CalendarIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Calendar } from '@/components/ui/calendar';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

interface SessionNotesEditorProps {
  therapistId: string;
  clientId: string;
  onSave?: () => void;
}

export const SessionNotesEditor = ({ therapistId, clientId, onSave }: SessionNotesEditorProps) => {
  const { t } = useTranslation('therapist');

  const SESSION_TYPES = [
    { value: 'initial', label: t('sessionNotes.initial') },
    { value: 'follow-up', label: t('sessionNotes.followUp') },
    { value: 'crisis', label: t('sessionNotes.crisis') },
    { value: 'check-in', label: t('sessionNotes.checkIn') },
    { value: 'review', label: t('sessionNotes.review') },
  ];

  const QUICK_THEMES = [
    t('sessionNotes.themes.anxiety'),
    t('sessionNotes.themes.depression'),
    t('sessionNotes.themes.stress'),
    t('sessionNotes.themes.relationships'),
    t('sessionNotes.themes.selfWorth'),
    t('sessionNotes.themes.copingSkills'),
    t('sessionNotes.themes.progress'),
    t('sessionNotes.themes.setback'),
    t('sessionNotes.themes.insight'),
    t('sessionNotes.themes.goalSetting'),
    t('sessionNotes.themes.boundaryWork'),
    t('sessionNotes.themes.mindfulness'),
    t('sessionNotes.themes.sleepIssues'),
    t('sessionNotes.themes.workStress'),
  ];

  const [sessionType, setSessionType] = useState('follow-up');
  const [sessionDate, setSessionDate] = useState<Date>(new Date());
  const [datePickerOpen, setDatePickerOpen] = useState(false);
  const [noteContent, setNoteContent] = useState('');
  const [themes, setThemes] = useState<string[]>([]);
  const [actionItems, setActionItems] = useState<string[]>([]);
  const [newActionItem, setNewActionItem] = useState('');
  const [nextFocus, setNextFocus] = useState('');
  const [saving, setSaving] = useState(false);

  const toggleTheme = (theme: string) => {
    setThemes(prev =>
      prev.includes(theme)
        ? prev.filter(t => t !== theme)
        : [...prev, theme]
    );
  };

  const addActionItem = () => {
    if (newActionItem.trim()) {
      setActionItems(prev => [...prev, newActionItem.trim()]);
      setNewActionItem('');
    }
  };

  const removeActionItem = (index: number) => {
    setActionItems(prev => prev.filter((_, i) => i !== index));
  };

  const handleSave = async () => {
    if (!noteContent.trim()) {
      toast.error(t('sessionNotes.errorEmpty'));
      return;
    }

    setSaving(true);
    try {
      const { error } = await supabase
        .from('therapist_session_notes' as any)
        .insert({
          therapist_id: therapistId,
          client_id: clientId,
          session_type: sessionType,
          session_date: format(sessionDate, 'yyyy-MM-dd'),
          note_content: noteContent,
          key_themes: themes,
          action_items: actionItems,
          next_session_focus: nextFocus || null,
        });

      if (error) throw error;

      toast.success(t('sessionNotes.saved'));
      setNoteContent('');
      setThemes([]);
      setActionItems([]);
      setNextFocus('');
      setSessionType('follow-up');
      setSessionDate(new Date());
      onSave?.();
    } catch (error) {
      console.error('Error saving session notes:', error);
      toast.error(t('sessionNotes.saveFailed'));
    } finally {
      setSaving(false);
    }
  };

  return (
    <Card>
      <CardHeader className="pb-4">
        <CardTitle className="flex items-center gap-2 text-lg">
          <FileText className="h-5 w-5 text-primary" />
          {t('sessionNotes.newTitle')}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Session Type + Date row */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-2">
            <label className="text-sm font-medium">{t('sessionNotes.type')}</label>
            <Select value={sessionType} onValueChange={setSessionType}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {SESSION_TYPES.map(type => (
                  <SelectItem key={type.value} value={type.value}>
                    {type.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium flex items-center gap-2">
              <CalendarIcon className="h-4 w-4" />
              {t('sessionNotes.sessionDate')}
            </label>
            <Popover open={datePickerOpen} onOpenChange={setDatePickerOpen}>
              <PopoverTrigger asChild>
                <Button
                  variant="outline"
                  className={cn(
                    'w-full justify-start text-left font-normal',
                    !sessionDate && 'text-muted-foreground'
                  )}
                >
                  <CalendarIcon className="mr-2 h-4 w-4 opacity-50" />
                  {sessionDate ? format(sessionDate, 'PPP') : t('sessionNotes.pickDate')}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0" align="start">
                <Calendar
                  mode="single"
                  selected={sessionDate}
                  onSelect={(date) => {
                    if (date) {
                      setSessionDate(date);
                      setDatePickerOpen(false);
                    }
                  }}
                  disabled={(date) => date > new Date()}
                  initialFocus
                  className={cn('p-3 pointer-events-auto')}
                />
              </PopoverContent>
            </Popover>
          </div>
        </div>

        {/* Notes */}
        <div className="space-y-2">
          <label className="text-sm font-medium">{t('sessionNotes.content')}</label>
          <Textarea
            placeholder={t('sessionNotes.notesPlaceholder')}
            value={noteContent}
            onChange={(e) => setNoteContent(e.target.value)}
            rows={6}
            className="resize-none"
          />
        </div>

        {/* Quick Themes */}
        <div className="space-y-2">
          <label className="text-sm font-medium flex items-center gap-2">
            <Tag className="h-4 w-4" />
            {t('sessionNotes.keyThemes')}
          </label>
          <div className="flex flex-wrap gap-2">
            {QUICK_THEMES.map(theme => (
              <Badge
                key={theme}
                variant={themes.includes(theme) ? 'default' : 'outline'}
                className="cursor-pointer transition-colors"
                onClick={() => toggleTheme(theme)}
              >
                {theme}
              </Badge>
            ))}
          </div>
        </div>

        {/* Action Items */}
        <div className="space-y-2">
          <label className="text-sm font-medium flex items-center gap-2">
            <ListTodo className="h-4 w-4" />
            {t('sessionNotes.actionItems')}
          </label>
          <div className="flex gap-2">
            <Input
              placeholder={t('sessionNotes.actionItemPlaceholder')}
              value={newActionItem}
              onChange={(e) => setNewActionItem(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && addActionItem()}
            />
            <Button type="button" size="icon" variant="outline" onClick={addActionItem}>
              <Plus className="h-4 w-4" />
            </Button>
          </div>
          {actionItems.length > 0 && (
            <div className="space-y-1 mt-2">
              {actionItems.map((item, index) => (
                <div
                  key={index}
                  className="flex items-center justify-between p-2 rounded bg-muted/50 text-sm"
                >
                  <span>{item}</span>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => removeActionItem(index)}
                    className="h-6 w-6 p-0 text-muted-foreground hover:text-destructive"
                  >
                    ×
                  </Button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Next Session Focus */}
        <div className="space-y-2">
          <label className="text-sm font-medium flex items-center gap-2">
            <Target className="h-4 w-4" />
            {t('sessionNotes.nextFocus')}
          </label>
          <Input
            placeholder={t('sessionNotes.nextFocusPlaceholder')}
            value={nextFocus}
            onChange={(e) => setNextFocus(e.target.value)}
          />
        </div>

        {/* Save Button */}
        <Button onClick={handleSave} disabled={saving} className="w-full">
          <Save className="h-4 w-4 mr-2" />
          {saving ? t('sessionNotes.saving') : t('sessionNotes.save')}
        </Button>
      </CardContent>
    </Card>
  );
};
