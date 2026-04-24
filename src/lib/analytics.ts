declare global {
  interface Window {
    umami?: {
      track: (event: string, data?: Record<string, string | number | boolean>) => void;
    };
  }
}

const enabled = process.env.NEXT_PUBLIC_ANALYTICS_ENABLED === "true";

function track(event: string, data?: Record<string, string | number | boolean>) {
  if (!enabled || typeof window === "undefined") return;
  try {
    window.umami?.track(event, data);
  } catch {
    // silently ignore — blocked by ad blocker or not yet loaded
  }
}

export const analytics = { track };
