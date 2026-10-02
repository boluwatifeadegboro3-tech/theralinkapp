import { useRef, useState } from 'react';
import { X, Mic, Square, ArrowRight, ArrowLeft, Loader2 } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { AnimatePresence, motion } from 'framer-motion';
import { CrisisSupportLink } from '@/components/shared/CrisisSupportLink';
import { CARD_BORDER, FOREST, FOREST_DEEP, INK, INK_SOFT, SAGE, SAGE_PALE, WHITE } from '../constants';
import { transcribeAudio } from '../logic';

// --- Header --------------------------------------------------------------
export function Header({ stepIdx, path, onExit, onBack, crisisSignal }: { stepIdx: number; path?: number[]; onExit: () => void; onBack: () => void; crisisSignal?: number }) {
  const { t } = useTranslation('dashboard');
  const dots = path && path.length ? path : [0, 1, 2, 3, 4];
  return (
    <header className="w-full px-5 pt-5 pb-3">
      {/* On the result screen, "Done for today" is the one exit that
          matters — back/X and step dots are dropped so it stays the single,
          prominent way out rather than competing with nav chrome. */}
      {stepIdx !== 4 && (
        <div className="flex items-center justify-between">
        <button
          onClick={onBack}
          aria-label={stepIdx === 0 ? t('checkInFlow.header.closeCheckIn') : t('checkInFlow.header.previousStep')}
          className="w-10 h-10 rounded-full flex items-center justify-center transition-colors hover:bg-black/5 tap-press"
          style={{ color: FOREST_DEEP }}
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div className="flex items-center gap-2">
          {dots.map((i) => (
            <span
              key={i}
              className="w-2 h-2 rounded-full transition-colors"
              style={{ background: i === stepIdx ? SAGE : CARD_BORDER }}
            />
          ))}
        </div>

        <button
          onClick={onExit}
          aria-label={t('checkInFlow.header.closeCheckIn')}
          className="w-10 h-10 rounded-full flex items-center justify-center transition-colors hover:bg-black/5 tap-press"
          style={{ color: FOREST_DEEP }}
        >
          <X className="w-5 h-5" />
        </button>
        </div>
      )}
      <div className="w-full flex justify-center pt-2">
        <CrisisSupportLink openSignal={crisisSignal} />
      </div>
    </header>
  );
}

// --- Shared text input with voice ---------------------------------------
export function TextWithVoice({
  value, onChange, onVoiceFilled, placeholder, rows = 4, onSubmit,
}: {
  value: string;
  onChange: (s: string) => void;
  onVoiceFilled: (s: string) => void;
  placeholder: string;
  rows?: number;
  onSubmit?: () => void;
}) {
  const { t } = useTranslation('dashboard');
  const [recording, setRecording] = useState(false);
  const [busy, setBusy] = useState(false);
  const [micMessage, setMicMessage] = useState<string | null>(null);
  const mediaRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const streamRef = useRef<MediaStream | null>(null);

  const stopTracks = () => {
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
  };

  const bestMimeType = () => {
    if (typeof MediaRecorder === 'undefined' || !MediaRecorder.isTypeSupported) return '';
    return [
      'audio/webm;codecs=opus',
      'audio/webm',
      'audio/mp4',
      'audio/mpeg',
      'audio/wav',
    ].find((type) => MediaRecorder.isTypeSupported(type)) || '';
  };

  const startRec = async () => {
    if (busy || recording) return;
    setMicMessage(null);
    try {
      if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') {
        setMicMessage(t('checkInFlow.voice.micUnsupported'));
        return;
      }
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      const mime = bestMimeType();
      const rec = mime ? new MediaRecorder(stream, { mimeType: mime }) : new MediaRecorder(stream);
      mediaRef.current = rec;
      chunksRef.current = [];
      rec.ondataavailable = (e) => { if (e.data.size) chunksRef.current.push(e.data); };
      rec.onstop = async () => {
        stopTracks();
        setRecording(false);
        if (!chunksRef.current.length) {
          setBusy(false);
          setMicMessage(t('checkInFlow.voice.emptyRecording'));
          return;
        }
        const blob = new Blob(chunksRef.current, { type: mime || rec.mimeType || 'audio/webm' });
        if (blob.size < 1500) {
          setBusy(false);
          setMicMessage(t('checkInFlow.voice.tooShort'));
          return;
        }
        setBusy(true);
        const text = await transcribeAudio(blob);
        if (text?.trim()) {
          onVoiceFilled(text.trim());
          setMicMessage(null);
        } else {
          setMicMessage(t('checkInFlow.voice.transcriptionFailed'));
        }
        setBusy(false);
      };
      rec.start(250);
      setRecording(true);
    } catch (e) {
      console.error('mic denied', e);
      setRecording(false);
      setBusy(false);
      stopTracks();
      setMicMessage(t('checkInFlow.voice.permissionDenied'));
    }
  };

  const stopRec = () => {
    if (mediaRef.current && mediaRef.current.state !== 'inactive') {
      setBusy(true);
      mediaRef.current.stop();
    }
    setRecording(false);
  };

  const toggleRecording = () => {
    if (recording) stopRec();
    else startRec();
  };

  return (
    <div className="space-y-3">
      <div className="relative">
        <textarea
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          rows={rows}
          ref={(el) => {
            if (!el) return;
            el.style.height = 'auto';
            el.style.height = `${Math.max(el.scrollHeight, rows * 24 + 24)}px`;
          }}
          onInput={(e) => {
            const el = e.currentTarget;
            el.style.height = 'auto';
            el.style.height = `${el.scrollHeight}px`;
          }}
          onKeyDown={(e) => {
            if (onSubmit && e.key === 'Enter' && !e.shiftKey) {
              e.preventDefault();
              onSubmit();
            }
          }}
          className="w-full px-4 py-3 pr-12 rounded-2xl border focus:outline-none focus:ring-2 transition-[box-shadow,height] duration-150 resize-none overflow-hidden"
          style={{
            background: WHITE,
            borderColor: `${SAGE}55`,
            color: INK,
            fontFamily: "'Outfit', sans-serif",
            fontSize: 14,
            lineHeight: 1.5,
          }}
        />
        <button
          type="button"
          onClick={toggleRecording}
          disabled={busy}
          aria-label={recording ? t('checkInFlow.voice.stopRecording') : t('checkInFlow.voice.startRecording')}
          className="absolute bottom-3 right-3 w-9 h-9 rounded-full flex items-center justify-center transition-colors"
          style={{ background: recording ? SAGE : SAGE_PALE, color: recording ? WHITE : FOREST_DEEP }}
        >
          {recording ? <Square className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
        </button>
      </div>
      <AnimatePresence mode="wait" initial={false}>
        {busy ? (
          <motion.p
            key="busy"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15 }}
            className="text-[12px] text-center italic"
            style={{ color: INK_SOFT, fontFamily: "'Cormorant Garamond', serif" }}
          >
            {t('checkInFlow.voice.transcribing')}
          </motion.p>
        ) : recording ? (
          <motion.p
            key="recording"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15 }}
            className="text-[12px] text-center italic"
            style={{ color: SAGE, fontFamily: "'Cormorant Garamond', serif" }}
          >
            {t('checkInFlow.voice.recordingCaption')}
          </motion.p>
        ) : micMessage ? (
          <motion.p
            key="mic-message"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15 }}
            className="text-[12px] text-center"
            style={{ color: INK_SOFT, fontFamily: "'Outfit', sans-serif" }}
          >
            {micMessage}
          </motion.p>
        ) : null}
      </AnimatePresence>
    </div>
  );
}

// --- Continue button -----------------------------------------------------
export function ContinueButton({ onClick, disabled, label, loading }: { onClick: () => void; disabled?: boolean; label?: string; loading?: boolean }) {
  const { t } = useTranslation('dashboard');
  return (
    <button
      onClick={onClick}
      disabled={disabled || loading}
      className="mt-8 mx-auto flex items-center gap-2 px-6 py-3 rounded-full transition-all disabled:opacity-40"
      style={{
        background: FOREST_DEEP,
        color: 'hsl(var(--cream))',
        fontFamily: "'Outfit', sans-serif",
        fontSize: 14,
        letterSpacing: 0.3,
      }}
    >
      <span>{label ?? t('checkInFlow.continueButton')}</span>
      {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <ArrowRight className="w-4 h-4" />}
    </button>
  );
}

// --- Single-select row of scale options (e.g. vitals, functioning) -------
export function PickRow({ label, options, value, onChange }: {
  label: string;
  options: string[];
  value: number | null;
  onChange: (v: number) => void;
}) {
  return (
    <div>
      <p className="text-[14px] mb-2.5" style={{ color: INK }}>{label}</p>
      <div className="grid gap-1.5" style={{ gridTemplateColumns: `repeat(${options.length}, minmax(0, 1fr))` }}>
        {options.map((opt, i) => {
          const v = i + 1;
          const active = value === v;
          return (
            <button
              key={opt}
              type="button"
              onClick={() => onChange(v)}
              aria-pressed={active}
              className="rounded-xl px-0.5 py-3 text-[12px] leading-tight transition-colors hyphens-none break-words"
              style={{
                background: active ? FOREST : 'transparent',
                color: active ? WHITE : INK_SOFT,
                border: `1px solid ${active ? FOREST : CARD_BORDER}`,
                fontWeight: active ? 600 : 400,
                wordBreak: 'keep-all',
                overflowWrap: 'break-word',
              }}
            >
              {opt}
            </button>
          );
        })}
      </div>
    </div>
  );
}

// --- Single-select list (e.g. duration, manageability) -------------------
export function OptionList({ options, value, onPick, labelFor }: {
  options: string[];
  value: string | null;
  onPick: (v: string) => void;
  labelFor?: (opt: string) => string;
}) {
  return (
    <div className="grid gap-2">
      {options.map((opt) => {
        const active = value === opt;
        return (
          <button
            key={opt}
            type="button"
            onClick={() => onPick(opt)}
            aria-pressed={active}
            className="rounded-xl px-4 py-3.5 text-[14px] text-left transition-colors"
            style={{
              background: active ? FOREST : 'transparent',
              color: active ? WHITE : INK,
              border: `1px solid ${active ? FOREST : CARD_BORDER}`,
            }}
          >
            {labelFor ? labelFor(opt) : opt}
          </button>
        );
      })}
    </div>
  );
}

// --- Multi-select list with a typed "something else" ---------------------
export function MultiOptionList({ options, selected, onToggle, custom, setCustom, placeholder, labelFor }: {
  options: string[];
  selected: string[];
  onToggle: (v: string) => void;
  custom: string;
  setCustom: (v: string) => void;
  placeholder: string;
  labelFor?: (opt: string) => string;
}) {
  return (
    <div className="grid gap-2">
      {options.map((opt) => {
        const active = selected.includes(opt);
        return (
          <button
            key={opt}
            type="button"
            onClick={() => onToggle(opt)}
            aria-pressed={active}
            className="rounded-xl px-4 py-3.5 text-[14px] text-left transition-colors"
            style={{
              background: active ? FOREST : 'transparent',
              color: active ? WHITE : INK,
              border: `1px solid ${active ? FOREST : CARD_BORDER}`,
            }}
          >
            {active ? '✓ ' : ''}{labelFor ? labelFor(opt) : opt}
          </button>
        );
      })}
      <input
        value={custom}
        onChange={(e) => setCustom(e.target.value)}
        placeholder={placeholder}
        className="rounded-xl px-4 py-3.5 text-[14px]"
        style={{ background: WHITE, color: INK, border: `1px solid ${CARD_BORDER}` }}
      />
    </div>
  );
}
