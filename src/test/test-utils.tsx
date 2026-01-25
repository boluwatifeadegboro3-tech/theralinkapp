import React, { ReactElement, ReactNode } from "react";
import { render, RenderOptions, cleanup, renderHook, act } from "@testing-library/react";
import { screen, fireEvent, waitFor, within } from "@testing-library/dom";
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

// Mock Auth Context
export const mockAuthContext = {
  user: null,
  session: null,
  profile: null,
  userRole: null,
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

// Re-export from testing library
export { screen, fireEvent, waitFor, within, act, cleanup, renderHook };
export { customRender as render };
export { createTestQueryClient };
