import { StatsigProvider, useClientAsyncInit } from '@statsig/react-bindings';
import { StatsigAutoCapturePlugin } from '@statsig/web-analytics';
import { ReactNode, useState } from 'react';

const CLIENT_KEY = process.env.NEXT_PUBLIC_STATSIG_CLIENT_KEY;

declare global {
  interface Window {
    amplitude?: { getDeviceId?: () => string | undefined };
  }
}

/**
 * Map the Amplitude Browser SDK device id (set up in `_document.tsx`) to a
 * Statsig custom ID so a visitor has one identity across Amplitude and Statsig.
 * When it is not available, Statsig falls back to its own generated stableID.
 */
function getUser(): { customIDs?: Record<string, string> } {
  try {
    const deviceId = window.amplitude?.getDeviceId?.();
    return deviceId ? { customIDs: { 'Amplitude-Device-ID': deviceId } } : {};
  } catch {
    return {};
  }
}

function BrowserStatsigProvider({
  clientKey,
  children,
}: {
  clientKey: string;
  children: ReactNode;
}) {
  // Created once so the user / plugins stay stable across re-renders.
  const [user] = useState(getUser);
  const [options] = useState(() => ({ plugins: [new StatsigAutoCapturePlugin()] }));

  const { client } = useClientAsyncInit(clientKey, user, options);

  // No `loadingComponent`: children render immediately (hooks return defaults
  // until the client is ready) so server-rendered markup is never replaced by a
  // spinner and pages stay crawlable.
  return <StatsigProvider client={client}>{children}</StatsigProvider>;
}

/**
 * Statsig client SDK provider (Pages Router).
 *
 * - Browser only: the client SDK is not initialised during SSR, so no network
 *   calls are made per request. On the server `useExperiment` & co. fall back
 *   to the SDK's no-op client.
 * - Needs `NEXT_PUBLIC_STATSIG_CLIENT_KEY`; without it the app renders normally.
 */
export function StatsigClientProvider({ children }: { children: ReactNode }) {
  if (!CLIENT_KEY) {
    if (typeof window !== 'undefined' && process.env.NODE_ENV === 'development') {
      // eslint-disable-next-line no-console
      console.warn('[Statsig] NEXT_PUBLIC_STATSIG_CLIENT_KEY is not set');
    }
    return <>{children}</>;
  }

  if (typeof window === 'undefined') {
    return <>{children}</>;
  }

  return <BrowserStatsigProvider clientKey={CLIENT_KEY}>{children}</BrowserStatsigProvider>;
}
