import { describe, it, expect, vi, beforeEach } from "vitest";
import { axe } from "jest-axe";
import { render, screen } from "@/test/test-utils";
import "@/i18n"; // real i18next init so t() resolves real copy, not raw keys

// Phase 8 continuation: automated a11y regression coverage (jest-axe infra
// from #313) for all 13 Moment flows' initial screen -- the one surface in
// this session's flagship feature with zero a11y test coverage until now
// (MomentsFlows.smoke.test.tsx exercises Panicky/Anxious end to end for
// data-shape correctness, but asserts nothing about accessibility, and
// only 2 of the 13 flows are covered there at all). Reuses that same mock
// harness.
const { mockSupabase, mockUseAuth } = vi.hoisted(() => {
  function makeQueryBuilder() {
    type Builder = Record<string, (...args: unknown[]) => unknown>;
    const chain = () => (...args: unknown[]) => builder;
    const builder: Builder = {
      select: chain(), insert: chain(), update: chain(), delete: chain(), upsert: chain(),
      eq: chain(), neq: chain(), gt: chain(), gte: chain(), lt: chain(), lte: chain(),
      not: chain(), order: chain(), limit: chain(), in: chain(), contains: chain(),
      single: vi.fn(() => Promise.resolve({ data: null, error: null })),
      maybeSingle: vi.fn(() => Promise.resolve({ data: null, error: null })),
      then: ((resolve: (value: { data: unknown[]; error: null }) => unknown, reject?: (reason?: unknown) => unknown) =>
        Promise.resolve({ data: [] as unknown[], error: null }).then(resolve, reject)) as Builder['then'],
    };
    return builder;
  }

  const mockSupabase = {
    auth: {
      getSession: vi.fn().mockResolvedValue({ data: { session: null }, error: null }),
      onAuthStateChange: vi.fn().mockReturnValue({ data: { subscription: { unsubscribe: vi.fn() } } }),
    },
    from: vi.fn(() => makeQueryBuilder()),
    rpc: vi.fn().mockResolvedValue({ data: null, error: null }),
    functions: { invoke: vi.fn().mockResolvedValue({ data: null, error: null }) },
  };

  const mockUseAuth = vi.fn();
  return { mockSupabase, mockUseAuth };
});

vi.mock("@/integrations/supabase/client", () => ({ supabase: mockSupabase }));
vi.mock("@/lib/auth", () => ({ useAuth: () => mockUseAuth() }));
vi.mock("@/hooks/usePageMeta", () => ({ usePageMeta: vi.fn() }));
vi.mock("@/lib/memory", () => ({ rememberFromText: vi.fn() }));
vi.mock("@/lib/intelligence", () => ({ triggerIntelligenceUpdate: vi.fn() }));

import Anger from "@/pages/moments/Anger";
import Anxious from "@/pages/moments/Anxious";
import CantSleep from "@/pages/moments/CantSleep";
import FarAway from "@/pages/moments/FarAway";
import Grief from "@/pages/moments/Grief";
import Ground from "@/pages/moments/Ground";
import Lonely from "@/pages/moments/Lonely";
import Low from "@/pages/moments/Low";
import Numb from "@/pages/moments/Numb";
import Overthinking from "@/pages/moments/Overthinking";
import Overwhelmed from "@/pages/moments/Overwhelmed";
import BadDream from "@/pages/moments/BadDream";
import SwitchOffWork from "@/pages/moments/SwitchOffWork";
import AboutToSnap from "@/pages/moments/AboutToSnap";
import WaitingForNews from "@/pages/moments/WaitingForNews";
import Panicky from "@/pages/moments/Panicky";
import RacingHeart from "@/pages/moments/RacingHeart";
import Restless from "@/pages/moments/Restless";
import SelfDoubt from "@/pages/moments/SelfDoubt";
import SensoryOverload from "@/pages/moments/SensoryOverload";

const flows: [string, React.ComponentType, string][] = [
  ["Anger", Anger, "/moments/anger"],
  ["Anxious", Anxious, "/moments/anxious"],
  ["BadDream", BadDream, "/moments/bad-dream"],
  ["SwitchOffWork", SwitchOffWork, "/moments/switch-off-work"],
  ["AboutToSnap", AboutToSnap, "/moments/about-to-snap"],
  ["WaitingForNews", WaitingForNews, "/moments/waiting-for-news"],
  ["CantSleep", CantSleep, "/moments/cant-sleep"],
  ["FarAway", FarAway, "/moments/far-away"],
  ["Grief", Grief, "/moments/grief"],
  ["Ground", Ground, "/moments/ground"],
  ["Lonely", Lonely, "/moments/lonely"],
  ["Low", Low, "/moments/low"],
  ["Numb", Numb, "/moments/numb"],
  ["Overthinking", Overthinking, "/moments/overthinking"],
  ["Overwhelmed", Overwhelmed, "/moments/overwhelmed"],
  ["Panicky", Panicky, "/moments/panicky"],
  ["RacingHeart", RacingHeart, "/moments/racing-heart"],
  ["Restless", Restless, "/moments/restless"],
  ["SelfDoubt", SelfDoubt, "/moments/self-doubt"],
  ["SensoryOverload", SensoryOverload, "/moments/sensory-overload"],
];

describe("Moment flows accessibility (initial screen)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockUseAuth.mockReturnValue({
      user: { id: "test-user-id", email: "a11y@example.com" },
      loading: false,
    });
  });

  for (const [name, Flow, path] of flows) {
    it(`${name} has no axe violations on its first screen`, async () => {
      const { container } = render(<Flow />, { initialEntries: [path] });
      await screen.findByRole("main");
      const results = await axe(container);
      expect(results).toHaveNoViolations();
    });
  }
});
