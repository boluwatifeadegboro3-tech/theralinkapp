import { BrandLoader } from '@/components/BrandLoader';
import { useState } from 'react';
import { Palette, Sun, Moon, Monitor, Volume2, Type } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useTheme } from 'next-themes';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { useElevenLabsAudio } from '@/hooks/useElevenLabsAudio';
import { useTranslation } from 'react-i18next';
import type { TextSize } from '@/hooks/useTextSize';

interface AppearanceSettingsProps {
  theme: string;
  onThemeChange: (value: string) => void;
  textSize: TextSize;
  onTextSizeChange: (value: TextSize) => void;
}

export function AppearanceSettings({ theme, onThemeChange, textSize, onTextSizeChange }: AppearanceSettingsProps) {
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
    audio.play(t('appearanceSettings.voiceSamplePhrase'));
  };

  const themes = [
    { value: 'light', label: t('appearanceSettings.themeLight'), icon: Sun },
    { value: 'dark', label: t('appearanceSettings.themeDark'), icon: Moon },
  ];

  const voices = [
    { value: 'laura' as const, label: t('appearanceSettings.voiceLaura'), description: t('appearanceSettings.voiceLauraDescription') },
    { value: 'brian' as const, label: t('appearanceSettings.voiceBrian'), description: t('appearanceSettings.voiceBrianDescription') },
  ];

  const textSizes: { value: TextSize; label: string }[] = [
    { value: 'small', label: t('appearanceSettings.textSizeSmall') },
    { value: 'medium', label: t('appearanceSettings.textSizeMedium') },
    { value: 'large', label: t('appearanceSettings.textSizeLarge') },
  ];

  return (
    <div className="space-y-6">
      {/* Theme */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Palette className="h-5 w-5 text-primary" />
            {t('appearanceSettings.themeCardTitle')}
          </CardTitle>
          <CardDescription>
            {t('appearanceSettings.themeCardDescription')}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 gap-3">
            {themes.map(({ value, label, icon: Icon }) => (
              <Button variant="ghost"
                key={value}
                type="button"
                onClick={() => handleThemeChange(value)}
                aria-pressed={theme === value}
                className={cn(
                  'h-auto whitespace-normal flex flex-col items-center gap-2 px-1 py-4 rounded-lg min-w-0 border-2 transition-all',
                  theme === value
                    ? 'border-primary bg-primary/5 text-primary'
                    : 'border-border text-muted-foreground hover:text-foreground',
                )}
              >
                <Icon className="h-5 w-5" />
                <span className="text-[13px] font-medium whitespace-nowrap break-keep">{label}</span>
              </Button>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Text Size */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Type className="h-5 w-5 text-primary" />
            {t('appearanceSettings.textSizeCardTitle')}
          </CardTitle>
          <CardDescription>
            {t('appearanceSettings.textSizeCardDescription')}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-3 gap-3">
            {textSizes.map(({ value, label }) => (
              <Button variant="ghost"
                key={value}
                type="button"
                onClick={() => onTextSizeChange(value)}
                aria-pressed={textSize === value}
                className={cn(
                  'h-auto whitespace-normal flex flex-col items-center gap-2 px-1 py-4 rounded-lg min-w-0 border-2 transition-all',
                  textSize === value
                    ? 'border-primary bg-primary/5 text-primary'
                    : 'border-border text-muted-foreground hover:text-foreground',
                )}
              >
                <span className={cn('font-medium', value === 'small' ? 'text-sm' : value === 'large' ? 'text-xl' : 'text-base')}>
                  {t('appearanceSettings.textSizeSample')}
                </span>
                <span className="text-[13px] font-medium whitespace-nowrap break-keep">{label}</span>
              </Button>
            ))}
          </div>
        </CardContent>
      </Card>


      {/* Voice Selection */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Volume2 className="h-5 w-5 text-primary" />
            {t('appearanceSettings.voiceCardTitle')}
          </CardTitle>
          <CardDescription>
            {t('appearanceSettings.voiceCardDescription')}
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
                  <Button variant="ghost"
                    onClick={() => setSelectedVoice(value)}
                    aria-pressed={selectedVoice === value}
                    className="h-auto whitespace-normal p-0 flex flex-col items-start text-left mb-3"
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
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleVoicePreview(value)}
                    disabled={audio.isLoading}
                    className="w-full"
                  >
                    {audio.isLoading ? (
                      <>
                        <BrandLoader className="h-3 w-3 mr-1 animate-spin" />
                        {t('appearanceSettings.loading')}
                      </>
                    ) : audio.isPlaying ? (
                      t('appearanceSettings.stop')
                    ) : (
                      t('appearanceSettings.preview')
                    )}
                  </Button>
                </div>
              );
            })}
          </div>
          <p className="text-xs text-muted-foreground mt-3">
            {t('appearanceSettings.voiceDisclaimer')}
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
