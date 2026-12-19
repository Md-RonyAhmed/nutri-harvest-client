'use client';

import { MessageCircle, Phone, Send } from 'lucide-react';
import { buildCallHref, buildInquiryWhatsAppUrl, contactConfig } from '@/config/contact';
import { trackEvent } from '@/lib/analytics';
import { cn } from '@/lib/utils';
import { MessengerLink } from '@/components/layout/messenger-link';

interface ContactChannelButtonProps {
  channel: 'whatsapp' | 'messenger' | 'call';
  location: string;
  label: string;
  productName?: string;
  className?: string;
  compact?: boolean;
}

export function ContactChannelButton({
  channel,
  location,
  label,
  productName,
  className,
  compact = false,
}: ContactChannelButtonProps) {
  const href =
    channel === 'whatsapp'
      ? buildInquiryWhatsAppUrl(productName)
      : channel === 'messenger'
        ? contactConfig.hasMessenger
          ? contactConfig.messengerUrl
          : null
        : buildCallHref();

  const Icon = channel === 'whatsapp' ? MessageCircle : channel === 'messenger' ? Send : Phone;

  if (!href) {
    return (
      <span
        title="যোগাযোগের তথ্য কনফিগার করা হচ্ছে"
        className={cn(
          'inline-flex items-center justify-center gap-1.5 rounded-lg border border-dashed border-border bg-card/70 px-3 py-2 text-xs font-medium text-muted-foreground cursor-not-allowed',
          compact && 'px-2 py-1.5 text-[11px]',
          className
        )}
      >
        <Icon className="h-4 w-4 shrink-0 opacity-60" />
        <span>{label}</span>
      </span>
    );
  }

  if (channel === 'messenger') {
    return (
      <MessengerLink
        href={href}
        location={location}
        label={label}
        className={cn(
          'px-4 py-2.5 text-sm',
          compact && 'px-2.5 py-2 text-xs',
          className
        )}
      />
    );
  }

  return (
    <a
      href={href}
      onClick={() => trackEvent.contactClick(channel, location)}
      className={cn(
        'inline-flex items-center justify-center gap-1.5 rounded-lg font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#14532D]',
        compact ? 'px-2.5 py-2 text-xs' : 'px-4 py-2.5 text-sm',
        className
      )}
    >
      <Icon className="h-4 w-4 shrink-0" />
      <span>{label}</span>
    </a>
  );
}
