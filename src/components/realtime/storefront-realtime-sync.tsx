'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { connectRealtime } from '@/lib/realtime-client';

export function StorefrontRealtimeSync({ enabled }: { enabled: boolean }) {
  const router = useRouter();

  useEffect(() => {
    if (!enabled) return;
    if (typeof window !== 'undefined' && window.location.pathname.startsWith('/admin')) {
      return;
    }

    return connectRealtime({
      getToken: async () => {
        const response = await fetch('/api/realtime-token', { cache: 'no-store' });
        if (!response.ok) throw new Error(`Realtime auth failed (${response.status}).`);
        const data = (await response.json()) as { token: string };
        return data.token;
      },
      onReconnect: () => router.refresh(),
      onEvent: ({ event }) => {
        if (
          event === 'product:created' ||
          event === 'product:updated' ||
          event === 'product:deleted' ||
          event === 'category:updated'
        ) {
          router.refresh();
        }
      },
    });
  }, [enabled, router]);

  return null;
}
