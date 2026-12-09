export const metrikaId = 114985174;

type Metrika = ((...args: unknown[]) => void) & { a?: unknown[][]; l?: number };

declare global {
  interface Window {
    ym?: Metrika;
  }
}

export function trackGoal(goal: 'cart_request' | 'selection_request' | 'phone_click' | 'messenger_click') {
  try {
    window.ym?.(metrikaId, 'reachGoal', goal);
  } catch {
    // Analytics must not interrupt a request, call or outbound link.
  }
}
