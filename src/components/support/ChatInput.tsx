import { useState, useRef, useEffect } from 'react';
import { ArrowUp, Mic, MicOff } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';

import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import { useTranslation } from 'react-i18next';
import type { TFunction } from 'i18next';
import { useSay } from '@/i18n/plain';

interface ChatInputProps {
  onSend: (message: string) => void;
  isLoading: boolean;
  placeholder?: string;
  initialInput?: string;
  /** A message that did not go through, put back so it is not lost. */
  returned?: { text: string } | null;
}

const getErrorMessage = (error: string, t: TFunction): string => {
  switch (error) {
    case 'not-allowed':
      return t('chatInput.voiceErrors.notAllowed');
    case 'no-speech':
      return t('chatInput.voiceErrors.noSpeech');
    case 'audio-capture':
      return t('chatInput.voiceErrors.audioCapture');
    case 'network':
      return t('chatInput.voiceErrors.network');
    case 'aborted':
      return ''; // Silent - user cancelled
    default:
      return t('chatInput.voiceErrors.default');
  }
};

export function ChatInput({ onSend, isLoading, placeholder, initialInput, returned }: ChatInputProps) {
  const say = useSay();
  const { t } = useTranslation('support');
  const [input, setInput] = useState(initialInput ?? '');
  const [isListening, setIsListening] = useState(false);
  const [isTranscribing, setIsTranscribing] = useState(false);
  const [isFocused, setIsFocused] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const recognitionRef = useRef<SpeechRecognitionInstance | null>(null);
  const { toast } = useToast();

  const supportsVoice = typeof window !== 'undefined' && 
    ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window);

  const handleSubmit = () => {
    if (input.trim() && !isLoading) {
      onSend(input);
      setInput('');
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  const toggleVoice = () => {
    if (!supportsVoice) return;

    if (isListening) {
      recognitionRef.current?.stop();
      setIsListening(false);
      setIsTranscribing(false);
      return;
    }

    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    const recognition = new SpeechRecognition();
    recognitionRef.current = recognition;

    recognition.continuous = false;
    recognition.interimResults = true;
    recognition.lang = 'en-US';

    recognition.onstart = () => {
      setIsListening(true);
      setIsTranscribing(false);
    };

    recognition.onend = () => {
      setIsListening(false);
      setIsTranscribing(false);
    };

    recognition.onerror = (event: SpeechRecognitionErrorEvent) => {
      setIsListening(false);
      setIsTranscribing(false);
      
      const errorMessage = getErrorMessage(event.error, t);
      if (errorMessage) {
        toast({
          variant: 'destructive',
          title: t('chatInput.voiceErrorTitle'),
          description: errorMessage,
        });
      }
    };

    recognition.onresult = (event) => {
      let interimTranscript = '';
      let finalTranscript = '';

      for (let i = event.resultIndex; i < event.results.length; i++) {
        const transcript = event.results[i][0].transcript;
        if (event.results[i].isFinal) {
          finalTranscript += transcript;
        } else {
          interimTranscript += transcript;
        }
      }

      if (finalTranscript) {
        setInput(finalTranscript);
        setIsTranscribing(false);
      } else if (interimTranscript) {
        setInput(interimTranscript);
        setIsTranscribing(true);
      }
    };

    recognition.start();
  };

  useEffect(() => {
    if (!returned) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- a failed send is an outside event, and anything typed since is kept
    setInput((current) => (current.trim() ? current : returned.text));
  }, [returned]);

  // Auto-resize textarea
  useEffect(() => {
    const textarea = textareaRef.current;
    if (textarea) {
      textarea.style.height = 'auto';
      textarea.style.height = `${Math.min(textarea.scrollHeight, 140)}px`;
    }
  }, [input]);

  // Cleanup recognition on unmount
  useEffect(() => {
    return () => {
      recognitionRef.current?.stop();
    };
  }, []);

  return (
    <div
      // Below the box: room for the iPhone home bar, but not while the keyboard covers it.
      className="bg-background px-4 pt-3 pb-[calc(1rem+env(safe-area-inset-bottom))] [[data-keyboard=open]_&]:pb-2"
    >
      <div className="max-w-3xl mx-auto">
        {/* Input container - ChatGPT style pill */}
        <div 
          className={cn(
            "relative flex items-end gap-2 rounded-[26px] border bg-muted/40 px-3 py-2.5 transition-all duration-200",
            isFocused 
              ? "border-primary/50 shadow-sm ring-1 ring-primary/20" 
              : "border-border"
          )}
        >
          {/* Voice button with enhanced states */}
          {supportsVoice && (
            <div className="relative shrink-0">
              <Button
                type="button"
                variant="ghost"
                size="icon"
                onClick={toggleVoice}
                disabled={isLoading}
                aria-pressed={isListening}
                aria-label={isListening ? t('chatInput.stopVoice', 'Stop voice input') : t('chatInput.startVoice', 'Speak instead of typing')}
                className={cn(
                  "h-8 w-8 rounded-full transition-all",
                  isListening && "text-primary bg-primary/10"
                )}
              >
                {isListening ? (
                  <MicOff className="w-4 h-4" />
                ) : (
                  <Mic className="w-4 h-4 text-muted-foreground" />
                )}
              </Button>
              {isListening && (
                <span className="absolute inset-0 rounded-full border-2 border-primary animate-ping pointer-events-none" />
              )}
            </div>
          )}

          {/* Textarea */}
          <Textarea
            ref={textareaRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            onFocus={() => setIsFocused(true)}
            onBlur={() => setIsFocused(false)}
            placeholder={placeholder || say('Message Theralink...')}
            aria-label={placeholder || t('chatInput.messageLabel', 'Message')}
            enterKeyHint="send"
            className={cn(
              "flex-1 min-h-[24px] max-h-[140px] resize-none border-0 bg-transparent p-0 text-base",
              "focus-visible:ring-0 focus-visible:ring-offset-0 placeholder:text-muted-foreground/70",
              isTranscribing && "text-muted-foreground italic"
            )}
            rows={1}
          />

          {/* Send button */}
          <Button
            type="button"
            size="icon"
            onClick={handleSubmit}
            aria-label={t('chatInput.send', 'Send message')}
            disabled={!input.trim() || isLoading}
            className={cn(
              "shrink-0 rounded-full h-8 w-8 transition-all",
              input.trim() 
                ? "bg-primary text-primary-foreground" 
                : "bg-muted-foreground/20 text-muted-foreground"
            )}
          >
            <ArrowUp className="w-4 h-4" aria-hidden="true" />
          </Button>
        </div>

        {/* Listening indicator */}
        {isListening && (
          <div className="flex items-center justify-center gap-2 mt-2">
            <span className="w-2 h-2 bg-primary rounded-full animate-pulse" />
            <p className="text-xs text-primary">
              {isTranscribing ? t('chatInput.transcribing') : t('chatInput.listeningSpeakNow')}
            </p>
          </div>
        )}

        <p className="text-[10px] text-muted-foreground text-center mt-1.5 leading-tight">
          {t('chatInput.aiDisclaimer')}
        </p>
      </div>
    </div>
  );
}

// Type definitions for SpeechRecognition API
interface SpeechRecognitionEvent extends Event {
  resultIndex: number;
  results: SpeechRecognitionResultList;
}

interface SpeechRecognitionErrorEvent extends Event {
  error: string;
}

interface SpeechRecognitionClass {
  new (): SpeechRecognitionInstance;
}

interface SpeechRecognitionInstance {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  onstart: (() => void) | null;
  onend: (() => void) | null;
  onerror: ((event: SpeechRecognitionErrorEvent) => void) | null;
  onresult: ((event: SpeechRecognitionEvent) => void) | null;
  start: () => void;
  stop: () => void;
}

declare global {
  interface Window {
    SpeechRecognition: SpeechRecognitionClass;
    webkitSpeechRecognition: SpeechRecognitionClass;
  }
}
