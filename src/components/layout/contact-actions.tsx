'use client';

import { Phone } from 'lucide-react';
import { buildCallHref, buildInquiryWhatsAppUrl, contactConfig } from '@/config/contact';
import { trackEvent } from '@/lib/analytics';
import { cn } from '@/lib/utils';
import { MessengerIcon, WhatsAppIcon } from '@/components/icons/brand-icons';
import { MessengerLink } from '@/components/layout/messenger-link';
import { useLanguage } from '@/context/language-context';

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
  const { t } = useLanguage();
  const href =
    channel === 'whatsapp'
      ? buildInquiryWhatsAppUrl(productName)
      : channel === 'messenger'
        ? contactConfig.hasMessenger
          ? contactConfig.messengerUrl
          : null
        : buildCallHref();

  const Icon = channel === 'whatsapp' ? WhatsAppIcon : Phone;

  if (!href) {
    return (
      <span
        title={t('যোগাযোগের তথ্য কনফিগার করা হচ্ছে', 'Contact details are being configured')}
        aria-label={label}
        className={cn(
          'inline-flex items-center justify-center gap-1.5 rounded-lg border border-dashed border-border bg-card/70 px-3 py-2 text-xs font-medium text-muted-foreground cursor-not-allowed',
          compact && 'min-w-0 px-2 py-1.5 text-[11px] max-[360px]:px-1.5',
          className
        )}
      >
        {channel === 'messenger' ? (
          <MessengerIcon className="h-4 w-4 shrink-0 opacity-60" />
        ) : (
          <Icon className="h-4 w-4 shrink-0 opacity-60" />
        )}
        <span className={compact ? 'max-[360px]:hidden' : undefined}>{label}</span>
      </span>
    );
  }

  if (channel === 'messenger') {
    return (
      <MessengerLink
        href={href}
        location={location}
        label={label}
        compact={compact}
        className={cn(
          'px-4 py-2.5 text-sm',
          compact && 'min-w-0 px-2.5 py-2 text-xs max-[360px]:px-1.5',
          className
        )}
      />
    );
  }

  return (
    <a
      href={href}
      aria-label={label}
      onClick={() => trackEvent.contactClick(channel, location)}
      className={cn(
        'inline-flex items-center justify-center gap-1.5 rounded-lg font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#14532D]',
        compact
          ? 'min-w-0 px-2.5 py-2 text-xs max-[360px]:px-1.5'
          : 'px-4 py-2.5 text-sm',
        className
      )}
    >
      <Icon className="h-4 w-4 shrink-0" />
      <span className={compact ? 'max-[360px]:hidden' : undefined}>{label}</span>
    </a>
  );
}
