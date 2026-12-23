import { useState, useCallback, useEffect, useRef, type MutableRefObject } from 'react';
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
  racing_heart: 'tileRacingHeart',
  'racing-heart': 'tileRacingHeart',
  restless: 'tileRestless',
  self_doubt: 'tileSelfDoubt',
  'self-doubt': 'tileSelfDoubt',
  sensory_overload: 'tileSensoryOverload',
  'sensory-overload': 'tileSensoryOverload',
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

/** How someone asked Thera to help: just listen, help sort it out, or calm down. */
export type TheraMode = 'listen' | 'sort' | 'calm';

/** A message Thera never answered. It goes back in the box so nobody has to
 * write it twice. `serviceDown` means trying again straight away won't help. */
export interface UndeliveredMessage { text: string; serviceDown: boolean }

const CHAT_URL = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/support-chat`;
const MAX_RETRIES = 2;
const RETRY_DELAY = 1000;

const ANALYZE_URL = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/analyze-conversation`;

export function useSupportChat() {
  const { user } = useAuth();
  const { i18n, t } = useTranslation(['support', 'moments']);
  const { country: crisisCountry } = useCrisisCountry();
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const primeRef = useRef<((...args: any[]) => Promise<unknown>) | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [undelivered, setUndelivered] = useState<UndeliveredMessage | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [dailyLimitReached, setDailyLimitReached] = useState(false);
  // Separate from isLoading: true only while a moment/check-in-originated
  // AI greeting is still streaming in. isLoading stays reserved for "a
  // user-sent message is in flight" so the input never has to wait on a
  // purely cosmetic opening line.
  const [isPriming, setIsPriming] = useState(false);
  const [lastAnalysis, setLastAnalysis] = useState<ConversationAnalysis | null>(null);
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [currentConversationId, setCurrentConversationId] = useState<string | null>(null);
  const [isLoadingConversations, setIsLoadingConversations] = useState(false);
  const [checkInContext, setCheckInContext] = useState<CheckInContext | null>(null);
  // How the person asked Thera to help in this conversation. Kept in a ref as
  // well, so a send started from an older render still carries the latest choice.
  const [mode, setModeState] = useState<TheraMode | null>(null);
  const modeRef = useRef<TheraMode | null>(null);
  /** Set while the person has stepped out of a Moment partway; sent with every
   * reply so Thera can offer the way back once they seem ready. */
  const pausedMomentRef = useRef<string | null>(null);
  const setPausedMoment = useCallback((value: string | null) => { pausedMomentRef.current = value ? value.slice(0, 200) : null; }, []);
  const setMode = useCallback((next: TheraMode | null) => { modeRef.current = next; setModeState(next); }, []);
  const abortControllerRef = useRef<AbortController | null>(null);
  // Kept separate from abortControllerRef (sendMessage's) so a priming
  // greeting's own watchdog can never abort a real, concurrently-sent
  // message's stream (or have its own controller nulled out from under it
  // by sendMessage's cleanup) now that sending is no longer blocked while
  // a greeting is still priming.
  const primeAbortControllerRef = useRef<AbortController | null>(null);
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
      // Sent to the model as the opening turn (never shown, never saved) so
      // it reacts in its normal voice instead of running a fixed template —
      // the check-in itself is still passed as checkInContextIdOverride, so
      // the server has the full row even though this one line is short.
      const hiddenContext = mainConcern
        ? `I just finished a check-in. ${mainConcern}`
        : feeling
          ? `I just finished a check-in — feeling ${feeling} today.`
          : `I just finished a check-in.`;
      void primeRef.current?.(
        hiddenContext,
        {
          content: topic ? t('checkInPrime.withTopic', { topic }) : t('checkInPrime.noTopic'),
          chips: t('checkInPrime.chips', { returnObjects: true }) as string[],
        },
        `checkin-context-${checkInId}`,
        checkInId,
      );
      return true;
    } catch (error) {
      console.error('Error loading check in context:', error);
      return true;
    }
  }, [user, t]);

  // Contextual openings for entries from anywhere in the app.
  // Keeps Thera aware of *why* the user opened this chat.
  const primeFromContext = useCallback(async (source: string, ref?: string | null, paused?: { title: string; step: string } | null): Promise<boolean> => {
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
    // Plain-English stand-ins for the same sources, sent to the model as
    // the opening turn — never shown, never translated here (the model
    // replies in the person's own language/tone regardless, same as any
    // other message), just enough for it to react specifically instead of
    // generically.
    const STATIC_HIDDEN_CONTEXT: Record<string, string> = {
      todays_focus: "I just came from Today's Focus.",
      right_now: 'I just came from the Right Now suggestions.',
      later_today: 'I just came from something suggested for later today.',
      tonight: 'I just came from something suggested for tonight.',
      reflection: 'I just finished a reflection.',
      journal_prompt: 'I just came from a journal prompt.',
      notification: 'I just tapped a notification.',
      mood_insight: 'I just saw an insight about my mood.',
      focus_complete: 'I just completed my focus for today.',
      pulse: 'I just did a quick pulse check.',
      emergency_calm: 'I just used the emergency calm tool because things felt like too much.',
    };

    let opening: { content: string; chips?: string[] } | undefined;
    let hiddenContext: string | undefined;

    if (source === 'focus_step' && ref) {
      // A Today's Focus step that asked them to talk to Thera: name the step
      // and ask about it straight away, so they never start from a blank chat.
      const step = ref.slice(0, 300);
      opening = {
        content: `Your focus step for today was: "${step}". Want to talk it through? What's on your mind about it right now?`,
        chips: ['Help me get started', "It's been hard today", 'I already tried it'],
      };
      hiddenContext = `I opened this from my Today's Focus step: "${step}". Please help me with it, asking me about it first.`;
    } else if (source === 'carrying_update' && ref) {
      // Carries the actual named concern through, instead of a generic
      // "you updated what you're carrying" line with no specifics.
      opening = {
        content: t('contextualOpenings.carryingUpdateWithLabel', { label: ref }),
        chips: t('contextualOpenings.carryingUpdate.chips', { returnObjects: true }) as string[],
      };
      hiddenContext = `I just updated what I'm carrying to include "${ref.slice(0, 200)}".`;
    } else if (staticKeys[source]) {
      opening = {
        content: t(`contextualOpenings.${staticKeys[source]}.content`),
        chips: t(`contextualOpenings.${staticKeys[source]}.chips`, { returnObjects: true }) as string[],
      };
      hiddenContext = STATIC_HIDDEN_CONTEXT[source];
    } else if (source.startsWith('moment_') && paused?.title) {
      // Stepped out of a Moment partway: name where they were, carry what they
      // had picked or written, and say their place is kept.
      const title = paused.title.slice(0, 80);
      const step = paused.step.slice(0, 120);
      const soFar = ref?.slice(0, 300);
      opening = {
        content: soFar
          ? t('contextualOpenings.pausedMomentWithRef', { title, step, ref: soFar, defaultValue: 'You stepped out of {{title}} at "{{step}}". So far you shared: "{{ref}}". What\'s going on? Your place is saved, so we can go back whenever you\'re ready.' })
          : t('contextualOpenings.pausedMoment', { title, step, defaultValue: 'You stepped out of {{title}} at "{{step}}". What\'s going on? Your place is saved, so we can go back whenever you\'re ready.' }),
        chips: t('contextualOpenings.pausedMomentChips', { returnObjects: true, defaultValue: ['It feels like a lot', 'I want to explain', 'Not sure how to answer'] }) as string[],
      };
      hiddenContext = `I paused the "${title}" exercise at the step "${step}" because I'd rather talk it through.${soFar ? ` So far I picked or wrote: "${soFar}".` : ''}`;
      // Their own recent writing is already in `ref`; skip the generic pick-up.
      void primeRef.current?.(hiddenContext, opening, `context-${key}`);
      return true;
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
        // Their own words, sent as-is — the model's existing voice rules
        // already know how to open well in response to real distress.
        hiddenContext = ref.slice(0, 300);
      } else {
        const slug = source.replace('moment_', '');
        const tileKey = MOMENT_LABEL_KEYS[slug];
        const label = tileKey ? t(`moments:grid.${tileKey}`) : slug.replace(/[_-]/g, ' ');
        opening = {
          content: t('contextualOpenings.moment.content', { label }),
          chips: t('contextualOpenings.moment.chips', { returnObjects: true }) as string[],
        };
        hiddenContext = `I just finished the "${label}" exercise.`;
      }
    } else if (ref) {
      // No canned template for this source, but real content was passed
      // through (e.g. a dashboard insight's own text) - use it directly
      // instead of starting a blank conversation and discarding it.
      opening = {
        content: t('contextualOpenings.withRef.content', { ref: ref.slice(0, 200) }),
        chips: t('contextualOpenings.withRef.chips', { returnObjects: true }) as string[],
      };
      hiddenContext = ref.slice(0, 200);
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
        hiddenContext = hiddenContext ? `${hiddenContext} I also wrote: "${shared}".` : `I shared this: "${shared}".`;
      }
    } catch { /* context is best-effort */ }

    if (!opening || !hiddenContext) return true;

    void primeRef.current?.(hiddenContext, opening, `context-${key}`);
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
      // An earlier conversation's chosen mode isn't stored; start it fresh.
      setMode(null);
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
  }, [user, t, setMode]);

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
    retryCount = 0,
    controllerRef: MutableRefObject<AbortController | null> = abortControllerRef,
  ): Promise<Response> => {
    const { data: { session } } = await supabase.auth.getSession();

    controllerRef.current = new AbortController();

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
        country: crisisCountry,
        mode: modeRef.current,
        pausedMoment: pausedMomentRef.current,
      }),
      signal: controllerRef.current.signal,
    });

    // Handle rate limiting with retry
    if (resp.status === 429 && retryCount < MAX_RETRIES) {
      const limit = await resp.clone().json().catch(() => ({}));
      if (limit?.code === 'daily_limit') return resp;
      await new Promise(resolve => setTimeout(resolve, RETRY_DELAY * (retryCount + 1)));
      return streamChatWithRetry(chatMessages, convId, checkInContextId, retryCount + 1, controllerRef);
    }

    return resp;
  };

  /**
   * A real, tone-aware opening instead of a fixed template. `hiddenContext`
   * is sent to support-chat as the conversation's first "user" turn (so the
   * model reacts to it through its normal voice rules and the same
   * nickname/pronoun/tone-preference system prompt every other reply goes
   * through — nothing new needed server-side) but is never rendered as a
   * user bubble and never saved to chat_messages: the person never typed
   * it, it's just what's already known about why they're here. On any
   * failure (timeout, network, empty stream) this falls back to the exact
   * static template that used to run unconditionally, so a slow/failed AI
   * call can never leave someone staring at nothing.
   */
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const primeWithAiOpening = useCallback(async (
    hiddenContext: string,
    fallback: { content: string; chips?: string[] },
    messageId: string,
    checkInContextIdOverride?: string | null,
  ) => {
    if (!user) return;
    let assistantContent = '';
    let receivedAnyChunk = false;
    let watchdog: ReturnType<typeof setTimeout> | null = null;
    const armWatchdog = (ms: number) => {
      if (watchdog) clearTimeout(watchdog);
      watchdog = setTimeout(() => { try { primeAbortControllerRef.current?.abort(); } catch { /* noop */ } }, ms);
    };
    const insertFallback = () => {
      setMessages((prev) => {
        if (prev.some((m) => m.role === 'user' || m.id === messageId)) return prev;
        return [...prev, { id: messageId, role: 'assistant', content: fallback.content, chips: fallback.chips, timestamp: new Date() }];
      });
    };
    try {
      setIsPriming(true);
      // Short budget — this is a UI nicety, not the main send path. Any
      // stall at all means the static fallback is already the better UX.
      armWatchdog(12000);
      const resp = await streamChatWithRetry(
        [{ role: 'user', content: hiddenContext }],
        null,
        checkInContextIdOverride !== undefined ? checkInContextIdOverride : (checkInContext?.id ?? null),
        0,
        primeAbortControllerRef,
      );
      if (!resp.ok || !resp.body) { insertFallback(); return; }

      const reader = resp.body.getReader();
      const decoder = new TextDecoder();
      let textBuffer = '';
      let streamDone = false;
      while (!streamDone) {
        const { done, value } = await reader.read();
        if (done) break;
        armWatchdog(10000);
        textBuffer += decoder.decode(value, { stream: true });
        let newlineIndex: number;
        while ((newlineIndex = textBuffer.indexOf('\n')) !== -1) {
          let line = textBuffer.slice(0, newlineIndex);
          textBuffer = textBuffer.slice(newlineIndex + 1);
          if (line.endsWith('\r')) line = line.slice(0, -1);
          if (line.startsWith(':') || line.trim() === '') continue;
          if (!line.startsWith('data: ')) continue;
          const jsonStr = line.slice(6).trim();
          if (jsonStr === '[DONE]') { streamDone = true; break; }
          try {
            const parsed = JSON.parse(jsonStr);
            const content = parsed.choices?.[0]?.delta?.content as string | undefined;
            if (content) { assistantContent += content; receivedAnyChunk = true; }
          } catch {
            textBuffer = line + '\n' + textBuffer;
            break;
          }
        }
      }
      if (watchdog) clearTimeout(watchdog);

      if (!receivedAnyChunk || !assistantContent.trim()) { insertFallback(); return; }

      const { content, chips } = parseChips(assistantContent);
      if (!content.trim()) { insertFallback(); return; }
      setMessages((prev) => {
        if (prev.some((m) => m.role === 'user' || m.id === messageId)) return prev;
        return [...prev, { id: messageId, role: 'assistant', content, chips: chips.length ? chips : fallback.chips, timestamp: new Date() }];
      });
    } catch {
      insertFallback();
    } finally {
      setIsPriming(false);
    }
  }, [user, checkInContext]);
  useEffect(() => {
    primeRef.current = primeWithAiOpening;
  }, [primeWithAiOpening]);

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
    setUndelivered(null);
    setIsLoading(true);

    let serviceDown = false;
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
        serviceDown = resp.status === 402 || resp.status >= 500;

        // Handle specific error codes
        if (resp.status === 429 && errorData?.code === 'daily_limit') {
          if (errorData.can_upgrade) setDailyLimitReached(true);
          throw new Error(errorData.error || 'You have reached today\'s Thera replies.');
        }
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
            description: t('messages.timeoutDesc', 'No response yet. Please try again.'),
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

      // When the service is down the chat screen explains it and offers other
      // ways to get support; a toast would say the same thing twice.
      if (!serviceDown) {
        toast({
          variant: "destructive",
          title: t('messages.connectionIssue', 'Connection issue'),
          description,
        });
      }

      // Nothing came back: take the bubble away and hand the words back.
      setMessages(prev => prev.slice(0, -1));
      setUndelivered({ text: input.trim(), serviceDown });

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
    if (primeAbortControllerRef.current) {
      primeAbortControllerRef.current.abort();
      primeAbortControllerRef.current = null;
      setIsPriming(false);
    }
  }, []);

  const startNewChat = useCallback(() => {
    cancelStream();
    setMessages([]);
    setCurrentConversationId(null);
    setLastAnalysis(null);
    setCheckInContext(null);
    setMode(null);
    primedCheckInRef.current = null;
  }, [cancelStream, setMode]);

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
      // eslint-disable-next-line react-hooks/set-state-in-effect -- async fetch-on-mount; setState runs after the awaited call resolves, not synchronously in the effect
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
    dailyLimitReached,
    undelivered,
    messages,
    isLoading,
    isPriming,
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
    setPausedMoment,
    mode,
    setMode,
  };
}
