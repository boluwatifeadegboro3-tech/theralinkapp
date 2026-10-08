import { useState, useCallback, useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { useAuth } from '@/lib/auth';
import { toast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { useCrisisCountry } from '@/hooks/useCrisisCountry';

export type Message = {
  id?: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
  chips?: string[];
};

// Maps the ?from=moment_<slug> suffix used by moment pages/tiles to the
// matching translated tile label key in moments:grid.* (two different
// slug conventions are in use across call sites — MomentsGrid.tsx's tile
// ids and MomentReflection.tsx's literal strings — so both are covered).
const MOMENT_LABEL_KEYS: Record<string, string> = {
  spiralling: 'tileSpiralling',
  overwhelmed: 'tileOverwhelmed',
  ground: 'tileGround',
  faraway: 'tileFaraway',
  'far-away': 'tileFaraway',
  anger: 'tileAngry',
  angry: 'tileAngry',
  grief: 'tileGrieving',
  grieving: 'tileGrieving',
  anxious: 'tileAnxious',
  overthinking: 'tileOverthinking',
  cant_sleep: 'tileCantSleep',
  'cant-sleep': 'tileCantSleep',
  low: 'tileLow',
  numb: 'tileNumb',
  lonely: 'tileLonely',
  panicky: 'tilePanicky',
};

const CHIP_RE = /\n?\s*\[CHIPS\][^\n]*$/i;
function parseChips(raw: string): { content: string; chips: string[] } {
  const m = raw.match(CHIP_RE);
  if (!m) return { content: raw, chips: [] };
  const chipsLine = m[0].replace(/^\s*\n?\s*\[CHIPS\]/i, '').trim();
  const chips = chipsLine
    .split('|')
    .map((s) => s.trim())
    .filter(Boolean)
    .slice(0, 3);
  return { content: raw.replace(CHIP_RE, '').trimEnd(), chips };
}

export type ConversationAnalysis = {
  primaryEmotion: string;
  intensity: number;
  suggestions: string[];
  shouldEscalate: boolean;
  escalationReason: string | null;
};

export type Conversation = {
  id: string;
  title: string | null;
  created_at: string;
  updated_at: string;
};

type CheckInContext = {
  id: string;
};

const CHAT_URL = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/support-chat`;
const MAX_RETRIES = 2;
const RETRY_DELAY = 1000;

const ANALYZE_URL = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/analyze-conversation`;

export function useSupportChat() {
  const { user } = useAuth();
  const { i18n, t } = useTranslation(['support', 'moments']);
  const { country: crisisCountry } = useCrisisCountry();
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [lastAnalysis, setLastAnalysis] = useState<ConversationAnalysis | null>(null);
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [currentConversationId, setCurrentConversationId] = useState<string | null>(null);
  const [isLoadingConversations, setIsLoadingConversations] = useState(false);
  const [checkInContext, setCheckInContext] = useState<CheckInContext | null>(null);
  const abortControllerRef = useRef<AbortController | null>(null);
  const pendingConversationRef = useRef<Promise<string | null> | null>(null);
  const resolvedConversationIdRef = useRef<string | null>(null);
  const primedCheckInRef = useRef<string | null>(null);


  // Whether this check-in has anything worth acknowledging when priming the
  // chat. The edge function independently re-fetches and summarizes the
  // check-in server-side for the AI context, so no summary text needs to be
  // built here — this just gates whether there's content to reference.
  const hasCheckInContent = (row: any) =>
    Boolean(
      row.opening_answer ||
      (Array.isArray(row.mood_words) && row.mood_words.length) ||
      (Array.isArray(row.feeling_tags) && row.feeling_tags.length) ||
      (Array.isArray(row.body_zones) && row.body_zones.length) ||
      row.one_sentence ||
      row.reflection ||
      row.reflection_text
    );

  const primeFromCheckIn = useCallback(async (checkInId: string): Promise<boolean> => {
    if (!checkInId) return true;
    if (!user) return false;
    if (primedCheckInRef.current === checkInId) return true;
    primedCheckInRef.current = checkInId;
    try {
      const { data, error } = await supabase
        .from('check_ins')
        .select('id, opening_answer, mood_words, feeling_tags, body_zones, one_sentence, reflection, reflection_text, created_at')
        .eq('id', checkInId)
        .eq('user_id', user.id)
        .maybeSingle();

      if (error || !data || !hasCheckInContent(data)) return true;
      setCheckInContext({ id: checkInId });
      const mainConcern = String(data.opening_answer || data.one_sentence || '').replace(/\s+/g, ' ').trim().slice(0, 150);
      const feeling = (Array.isArray(data.mood_words) && data.mood_words[0]) || (Array.isArray(data.feeling_tags) && data.feeling_tags[0]);
      const topic = mainConcern ? `"${mainConcern}"` : feeling || '';
      setMessages(prev => {
        if (prev.some((m) => m.id === `checkin-context-${checkInId}`)) return prev;
        return [
          ...prev,
          {
            id: `checkin-context-${checkInId}`,
            role: 'assistant',
            content: topic
              ? t('checkInPrime.withTopic', { topic })
              : t('checkInPrime.noTopic'),
            timestamp: new Date(),
            chips: t('checkInPrime.chips', { returnObjects: true }) as string[],
          },
        ];
      });
      return true;
    } catch (error) {
      console.error('Error loading check in context:', error);
      return true;
    }
  }, [user, t]);

  // Contextual openings for entries from anywhere in the app.
  // Keeps Thera aware of *why* the user opened this chat.
  const primeFromContext = useCallback(async (source: string, ref?: string | null): Promise<boolean> => {
    if (!source) return true;
    if (!user) return false;
    const key = `${source}:${ref ?? ''}`;
    if (primedCheckInRef.current === key) return true;
    primedCheckInRef.current = key;

    const staticKeys: Record<string, string> = {
      carrying_update: 'carryingUpdate',
      todays_focus: 'todaysFocus',
      right_now: 'rightNow',
      later_today: 'laterToday',
      tonight: 'tonight',
      reflection: 'reflection',
      journal_prompt: 'journalPrompt',
      notification: 'notification',
      mood_insight: 'moodInsight',
      focus_complete: 'focusComplete',
      pulse: 'pulse',
      emergency_calm: 'emergencyCalm',
    };

    let opening: { content: string; chips?: string[] } | undefined;

    if (source === 'carrying_update' && ref) {
      // Carries the actual named concern through, instead of a generic
      // "you updated what you're carrying" line with no specifics.
      opening = {
        content: t('contextualOpenings.carryingUpdateWithLabel', { label: ref }),
        chips: t('contextualOpenings.carryingUpdate.chips', { returnObjects: true }) as string[],
      };
    } else if (staticKeys[source]) {
      opening = {
        content: t(`contextualOpenings.${staticKeys[source]}.content`),
        chips: t(`contextualOpenings.${staticKeys[source]}.chips`, { returnObjects: true }) as string[],
      };
    } else if (source.startsWith('moment_')) {
      // Moment pages: moment_spiralling, moment_anger, moment_grief… Several
      // of these (overthinking, anxious, anger, numb, low, lonely, faraway)
      // pass along the actual thing the person wrote on that moment's page
      // as `ref` — this used to be silently dropped in favour of a generic
      // "you came from X" line, so what they'd just written was discarded
      // the moment they asked to talk it through. Use it when present.
      if (ref) {
        opening = {
          content: t('contextualOpenings.withRef.content', { ref: ref.slice(0, 300) }),
          chips: t('contextualOpenings.withRef.chips', { returnObjects: true }) as string[],
        };
      } else {
        const slug = source.replace('moment_', '');
        const tileKey = MOMENT_LABEL_KEYS[slug];
        const label = tileKey ? t(`moments:grid.${tileKey}`) : slug.replace(/[_-]/g, ' ');
        opening = {
          content: t('contextualOpenings.moment.content', { label }),
          chips: t('contextualOpenings.moment.chips', { returnObjects: true }) as string[],
        };
      }
    } else if (ref) {
      // No canned template for this source, but real content was passed
      // through (e.g. a dashboard insight's own text) - use it directly
      // instead of starting a blank conversation and discarding it.
      opening = {
        content: t('contextualOpenings.withRef.content', { ref: ref.slice(0, 200) }),
        chips: t('contextualOpenings.withRef.chips', { returnObjects: true }) as string[],
      };
    }

    // Pick up what the person actually wrote in the feature they came from
    // (last hour), so they never have to repeat themselves to Thera.
    try {
      const since = new Date(Date.now() - 60 * 60 * 1000).toISOString();
      const [toolRes, spiralRes] = await Promise.all([
        supabase.from('user_tool_entries').select('entry_data, created_at').eq('user_id', user.id)
          .gte('created_at', since).order('created_at', { ascending: false }).limit(1).maybeSingle(),
        supabase.from('spiral_sessions').select('thought_dump, custom_trigger, created_at').eq('user_id', user.id)
          .gte('created_at', since).order('created_at', { ascending: false }).limit(1).maybeSingle(),
      ]);
      const texts: string[] = [];
      const collect = (v: unknown) => {
        if (typeof v === 'string' && v.trim().length >= 8) texts.push(v.trim());
        else if (Array.isArray(v)) v.forEach(collect);
        else if (v && typeof v === 'object') Object.values(v).forEach(collect);
      };
      const spiral = spiralRes.data as any;
      const tool = toolRes.data as any;
      const spiralNewer = spiral && (!tool || spiral.created_at > tool.created_at);
      if (spiralNewer) { collect(spiral.custom_trigger); collect(spiral.thought_dump); }
      else if (tool) collect(tool.entry_data);
      const shared = texts.filter((s) => !/^[\w-]+$/.test(s)).join(' · ').slice(0, 300);
      if (shared) {
        const pickUp = t('contextualOpenings.pickUp', {
          defaultValue: 'You shared: "{{text}}". We can pick up right from there, no need to repeat it.',
          text: shared,
        });
        opening = opening
          ? { ...opening, content: `${opening.content}\n\n${pickUp}` }
          : { content: pickUp };
      }
    } catch { /* context is best-effort */ }

    if (!opening) return true;

    setMessages((prev) => {
      if (prev.some((m) => m.id === `context-${key}`)) return prev;
      return [
        ...prev,
        {
          id: `context-${key}`,
          role: 'assistant',
          content: opening.content,
          timestamp: new Date(),
          chips: opening.chips,
        },
      ];
    });
    return true;
  }, [user, t]);

  // Fetch all conversations for the user
  const fetchConversations = useCallback(async () => {
    if (!user) return;
    
    setIsLoadingConversations(true);
    try {
      const { data, error } = await supabase
        .from('chat_conversations')
        .select('*')
        .order('updated_at', { ascending: false });

      if (error) throw error;
      setConversations(data || []);
    } catch (error) {
      console.error('Error fetching conversations:', error);
    } finally {
      setIsLoadingConversations(false);
    }
  }, [user]);

  // Load a specific conversation
  const loadConversation = useCallback(async (conversationId: string) => {
    if (!user) return;
    
    setIsLoading(true);
    try {
      const { data, error } = await supabase
        .from('chat_messages')
        .select('*')
        .eq('conversation_id', conversationId)
        .order('created_at', { ascending: true });

      if (error) throw error;

      const loadedMessages: Message[] = (data || []).map(msg => ({
        id: msg.id,
        role: msg.role as 'user' | 'assistant',
        content: msg.content,
        timestamp: new Date(msg.created_at)
      }));

      setMessages(loadedMessages);
      setCurrentConversationId(conversationId);
    } catch (error) {
      console.error('Error loading conversation:', error);
      toast({
        variant: "destructive",
        title: t('messages.loadError', 'Error loading conversation'),
        description: t('messages.tryAgain', 'Please try again')
      });
    } finally {
      setIsLoading(false);
    }
  }, [user, t]);

  // Create a new conversation
  const createConversation = useCallback(async (firstMessage: string): Promise<string | null> => {
    if (!user) return null;

    try {
      const title = firstMessage.slice(0, 50) + (firstMessage.length > 50 ? '...' : '');
      
      const { data, error } = await supabase
        .from('chat_conversations')
        .insert({
          user_id: user.id,
          title
        })
        .select()
        .single();

      if (error) throw error;
      
      setCurrentConversationId(data.id);
      setConversations(prev => [data, ...prev]);
      return data.id;
    } catch (error) {
      console.error('Error creating conversation:', error);
      return null;
    }
  }, [user]);

  // Save a message to the database
  const saveMessage = useCallback(async (
    conversationId: string, 
    role: 'user' | 'assistant', 
    content: string
  ) => {
    try {
      const { error } = await supabase
        .from('chat_messages')
        .insert({
          conversation_id: conversationId,
          role,
          content
        });

      if (error) throw error;
    } catch (error) {
      console.error('Error saving message:', error);
    }
  }, []);

  // Stream chat with retry logic
  const streamChatWithRetry = async (
    chatMessages: { role: string; content: string }[],
    convId: string | null,
    checkInContextId: string | null,
    retryCount = 0
  ): Promise<Response> => {
    const { data: { session } } = await supabase.auth.getSession();
    
    abortControllerRef.current = new AbortController();
    
    const resp = await fetch(CHAT_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${session?.access_token || import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY}`,
      },
      body: JSON.stringify({
        messages: chatMessages,
        userId: user?.id,
        conversationId: convId,
        checkInContextId,
        language: i18n.language,
        country: crisisCountry
      }),
      signal: abortControllerRef.current.signal,
    });

    // Handle rate limiting with retry
    if (resp.status === 429 && retryCount < MAX_RETRIES) {
      await new Promise(resolve => setTimeout(resolve, RETRY_DELAY * (retryCount + 1)));
      return streamChatWithRetry(chatMessages, convId, checkInContextId, retryCount + 1);
    }

    return resp;
  };

  const sendMessage = useCallback(async (input: string) => {
    if (!input.trim()) return;

    if (!user) {
      toast({
        variant: 'destructive',
        title: t('messages.signInRequired', 'Sign in to chat with Thera'),
        description: t('messages.signInRequiredDesc', 'Your conversations are private to your account.'),
      });
      return;
    }

    const userMsg: Message = {
      role: 'user',
      content: input.trim(),
      timestamp: new Date(),
    };

    setMessages(prev => [...prev, userMsg]);
    setIsLoading(true);

    let assistantContent = "";
    let receivedAnyChunk = false;
    let watchdog: ReturnType<typeof setTimeout> | null = null;

    const armWatchdog = (ms: number) => {
      if (watchdog) clearTimeout(watchdog);
      watchdog = setTimeout(() => {
        // No bytes for `ms`. abort the stream so the spinner stops.
        try { abortControllerRef.current?.abort(); } catch { /* noop */ }
      }, ms);
    };
    const clearWatchdog = () => {
      if (watchdog) { clearTimeout(watchdog); watchdog = null; }
    };

    const upsertAssistant = (nextChunk: string) => {
      assistantContent += nextChunk;
      receivedAnyChunk = true;
      // Hide a partial/complete [CHIPS] tail from the visible stream.
      const chipIdx = assistantContent.search(/\n?\s*\[CHIPS\]/i);
      const visible = chipIdx >= 0 ? assistantContent.slice(0, chipIdx).trimEnd() : assistantContent;
      setMessages(prev => {
        const last = prev[prev.length - 1];
        if (last?.role === "assistant") {
          return prev.map((m, i) =>
            i === prev.length - 1
              ? { ...m, content: visible }
              : m
          );
        }
        return [...prev, {
          role: "assistant",
          content: visible,
          timestamp: new Date()
        }];
      });
    };

    try {
      // Build chat messages for API
      const chatMessages = [...messages, userMsg].map(m => ({
        role: m.role,
        content: m.content
      }));

      // First-byte watchdog: if nothing has streamed in 45s, abort.
      armWatchdog(45000);

      // Start streaming immediately - don't wait for conversation/message saves
      const streamPromise = streamChatWithRetry(chatMessages, currentConversationId, checkInContext?.id ?? null);

      // Handle conversation creation and message saving in background
      let convId = currentConversationId;
      if (!convId) {
        resolvedConversationIdRef.current = null;
        pendingConversationRef.current = createConversation(input.trim());
        pendingConversationRef.current.then(newConvId => {
          if (newConvId) {
            convId = newConvId;
            resolvedConversationIdRef.current = newConvId;
            setCurrentConversationId(newConvId);
            // Save user message after conversation is created
            saveMessage(newConvId, 'user', input.trim());
          }
        });
      } else {
        // Fire and forget - save user message in background
        saveMessage(convId, 'user', input.trim());
      }


      // Fire-and-forget memory extraction on the user's turn.
      void import('@/lib/memory')
        .then(({ rememberFromText }) => rememberFromText({ text: input.trim(), source_type: 'thera_chat' }))
        .catch(() => {/* silent: never surfaces to the person chatting */});



      const resp = await streamPromise;

      if (!resp.ok) {
        const errorData = await resp.json().catch(() => ({}));

        // Handle specific error codes
        if (resp.status === 429) {
          throw new Error(t('messages.rateLimited', 'Too many requests. Please wait a moment and try again.'));
        }
        if (resp.status === 402) {
          throw new Error(t('messages.paymentRequired', 'Service temporarily unavailable. Please try again later.'));
        }
        if (resp.status === 503) {
          throw new Error(t('messages.serviceUnavailable', 'Thera is temporarily unavailable. Please try again in a moment.'));
        }

        throw new Error(errorData.error || t('messages.connectionFailed', 'Failed to connect'));
      }

      if (!resp.body) throw new Error("No response stream");

      const reader = resp.body.getReader();
      const decoder = new TextDecoder();
      let textBuffer = "";
      let streamDone = false;

      while (!streamDone) {
        const { done, value } = await reader.read();
        if (done) break;
        // Reset the watchdog on every byte. give the stream another 30s
        // window between chunks before we consider it stuck.
        armWatchdog(30000);
        textBuffer += decoder.decode(value, { stream: true });

        let newlineIndex: number;
        while ((newlineIndex = textBuffer.indexOf("\n")) !== -1) {
          let line = textBuffer.slice(0, newlineIndex);
          textBuffer = textBuffer.slice(newlineIndex + 1);

          if (line.endsWith("\r")) line = line.slice(0, -1);
          if (line.startsWith(":") || line.trim() === "") continue;
          if (!line.startsWith("data: ")) continue;

          const jsonStr = line.slice(6).trim();
          if (jsonStr === "[DONE]") {
            streamDone = true;
            break;
          }

          try {
            const parsed = JSON.parse(jsonStr);
            const content = parsed.choices?.[0]?.delta?.content as string | undefined;
            if (content) upsertAssistant(content);
          } catch {
            textBuffer = line + "\n" + textBuffer;
            break;
          }
        }
      }

      clearWatchdog();

      // Final flush
      if (textBuffer.trim()) {
        for (let raw of textBuffer.split("\n")) {
          if (!raw) continue;
          if (raw.endsWith("\r")) raw = raw.slice(0, -1);
          if (raw.startsWith(":") || raw.trim() === "") continue;
          if (!raw.startsWith("data: ")) continue;
          const jsonStr = raw.slice(6).trim();
          if (jsonStr === "[DONE]") continue;
          try {
            const parsed = JSON.parse(jsonStr);
            const content = parsed.choices?.[0]?.delta?.content as string | undefined;
            if (content) upsertAssistant(content);
          } catch { /* ignore */ }
        }
      }

      // Empty-stream fallback. gateway closed without sending any tokens.
      if (!receivedAnyChunk) {
        const fallback = t(
          'messages.emptyResponse',
          "Thera is taking a moment. Please try sending that again.",
        );
        upsertAssistant(fallback);
      }

      // Parse chips and finalize visible content + chips on the last assistant message
      const { content: finalContent, chips } = parseChips(assistantContent);
      setMessages(prev => {
        const last = prev[prev.length - 1];
        if (last?.role !== 'assistant') return prev;
        return prev.map((m, i) =>
          i === prev.length - 1 ? { ...m, content: finalContent, chips } : m,
        );
      });

      // Save assistant message after streaming completes (store visible content only)
      const finalConvId =
        currentConversationId ||
        resolvedConversationIdRef.current ||
        (pendingConversationRef.current ? await pendingConversationRef.current : null);
      if (finalConvId && finalContent) {
        saveMessage(finalConvId, 'assistant', finalContent);
      }


      // Non-blocking emotional analysis after stream completes
      if (assistantContent) {
        const { data: { session: sess } } = await supabase.auth.getSession();
        const allMsgs = [...messages, userMsg, { role: 'assistant', content: assistantContent, timestamp: new Date() }];
        fetch(ANALYZE_URL, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${sess?.access_token || import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY}`,
          },
          body: JSON.stringify({ messages: allMsgs.slice(-6).map(m => ({ role: m.role, content: m.content })) }),
        }).then(r => r.json()).then(data => {
          if (data && !data.error) setLastAnalysis(data as ConversationAnalysis);
        }).catch(() => {/* silent */});
      }

    } catch (error) {
      clearWatchdog();

      // Watchdog-triggered abort: surface a clear timeout message instead of staying silent.
      if (error instanceof Error && error.name === 'AbortError') {
        if (!receivedAnyChunk) {
          // Remove the empty assistant bubble so the user can retry cleanly.
          setMessages(prev => {
            const last = prev[prev.length - 1];
            if (last?.role === 'assistant' && !last.content) return prev.slice(0, -1);
            return prev;
          });
          toast({
            variant: 'destructive',
            title: t('messages.timeoutTitle', 'Thera is taking a moment'),
            description: t('messages.timeoutDesc', 'No response yet. please try again.'),
          });
        }
        return;
      }

      console.error("Chat error:", error);

      // If Thera's reply already arrived, a late socket/background failure is
      // not something the person needs to see. Only speak up when nothing came.
      if (receivedAnyChunk || assistantContent) {
        return;
      }

      const rawMessage = error instanceof Error ? error.message : '';
      const isNetworkNoise = /load failed|failed to fetch|network|networkerror/i.test(rawMessage);
      const description = !rawMessage || isNetworkNoise
        ? t('messages.retryHint', 'That message did not go through. Please try again.')
        : rawMessage;

      toast({
        variant: "destructive",
        title: t('messages.connectionIssue', 'Connection issue'),
        description,
      });

      // Remove the user message since nothing came back.
      setMessages(prev => prev.slice(0, -1));

    } finally {
      clearWatchdog();
      setIsLoading(false);
      abortControllerRef.current = null;
    }
  }, [messages, user, currentConversationId, checkInContext, createConversation, saveMessage, i18n.language, crisisCountry, t]);

  const cancelStream = useCallback(() => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
      setIsLoading(false);
    }
  }, []);

  const startNewChat = useCallback(() => {
    cancelStream();
    setMessages([]);
    setCurrentConversationId(null);
    setLastAnalysis(null);
    setCheckInContext(null);
    primedCheckInRef.current = null;
  }, [cancelStream]);

  const deleteConversation = useCallback(async (conversationId: string) => {
    try {
      const { error } = await supabase
        .from('chat_conversations')
        .delete()
        .eq('id', conversationId);

      if (error) throw error;

      setConversations(prev => prev.filter(c => c.id !== conversationId));
      
      if (currentConversationId === conversationId) {
        startNewChat();
      }
    } catch (error) {
      console.error('Error deleting conversation:', error);
      toast({
        variant: "destructive",
        title: t('messages.deleteError', 'Error deleting conversation'),
        description: t('messages.tryAgain', 'Please try again')
      });
    }
  }, [currentConversationId, startNewChat, t]);

  // Load conversations on mount
  useEffect(() => {
    if (user) {
      fetchConversations();
    }
  }, [user, fetchConversations]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      cancelStream();
    };
  }, [cancelStream]);

  return {
    messages,
    isLoading,
    lastAnalysis,
    sendMessage,
    startNewChat,
    cancelStream,
    conversations,
    currentConversationId,
    isLoadingConversations,
    loadConversation,
    deleteConversation,
    fetchConversations,
    primeFromCheckIn,
    primeFromContext,
  };
}
