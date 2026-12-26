'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

export type Service = 'epaviste' | 'rachat-voiture';

/** A map part behaves like a link: prefetch on approach, ctrl/⌘-click opens a tab. */
export function useMapNav() {
  const router = useRouter();
  const [going, setGoing] = useState<string | null>(null);
  return {
    going,
    warm: (href: string) => router.prefetch(href),
    go: (e: { metaKey: boolean; ctrlKey: boolean }, href: string) => {
      if (e.metaKey || e.ctrlKey) return void window.open(href, '_blank', 'noopener');
      setGoing(href);
      router.push(href);
    },
  };
}
