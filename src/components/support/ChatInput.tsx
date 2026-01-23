import { useState, useRef, useEffect } from 'react';
import { ArrowUp, Mic, MicOff } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';

interface ChatInputProps {
  onSend: (message: string) => void;
  isLoading: boolean;
  placeholder?: string;
}

const getErrorMessage = (error: string): string => {
  switch (error) {
    case 'not-allowed':
      return 'Microphone access denied. Please enable it in your browser settings.';
    case 'no-speech':
      return 'No speech detected. Please try again.';
    case 'audio-capture':
      return 'No microphone found. Please check your device.';
    case 'network':
      return 'Network error. Please check your connection.';
    case 'aborted':
      return ''; // Silent - user cancelled
    default:
      return 'Voice input failed. Please try again.';
  }
};

export function ChatInput({ onSend, isLoading, placeholder }: ChatInputProps) {
  const [input, setInput] = useState('');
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

  const requestMicPermission = async (): Promise<boolean> => {
    try {
      await navigator.mediaDevices.getUserMedia({ audio: true });
      return true;
    } catch {
      toast({
        variant: 'destructive',
        title: 'Microphone access needed',
        description: 'Please allow microphone access to use voice input.',
      });
      return false;
    }
  };

  const toggleVoice = async () => {
    if (!supportsVoice) return;

    if (isListening) {
      recognitionRef.current?.stop();
      setIsListening(false);
      setIsTranscribing(false);
      return;
    }

    // Request permission first
    const hasPermission = await requestMicPermission();
    if (!hasPermission) return;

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
      
      const errorMessage = getErrorMessage(event.error);
      if (errorMessage) {
        toast({
          variant: 'destructive',
          title: 'Voice input error',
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

  // Auto-resize textarea
  useEffect(() => {
    const textarea = textareaRef.current;
    if (textarea) {
      textarea.style.height = 'auto';
      textarea.style.height = `${Math.min(textarea.scrollHeight, 200)}px`;
    }
  }, [input]);

  // Cleanup recognition on unmount
  useEffect(() => {
    return () => {
      recognitionRef.current?.stop();
    };
  }, []);

  return (
    <div className="border-t border-border bg-background p-4">
      <div className="max-w-3xl mx-auto">
        {/* Input container - ChatGPT style pill */}
        <div 
          className={cn(
            "relative flex items-end gap-2 rounded-2xl border bg-muted/50 px-4 py-3 transition-all duration-200",
            isFocused 
              ? "border-primary/50 shadow-sm ring-1 ring-primary/20" 
              : "border-border"
          )}
        >
          {/* Voice button with enhanced states */}
          {supportsVoice ? (
            <div className="relative flex-shrink-0">
              <Button
                type="button"
                variant="ghost"
                size="icon"
                onClick={toggleVoice}
                disabled={isLoading}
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
              {/* Pulse animation ring when listening */}
              {isListening && (
                <span className="absolute inset-0 rounded-full border-2 border-primary animate-ping pointer-events-none" />
              )}
            </div>
          ) : (
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button 
                    variant="ghost" 
                    size="icon" 
                    disabled 
                    className="h-8 w-8 rounded-full flex-shrink-0"
                  >
                    <Mic className="w-4 h-4 text-muted-foreground/50" />
                  </Button>
                </TooltipTrigger>
                <TooltipContent side="top">
                  <p>Voice input not supported. Try Chrome or Edge.</p>
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>
          )}

          {/* Textarea */}
          <Textarea
            ref={textareaRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            onFocus={() => setIsFocused(true)}
            onBlur={() => setIsFocused(false)}
            placeholder={placeholder || "Message TheraLink..."}
            className={cn(
              "flex-1 min-h-[24px] max-h-[200px] resize-none border-0 bg-transparent p-0 text-sm",
              "focus-visible:ring-0 focus-visible:ring-offset-0 placeholder:text-muted-foreground/70",
              isTranscribing && "text-muted-foreground italic"
            )}
            disabled={isLoading}
            rows={1}
          />

          {/* Send button */}
          <Button
            size="icon"
            onClick={handleSubmit}
            disabled={!input.trim() || isLoading}
            className={cn(
              "flex-shrink-0 rounded-full h-8 w-8 transition-all",
              input.trim() 
                ? "bg-primary text-primary-foreground" 
                : "bg-muted-foreground/20 text-muted-foreground"
            )}
          >
            <ArrowUp className="w-4 h-4" />
          </Button>
        </div>

        {/* Listening indicator */}
        {isListening && (
          <div className="flex items-center justify-center gap-2 mt-2">
            <span className="w-2 h-2 bg-primary rounded-full animate-pulse" />
            <p className="text-xs text-primary">
              {isTranscribing ? 'Transcribing...' : 'Listening... speak now'}
            </p>
          </div>
        )}

        {/* Disclaimer */}
        <p className="text-[11px] text-muted-foreground text-center mt-2">
          TheraLink can make mistakes. Not a substitute for professional care.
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
