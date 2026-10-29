import { SplashScreen } from "@/components/SplashScreen";

/** Full-screen route/auth fallback: always the branded Theralink loader. */
export function RouteTransitionFallback() {
  return <SplashScreen />;
}
