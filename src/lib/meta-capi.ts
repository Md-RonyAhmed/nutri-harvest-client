import crypto from 'node:crypto';

interface CapiUserData {
  phone?: string;
  email?: string;
  clientIpAddress?: string;
  clientUserAgent?: string;
}

interface CapiEventInput {
  eventName: 'ViewContent' | 'AddToCart' | 'InitiateCheckout' | 'Lead' | 'Purchase' | 'Contact';
  eventId: string;
  eventSourceUrl?: string;
  userData?: CapiUserData;
  customData?: Record<string, unknown>;
}

const publicPixelId = (process.env.NEXT_PUBLIC_META_PIXEL_ID ?? '').trim();
const serverPixelId = (process.env.META_PIXEL_ID ?? '').trim();
const metaPixelId = publicPixelId || serverPixelId;

if (publicPixelId && serverPixelId && publicPixelId !== serverPixelId) {
  console.error(
    'META_PIXEL_ID differs from NEXT_PUBLIC_META_PIXEL_ID; CAPI will use NEXT_PUBLIC_META_PIXEL_ID so browser and server events reach the same dataset.'
  );
}

function sha256(value: string): string {
  return crypto.createHash('sha256').update(value).digest('hex');
}

function normalizePhoneForMeta(phone: string): string {
  const digits = phone.replace(/[^\d]/g, '');
  if (digits.startsWith('880')) return digits;
  if (digits.startsWith('01')) return `88${digits}`;
  return digits;
}

export function isMetaCapiConfigured(): boolean {
  const accessToken = (process.env.META_ACCESS_TOKEN || '').trim();
  return Boolean(/^\d{8,20}$/.test(metaPixelId) && accessToken.length > 10);
}

export async function sendMetaCapiEvent(input: CapiEventInput): Promise<{ ok: boolean; error?: string }> {
  const accessToken = (process.env.META_ACCESS_TOKEN || '').trim();
  const testEventCode = (process.env.META_TEST_EVENT_CODE || '').trim();
  const eventId = input.eventId.trim();

  if (!/^\d{8,20}$/.test(metaPixelId) || !accessToken) {
    return { ok: false, error: 'Meta CAPI not configured' };
  }
  if (!/^[\w.-]{1,100}$/.test(eventId)) {
    return { ok: false, error: 'Meta CAPI event_id is missing or invalid' };
  }

  const userDataPayload: Record<string, unknown> = {};
  if (input.userData?.phone) {
    userDataPayload.ph = [sha256(normalizePhoneForMeta(input.userData.phone))];
  }
  if (input.userData?.email) {
    userDataPayload.em = [sha256(input.userData.email.trim().toLowerCase())];
  }
  if (input.userData?.clientIpAddress) {
    userDataPayload.client_ip_address = input.userData.clientIpAddress;
  }
  if (input.userData?.clientUserAgent) {
    userDataPayload.client_user_agent = input.userData.clientUserAgent;
  }

  const body: Record<string, unknown> = {
    data: [
      {
        event_name: input.eventName,
        event_time: Math.floor(Date.now() / 1000),
        event_id: eventId,
        action_source: 'website',
        ...(input.eventSourceUrl ? { event_source_url: input.eventSourceUrl } : {}),
        user_data: userDataPayload,
        ...(input.customData ? { custom_data: input.customData } : {}),
      },
    ],
    ...(testEventCode ? { test_event_code: testEventCode } : {}),
  };

  const url = `https://graph.facebook.com/v21.0/${metaPixelId}/events?access_token=${encodeURIComponent(accessToken)}`;

  for (let attempt = 1; attempt <= 2; attempt += 1) {
    try {
      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });

      if (res.ok) {
        return { ok: true };
      }

      if (attempt === 2 || res.status < 500) {
        return { ok: false, error: `Meta CAPI HTTP ${res.status}` };
      }
    } catch {
      if (attempt === 2) {
        return { ok: false, error: 'Meta CAPI network error' };
      }
    }
  }

  return { ok: false, error: 'Meta CAPI failed' };
}
