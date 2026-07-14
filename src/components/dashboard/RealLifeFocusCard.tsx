import { useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { Check, RefreshCw, X, Bookmark, ArrowRight, Sunrise, Sun, Moon, Loader2 } from "lucide-react";
import {
  useFocusActionPlan,
  type FocusRecommendation,
  type FocusSlot,
} from "@/hooks/useFocusActionPlan";

const SAGE = "#4a7c6a";

const SLOT_META: Record<FocusSlot, { label: string; icon: JSX.Element }> = {
  right_now: { label: "Right now", icon: <Sunrise className="h-3.5 w-3.5" /> },
  later_today: { label: "Later today", icon: <Sun className="h-3.5 w-3.5" /> },
  tonight: { label: "Tonight", icon: <Moon className="h-3.5 w-3.5" /> },
};

/**
 * Real-life focus actions card. Sits alongside YourPathTodayCard on the
 * dashboard and complements it: three actionable, mostly-offline suggestions
 * (Right now / Later today / Tonight) drawn from focus_action_library and
 * scored per user by generate-focus-plan. Users can Complete / Skip / Swap /
 * Save each one; completions feed back into future scoring.
 */
export function RealLifeFocusCard() {
  const navigate = useNavigate();
  const { data, loading, generating, complete, skip, save, swap } = useFocusActionPlan();

  const bySlot = useMemo(() => {
    const map: Partial<Record<FocusSlot, FocusRecommendation>> = {};
    for (const r of data) if (!map[r.slot]) map[r.slot] = r;
    return map;
  }, [data]);

  if (loading && data.length === 0) {
    return (
      <section
        className="rounded-2xl p-5"
        style={{
          background: "#ffffff",
          border: "1px solid rgba(74,124,106,0.14)",
        }}
      >
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <Loader2 className="h-3.5 w-3.5 animate-spin" />
          Preparing today's actions…
        </div>
      </section>
    );
  }

  const slots: FocusSlot[] = ["right_now", "later_today", "tonight"];

  return (
    <section
      aria-label="Real-life actions for today"
      className="rounded-2xl p-5"
      style={{
        background: "#ffffff",
        border: "1px solid rgba(74,124,106,0.14)",
        borderLeft: `3px solid ${SAGE}`,
        boxShadow: "0 1px 2px rgba(26,23,20,0.03), 0 6px 20px -12px rgba(74,124,106,0.20)",
      }}
    >
      <div className="flex items-start justify-between gap-3 mb-3">
        <div>
          <p className="eyebrow" style={{ color: SAGE }}>Your daily plan</p>
          <h3 className="font-display font-light text-lg leading-tight text-foreground">
            Real-life actions for today
          </h3>
          <p className="text-[13px] mt-1 text-muted-foreground leading-snug">
            Small, evidence-based steps chosen for how you're doing. Do what fits, skip what doesn't.
          </p>
        </div>
        {generating && <Loader2 className="h-4 w-4 animate-spin text-muted-foreground shrink-0 mt-1" />}
      </div>

      <ul className="space-y-2.5">
        <AnimatePresence initial={false}>
          {slots.map((slot) => {
            const r = bySlot[slot];
            if (!r) return null;
            const meta = SLOT_META[slot];
            const done = r.status === "completed";
            const skipped = r.status === "skipped";
            const saved = r.status === "saved";
            return (
              <motion.li
                key={r.id}
                layout
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.2 }}
                className="rounded-xl border p-3"
                style={{
                  borderColor: done
                    ? "rgba(74,124,106,0.35)"
                    : skipped
                      ? "rgba(120,120,120,0.18)"
                      : "rgba(74,124,106,0.16)",
                  background: done ? "rgba(74,124,106,0.06)" : "rgba(74,124,106,0.02)",
                  opacity: skipped ? 0.6 : 1,
                }}
              >
                <div className="flex items-start gap-2.5">
                  <span
                    className="mt-0.5 inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium uppercase tracking-wide shrink-0"
                    style={{ background: "rgba(74,124,106,0.12)", color: SAGE }}
                  >
                    {meta.icon}
                    {meta.label}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-[14.5px] font-semibold text-foreground leading-snug">
                      {r.title}
                    </p>
                    <p className="text-[13px] text-foreground/80 leading-snug mt-0.5">
                      {r.body}
                    </p>
                    {r.reason && !done && (
                      <p className="text-[11.5px] italic text-muted-foreground mt-1.5">
                        {r.reason}
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-1.5 mt-3 flex-wrap">
                  {!done && !skipped && (
                    <>
                      <button
                        type="button"
                        onClick={() => complete(r.id)}
                        className="inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-[12px] font-medium"
                        style={{ background: SAGE, color: "#fff" }}
                      >
                        <Check className="h-3 w-3" /> Done
                      </button>
                      {r.route && (
                        <button
                          type="button"
                          onClick={() => {
                            complete(r.id);
                            navigate(r.route!);
                          }}
                          className="inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-[12px] font-medium border"
                          style={{ borderColor: "rgba(74,124,106,0.35)", color: SAGE, background: "transparent" }}
                        >
                          Open <ArrowRight className="h-3 w-3" />
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => skip(r.id)}
                        className="inline-flex items-center gap-1 rounded-full px-2.5 py-1.5 text-[12px] text-muted-foreground hover:text-foreground"
                      >
                        <X className="h-3 w-3" /> Skip
                      </button>
                      <button
                        type="button"
                        onClick={() => swap(r.slot)}
                        className="inline-flex items-center gap-1 rounded-full px-2.5 py-1.5 text-[12px] text-muted-foreground hover:text-foreground"
                      >
                        <RefreshCw className="h-3 w-3" /> Swap
                      </button>
                      <button
                        type="button"
                        onClick={() => save(r.id)}
                        className="inline-flex items-center gap-1 rounded-full px-2.5 py-1.5 text-[12px] text-muted-foreground hover:text-foreground"
                      >
                        <Bookmark className="h-3 w-3" /> Save
                      </button>
                    </>
                  )}
                  {done && (
                    <span className="inline-flex items-center gap-1 text-[12px]" style={{ color: SAGE }}>
                      <Check className="h-3 w-3" /> Completed. nice.
                    </span>
                  )}
                  {skipped && (
                    <button
                      type="button"
                      onClick={() => swap(r.slot)}
                      className="inline-flex items-center gap-1 text-[12px] text-muted-foreground hover:text-foreground"
                    >
                      <RefreshCw className="h-3 w-3" /> Try a different one
                    </button>
                  )}
                  {saved && !done && (
                    <span className="text-[12px] text-muted-foreground">Saved for later</span>
                  )}
                </div>
              </motion.li>
            );
          })}
        </AnimatePresence>
      </ul>
    </section>
  );
}
