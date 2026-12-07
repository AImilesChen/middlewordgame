export type AnalyticsEventName =
  | "game_start"
  | "guess_submit"
  | "invalid_guess"
  | "hint_used"
  | "game_complete"
  | "share_click"
  | "share_success"
  | "new_game"
  | "mode_switch";

export type EventProps = Record<string, string | number | boolean | undefined>;

declare global {
  interface Window {
    plausible?: (eventName: string, options?: { props?: EventProps }) => void;
    gtag?: (...args: unknown[]) => void;
  }
}

/**
 * Privacy-first event helper.
 * Never pass raw user guesses or personally identifiable input in props.
 */
export function trackEvent(name: AnalyticsEventName, props?: EventProps): void {
  if (typeof window === "undefined") return;

  if (typeof window.plausible === "function") {
    window.plausible(name, props ? { props } : undefined);
  }

  if (typeof window.gtag === "function") {
    window.gtag("event", name, props ?? {});
  }
}
