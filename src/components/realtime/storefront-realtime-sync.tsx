'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { io } from 'socket.io-client';

export function StorefrontRealtimeSync() {
  const router = useRouter();

  useEffect(() => {
    if (typeof window !== 'undefined' && window.location.pathname.startsWith('/admin')) {
      return;
    }

    const socketUrl = process.env.NEXT_PUBLIC_SOCKET_URL || undefined;
    const socket = io(socketUrl, {
      path: '/socket.io',
      transports: ['websocket', 'polling'],
      reconnectionAttempts: 5,
    });

    const refreshStorefront = () => {
      router.refresh();
    };

    socket.on('product:created', refreshStorefront);
    socket.on('product:updated', refreshStorefront);
    socket.on('product:deleted', refreshStorefront);
    socket.on('category:updated', refreshStorefront);

    return () => {
      socket.disconnect();
    };
  }, [router]);

  return null;
}
