import { useEffect, useRef, useState } from 'react';
import { getCheckInReturn, consumeCheckInReturn } from '@/lib/checkin/planReturn';
import { useLocation, useNavigate } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { useSay } from '@/i18n/plain';

export const ACTIVE_CHECKIN_PLAN_KEY = 'theralink:active_checkin_plan';

type ActivePlan = { checkInId: string; expiresAt: number };

export function setActiveCheckInPlan(checkInId: string) {
  try {
    const payload: ActivePlan = {
      checkInId,
      expiresAt: Date.now() + 6 * 60 * 60 * 1000, // 6h
    };
    sessionStorage.setItem(ACTIVE_CHECKIN_PLAN_KEY, JSON.stringify(payload));
    window.dispatchEvent(new CustomEvent('theralink:active-checkin-plan-change'));
  } catch {}
}

export function clearActiveCheckInPlan() {
  try {
    sessionStorage.removeItem(ACTIVE_CHECKIN_PLAN_KEY);
    window.dispatchEvent(new CustomEvent('theralink:active-checkin-plan-change'));
  } catch {}
}

function readActivePlan(): ActivePlan | null {
  try {
    const raw = sessionStorage.getItem(ACTIVE_CHECKIN_PLAN_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as ActivePlan;
    if (!parsed?.checkInId) return null;
    if (parsed.expiresAt && Date.now() > parsed.expiresAt) {
      sessionStorage.removeItem(ACTIVE_CHECKIN_PLAN_KEY);
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

// Not while someone is writing: it floats over the page's own Save button.
const HIDDEN_PATHS = ['/check-in', '/journal/new'];

export function ResumeCheckInBanner() {
  const say = useSay();
  const location = useLocation();
  const navigate = useNavigate();
  const [plan, setPlan] = useState<ActivePlan | null>(null);
  const prevPathRef = useRef(location.pathname);

  // Finishing a recommended step on a screen that sends people "home" lands
  // them back on their check-in steps instead of the dashboard.
  useEffect(() => {
    const prev = prevPathRef.current;
    prevPathRef.current = location.pathname;
    if (location.pathname !== '/dashboard' || prev === '/dashboard') return;
    const pending = getCheckInReturn();
    if (!pending || pending.stepPath !== prev) return;
    const route = consumeCheckInReturn(prev);
    if (route) navigate(route, { replace: true });
  }, [location.pathname, navigate]);

  useEffect(() => {
    const refresh = () => setPlan(readActivePlan());
    refresh();
    const onChange = () => refresh();
    window.addEventListener('theralink:active-checkin-plan-change', onChange);
    window.addEventListener('storage', onChange);
    return () => {
      window.removeEventListener('theralink:active-checkin-plan-change', onChange);
      window.removeEventListener('storage', onChange);
    };
  }, [location.pathname]);

  if (!plan) return null;
  const path = location.pathname;
  if (HIDDEN_PATHS.some((p) => path === p || path.startsWith(p + '/'))) return null;
  // The step itself already goes back to the check-in when closed, and this would cover its controls.
  if (getCheckInReturn()?.stepPath === path) return null;

  return (
    <div
      className="fixed left-0 right-0 z-40 flex justify-center px-4 pointer-events-none"
      style={{ top: 'calc(env(safe-area-inset-top, 0px) + 8px)' }}
    >
      <button
        type="button"
        onClick={() => navigate(`/check-in?resume=${encodeURIComponent(plan.checkInId)}`)}
        className="pointer-events-auto inline-flex items-center gap-2 rounded-full bg-foreground px-4 py-2 text-[13px] text-background shadow-md transition-shadow hover:shadow-lg"
      >
        {say('Back to your check-in plan')}
        <ArrowRight className="w-3.5 h-3.5" />
      </button>
    </div>
  );
}
