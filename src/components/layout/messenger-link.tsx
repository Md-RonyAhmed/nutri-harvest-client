'use client';

import { useEffect, useRef, useState } from 'react';
import { LoaderCircle } from 'lucide-react';
import { MessengerIcon } from '@/components/icons/brand-icons';
import { trackEvent } from '@/lib/analytics';
import { cn } from '@/lib/utils';

interface MessengerLinkProps {
  href: string;
  location: string;
  label: string;
  className?: string;
  compact?: boolean;
}

export function MessengerLink({ href, location, label, className, compact = false }: MessengerLinkProps) {
  const [isLoading, setIsLoading] = useState(false);
  const loadingTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (loadingTimer.current) clearTimeout(loadingTimer.current);
    };
  }, []);

  const handleClick = () => {
    trackEvent.contactClick('messenger', location);
    setIsLoading(true);
    if (loadingTimer.current) clearTimeout(loadingTimer.current);
    loadingTimer.current = setTimeout(() => {
      setIsLoading(false);
      loadingTimer.current = null;
    }, 1000);
  };

  return (
    <a
      href={href}
      aria-label={label}
      target="_blank"
      rel="noopener noreferrer"
      onClick={handleClick}
      aria-busy={isLoading}
      className={cn(
        'inline-flex items-center justify-center gap-1.5 rounded-lg font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#14532D]',
        className
      )}
    >
      {isLoading ? (
        <LoaderCircle className="h-4 w-4 shrink-0 animate-spin" aria-hidden="true" />
      ) : (
        <MessengerIcon className="h-4 w-4 shrink-0" />
      )}
      <span className={compact ? 'max-[360px]:hidden' : undefined}>{label}</span>
    </a>
  );
}
