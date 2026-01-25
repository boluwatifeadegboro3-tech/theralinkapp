import React, { ReactElement, ReactNode } from "react";
import { render, RenderOptions, cleanup, renderHook as rtlRenderHook, act, RenderHookOptions } from "@testing-library/react";
import { screen, fireEvent, waitFor, within } from "@testing-library/react";
import { BrowserRouter, MemoryRouter } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { vi } from "vitest";

// Create a fresh query client for each test
const createTestQueryClient = () =>
  new QueryClient({
    defaultOptions: {
      queries: {
        retry: false,
        gcTime: 0,
      },
      mutations: {
        retry: false,
      },
    },
  });

interface AllTheProvidersProps {
  children: ReactNode;
  initialEntries?: string[];
}

// Mock Auth Context - exported for tests to use when needed
export const mockAuthContext = {
  user: { id: 'test-user-id', email: 'test@example.com' },
  session: null,
  profile: { id: 'test-user-id', nickname: 'TestUser' },
  userRole: 'user' as const,
  loading: false,
  signUp: vi.fn().mockResolvedValue({ error: null }),
  signIn: vi.fn().mockResolvedValue({ error: null }),
  signOut: vi.fn().mockResolvedValue(undefined),
  refreshProfile: vi.fn().mockResolvedValue(undefined),
};

// Wrapper with all providers
function AllTheProviders({ children, initialEntries }: AllTheProvidersProps) {
  const queryClient = createTestQueryClient();
  
  const Router = initialEntries ? 
    ({ children }: { children: ReactNode }) => (
      <MemoryRouter initialEntries={initialEntries}>{children}</MemoryRouter>
    ) : 
    BrowserRouter;

  return (
    <QueryClientProvider client={queryClient}>
      <Router>{children}</Router>
    </QueryClientProvider>
  );
}

interface CustomRenderOptions extends Omit<RenderOptions, "wrapper"> {
  initialEntries?: string[];
}

// Custom render function
const customRender = (
  ui: ReactElement,
  options: CustomRenderOptions = {}
) => {
  const { initialEntries, ...renderOptions } = options;
  
  return render(ui, {
    wrapper: ({ children }) => (
      <AllTheProviders initialEntries={initialEntries}>
        {children}
      </AllTheProviders>
    ),
    ...renderOptions,
  });
};

// Custom renderHook function with providers
function renderHook<Result, Props>(
  renderCallback: (initialProps: Props) => Result,
  options?: Omit<RenderHookOptions<Props>, 'wrapper'> & { initialEntries?: string[] }
) {
  const { initialEntries, ...restOptions } = options || {};
  
  const Wrapper = ({ children }: { children: ReactNode }) => {
    const queryClient = createTestQueryClient();
    const Router = initialEntries ? 
      ({ children: c }: { children: ReactNode }) => (
        <MemoryRouter initialEntries={initialEntries}>{c}</MemoryRouter>
      ) : 
      BrowserRouter;
      
    return (
      <QueryClientProvider client={queryClient}>
        <Router>{children}</Router>
      </QueryClientProvider>
    );
  };
  
  return rtlRenderHook(renderCallback, { wrapper: Wrapper, ...restOptions });
}

// Re-export from testing library
export { screen, fireEvent, waitFor, within, act, cleanup, renderHook };
export { customRender as render };
export { createTestQueryClient };
