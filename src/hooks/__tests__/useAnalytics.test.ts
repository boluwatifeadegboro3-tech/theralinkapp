import { describe, it, expect, vi, beforeEach } from "vitest";
import { renderHook, act } from "@testing-library/react";
import { mockSupabaseClient } from "@/test/mocks/supabase";

// Mock supabase client
vi.mock("@/integrations/supabase/client", () => ({
  supabase: mockSupabaseClient,
}));

// Mock useAuth
vi.mock("@/lib/auth", () => ({
  useAuth: () => ({
    user: null,
  }),
}));

// Need to import after mocks are set up
import { useAnalytics, trackEvent } from "../useAnalytics";

describe("useAnalytics", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.clear();
  });

  it("creates an anonymous ID when user is not logged in", () => {
    const { result } = renderHook(() => useAnalytics());
    
    // Track an event
    act(() => {
      result.current.track({ eventName: "test_event" });
    });

    // Anonymous ID should be stored in localStorage
    const anonymousId = localStorage.getItem("theralink_anonymous_id");
    expect(anonymousId).toBeTruthy();
  });

  it("reuses the same anonymous ID across hook instances", () => {
    const { result: result1 } = renderHook(() => useAnalytics());
    
    act(() => {
      result1.current.track({ eventName: "event1" });
    });
    
    const firstId = localStorage.getItem("theralink_anonymous_id");
    
    const { result: result2 } = renderHook(() => useAnalytics());
    
    act(() => {
      result2.current.track({ eventName: "event2" });
    });
    
    const secondId = localStorage.getItem("theralink_anonymous_id");
    
    expect(firstId).toBe(secondId);
  });

  it("calls supabase to insert analytics events", async () => {
    const mockInsert = vi.fn().mockResolvedValue({ error: null });
    mockSupabaseClient.from.mockReturnValue({
      insert: mockInsert,
    });

    const { result } = renderHook(() => useAnalytics());
    
    await act(async () => {
      await result.current.track({ 
        eventName: "test_event",
        eventData: { key: "value" }
      });
    });

    expect(mockSupabaseClient.from).toHaveBeenCalledWith("analytics_events");
    expect(mockInsert).toHaveBeenCalledWith([
      expect.objectContaining({
        event_name: "test_event",
        event_data: { key: "value" },
        user_id: null,
        anonymous_id: expect.any(String),
      })
    ]);
  });

  it("includes page_path in tracked events", async () => {
    const mockInsert = vi.fn().mockResolvedValue({ error: null });
    mockSupabaseClient.from.mockReturnValue({
      insert: mockInsert,
    });

    const { result } = renderHook(() => useAnalytics());
    
    await act(async () => {
      await result.current.track({ 
        eventName: "page_view",
        pagePath: "/custom-path"
      });
    });

    expect(mockInsert).toHaveBeenCalledWith([
      expect.objectContaining({
        page_path: "/custom-path",
      })
    ]);
  });

  it("trackPageView convenience function works", async () => {
    const mockInsert = vi.fn().mockResolvedValue({ error: null });
    mockSupabaseClient.from.mockReturnValue({
      insert: mockInsert,
    });

    const { result } = renderHook(() => useAnalytics());
    
    await act(async () => {
      await result.current.trackPageView("Dashboard");
    });

    expect(mockInsert).toHaveBeenCalledWith([
      expect.objectContaining({
        event_name: "page_view",
        event_data: expect.objectContaining({ page_name: "Dashboard" }),
      })
    ]);
  });
});

describe("trackEvent standalone function", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.clear();
  });

  it("can track events outside React components", async () => {
    const mockInsert = vi.fn().mockResolvedValue({ error: null });
    mockSupabaseClient.from.mockReturnValue({
      insert: mockInsert,
    });

    await trackEvent({
      eventName: "standalone_event",
      eventData: { source: "test" },
    });

    expect(mockSupabaseClient.from).toHaveBeenCalledWith("analytics_events");
    expect(mockInsert).toHaveBeenCalled();
  });

  it("uses provided userId when available", async () => {
    const mockInsert = vi.fn().mockResolvedValue({ error: null });
    mockSupabaseClient.from.mockReturnValue({
      insert: mockInsert,
    });

    await trackEvent({
      eventName: "user_event",
      userId: "specific-user-id",
    });

    expect(mockInsert).toHaveBeenCalledWith([
      expect.objectContaining({
        user_id: "specific-user-id",
        anonymous_id: null,
      })
    ]);
  });
});
