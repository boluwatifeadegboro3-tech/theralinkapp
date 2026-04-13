import { useState } from 'react';
import { Palette, Sun, Moon, Monitor, Volume2, Loader2 } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useTheme } from 'next-themes';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { useElevenLabsAudio } from '@/hooks/useElevenLabsAudio';
import { useTranslation } from 'react-i18next';

interface AppearanceSettingsProps {
  theme: string;
  onThemeChange: (value: string) => void;
}

export function AppearanceSettings({ theme, onThemeChange }: AppearanceSettingsProps) {
  const { t } = useTranslation('settings');
  const { setTheme } = useTheme();
  const [selectedVoice, setSelectedVoice] = useState<'laura' | 'brian'>('laura');
  const lauraAudio = useElevenLabsAudio({ voiceId: 'laura' });
  const brianAudio = useElevenLabsAudio({ voiceId: 'brian' });

  const handleThemeChange = (newTheme: string) => {
    setTheme(newTheme);
    onThemeChange(newTheme);
  };

  const handleVoicePreview = (voice: 'laura' | 'brian') => {
    const audio = voice === 'laura' ? lauraAudio : brianAudio;
    if (audio.isPlaying) {
      audio.stop();
      return;
    }
    audio.play("This is a sample of how I sound. I'm here to guide you through your wellness journey.");
  };

  const themes = [
    { value: 'light', label: 'Light', icon: Sun },
    { value: 'dark', label: 'Dark', icon: Moon },
    { value: 'system', label: 'System', icon: Monitor },
  ];

  const voices = [
    { value: 'laura' as const, label: 'Laura', description: 'Warm, calm female voice' },
    { value: 'brian' as const, label: 'Brian', description: 'Gentle male voice' },
  ];

  return (
    <div className="space-y-6">
      {/* Theme Selection */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Palette className="h-5 w-5 text-primary" />
            Theme
          </CardTitle>
          <CardDescription>
            Choose how THERALINK looks on your device.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-3 gap-3">
            {themes.map(({ value, label, icon: Icon }) => (
              <button
                key={value}
                onClick={() => handleThemeChange(value)}
                className={cn(
                  "flex flex-col items-center gap-2 p-4 rounded-lg border-2 transition-all",
                  theme === value
                    ? "border-primary bg-primary/5"
                    : "border-border hover:border-primary/50 hover:bg-muted/50"
                )}
              >
                <Icon className={cn(
                  "h-6 w-6",
                  theme === value ? "text-primary" : "text-muted-foreground"
                )} />
                <span className={cn(
                  "text-sm font-medium",
                  theme === value ? "text-primary" : "text-muted-foreground"
                )}>
                  {label}
                </span>
              </button>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Voice Selection */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Volume2 className="h-5 w-5 text-primary" />
            Voice
          </CardTitle>
          <CardDescription>
            Choose a voice for read-aloud content.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 gap-3">
            {voices.map(({ value, label, description }) => {
              const audio = value === 'laura' ? lauraAudio : brianAudio;
              return (
                <div
                  key={value}
                  className={cn(
                    "flex flex-col p-4 rounded-lg border-2 transition-all",
                    selectedVoice === value
                      ? "border-primary bg-primary/5"
                      : "border-border"
                  )}
                >
                  <button
                    onClick={() => setSelectedVoice(value)}
                    className="flex flex-col items-start text-left mb-3"
                  >
                    <span className={cn(
                      "text-sm font-medium",
                      selectedVoice === value ? "text-primary" : "text-foreground"
                    )}>
                      {label}
                    </span>
                    <span className="text-xs text-muted-foreground">
                      {description}
                    </span>
                  </button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleVoicePreview(value)}
                    disabled={audio.isLoading}
                    className="w-full"
                  >
                    {audio.isLoading ? (
                      <>
                        <Loader2 className="h-3 w-3 mr-1 animate-spin" />
                        Loading...
                      </>
                    ) : audio.isPlaying ? (
                      'Stop'
                    ) : (
                      'Preview'
                    )}
                  </Button>
                </div>
              );
            })}
          </div>
          <p className="text-xs text-muted-foreground mt-3">
            AI voices powered by ElevenLabs. Falls back to browser voice if unavailable.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
