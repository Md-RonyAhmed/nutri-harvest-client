import { getDb } from '@/lib/db';
import { normalizeBdPhone } from '@/lib/order';

export const STOREFRONT_ANALYTICS_RETENTION_DAYS = 30;

export const STOREFRONT_ANALYTICS_EVENTS = [
  'page_view',
  'add_to_cart',
  'checkout_form_started',
  'order_submitted',
] as const;

export type StorefrontAnalyticsEvent = (typeof STOREFRONT_ANALYTICS_EVENTS)[number];

export interface StorefrontAnalyticsStats {
  visitorSessions: number;
  pageViews: number;
  addToCartActions: number;
  cartSessions: number;
  checkoutFormStarts: number;
  submittedCheckouts: number;
  unsubmittedCheckouts: number;
}

export interface AbandonedCheckoutContact {
  visitorId: string;
  name: string;
  phone: string;
  collectedAt: string;
  lastUpdatedAt: string;
  lastOutcome?: 'no_answer' | 'call_later';
  lastContactAt?: string;
}

export type AbandonedCheckoutOutcome = 'no_answer' | 'call_later' | 'declined';

interface StorefrontAnalyticsRecord {
  eventId: string;
  visitorId: string;
  eventType: StorefrontAnalyticsEvent;
  createdAt: Date;
  expiresAt: Date;
}

interface AbandonedCheckoutRecord {
  visitorId: string;
  customerName?: string;
  phone?: string;
  gaClientId?: string;
  gaSessionId?: number;
  status: 'active' | 'submitted' | 'contacted' | 'declined';
  lastOutcome?: 'no_answer' | 'call_later';
  lastContactAt?: Date;
  collectedAt?: Date;
  consentedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
  expiresAt: Date;
}

const EMPTY_STATS: StorefrontAnalyticsStats = {
  visitorSessions: 0,
  pageViews: 0,
  addToCartActions: 0,
  cartSessions: 0,
  checkoutFormStarts: 0,
  submittedCheckouts: 0,
  unsubmittedCheckouts: 0,
};

export async function recordStorefrontAnalyticsEvent(
  event: Pick<StorefrontAnalyticsRecord, 'eventId' | 'visitorId' | 'eventType'>
): Promise<boolean> {
  const db = await getDb();
  const now = new Date();
  const expiresAt = new Date(
    now.getTime() + STOREFRONT_ANALYTICS_RETENTION_DAYS * 24 * 60 * 60 * 1000
  );

  try {
    await db.collection<StorefrontAnalyticsRecord>('storefrontAnalytics').insertOne({
      ...event,
      createdAt: now,
      expiresAt,
    });
    return true;
  } catch (error) {
    if (
      typeof error === 'object' &&
      error !== null &&
      'code' in error &&
      error.code === 11000
    ) {
      return false;
    }
    throw error;
  }
}

export async function getStorefrontAnalyticsStats(): Promise<StorefrontAnalyticsStats> {
  const db = await getDb();
  const since = new Date(
    Date.now() - STOREFRONT_ANALYTICS_RETENTION_DAYS * 24 * 60 * 60 * 1000
  );

  const [stats] = await db
    .collection<StorefrontAnalyticsRecord>('storefrontAnalytics')
    .aggregate<StorefrontAnalyticsStats>([
      { $match: { createdAt: { $gte: since } } },
      {
        $group: {
          _id: '$visitorId',
          pageViews: {
            $sum: { $cond: [{ $eq: ['$eventType', 'page_view'] }, 1, 0] },
          },
          addToCartActions: {
            $sum: { $cond: [{ $eq: ['$eventType', 'add_to_cart'] }, 1, 0] },
          },
          cartStarted: {
            $max: { $cond: [{ $eq: ['$eventType', 'add_to_cart'] }, 1, 0] },
          },
          checkoutFormStarted: {
            $max: { $cond: [{ $eq: ['$eventType', 'checkout_form_started'] }, 1, 0] },
          },
          orderSubmitted: {
            $max: { $cond: [{ $eq: ['$eventType', 'order_submitted'] }, 1, 0] },
          },
        },
      },
      {
        $group: {
          _id: null,
          visitorSessions: {
            $sum: { $cond: [{ $gt: ['$pageViews', 0] }, 1, 0] },
          },
          pageViews: { $sum: '$pageViews' },
          addToCartActions: { $sum: '$addToCartActions' },
          cartSessions: { $sum: '$cartStarted' },
          checkoutFormStarts: { $sum: '$checkoutFormStarted' },
          submittedCheckouts: { $sum: '$orderSubmitted' },
          unsubmittedCheckouts: {
            $sum: {
              $cond: [
                {
                  $and: [
                    { $eq: ['$checkoutFormStarted', 1] },
                    { $eq: ['$orderSubmitted', 0] },
                  ],
                },
                1,
                0,
              ],
            },
          },
        },
      },
      { $project: { _id: 0 } },
    ])
    .toArray();

  return stats ?? EMPTY_STATS;
}

export async function saveAbandonedCheckout(input: {
  visitorId: string;
  customerName: string;
  phone: string;
  gaClientId?: string;
  gaSessionId?: number;
}): Promise<void> {
  const db = await getDb();
  const now = new Date();
  const expiresAt = new Date(
    now.getTime() + STOREFRONT_ANALYTICS_RETENTION_DAYS * 24 * 60 * 60 * 1000
  );

  const collection = db.collection<AbandonedCheckoutRecord>('abandonedCheckouts');
  await Promise.all([
    collection.createIndex({ visitorId: 1 }, { unique: true }),
    collection.createIndex({ expiresAt: 1 }, { expireAfterSeconds: 0 }),
  ]);
  const update = {
    $set: {
      customerName: input.customerName.trim(),
      phone: normalizeBdPhone(input.phone),
      ...(input.gaClientId ? { gaClientId: input.gaClientId } : {}),
      ...(input.gaSessionId ? { gaSessionId: input.gaSessionId } : {}),
      collectedAt: now,
      updatedAt: now,
      expiresAt,
    },
    $unset: { lastOutcome: '', lastContactAt: '' } as const,
  };
  const existing = await collection.updateOne(
    { visitorId: input.visitorId, status: 'active' },
    update
  );
  if (existing.matchedCount > 0) return;

  // A terminal lead must never be reopened by a delayed autosave request.
  const terminal = await collection.findOne({ visitorId: input.visitorId }, { projection: { _id: 1 } });
  if (terminal) return;

  try {
    await collection.insertOne({
      visitorId: input.visitorId,
      customerName: input.customerName.trim(),
      phone: normalizeBdPhone(input.phone),
      ...(input.gaClientId ? { gaClientId: input.gaClientId } : {}),
      ...(input.gaSessionId ? { gaSessionId: input.gaSessionId } : {}),
      status: 'active',
      collectedAt: now,
      createdAt: now,
      updatedAt: now,
      expiresAt,
    });
  } catch (error) {
    if (
      typeof error === 'object' &&
      error !== null &&
      'code' in error &&
      error.code === 11000
    ) {
      await collection.updateOne(
        { visitorId: input.visitorId, status: 'active' },
        update
      );
      return;
    }
    throw error;
  }
}

export async function clearAbandonedCheckoutContact(visitorId: string): Promise<void> {
  const db = await getDb();
  await db.collection<AbandonedCheckoutRecord>('abandonedCheckouts').updateOne(
    { visitorId, status: 'active' },
    {
      $set: {
        updatedAt: new Date(),
        expiresAt: new Date(
          Date.now() + STOREFRONT_ANALYTICS_RETENTION_DAYS * 24 * 60 * 60 * 1000
        ),
      },
      $unset: {
        customerName: '',
        phone: '',
        collectedAt: '',
        gaClientId: '',
        gaSessionId: '',
        lastOutcome: '',
        lastContactAt: '',
      },
    }
  );
}

export async function updateAbandonedCheckoutStatus(
  visitorId: string,
  status: 'submitted' | 'contacted' | 'declined'
): Promise<boolean> {
  const db = await getDb();
  const collection = db.collection<AbandonedCheckoutRecord>('abandonedCheckouts');
  const update = {
    $set: {
      status,
      updatedAt: new Date(),
      expiresAt: new Date(
        Date.now() + STOREFRONT_ANALYTICS_RETENTION_DAYS * 24 * 60 * 60 * 1000
      ),
    },
    $unset: {
      customerName: '',
      phone: '',
      collectedAt: '',
      consentedAt: '',
      gaClientId: '',
      gaSessionId: '',
      lastOutcome: '',
      lastContactAt: '',
    } as const,
  };

  try {
    const result = await collection.updateOne(
      status === 'submitted' ? { visitorId } : { visitorId, status: 'active' },
      update,
      status === 'submitted' ? { upsert: true } : undefined
    );
    return status === 'submitted' || result.matchedCount > 0;
  } catch (error) {
    if (
      typeof error === 'object' &&
      error !== null &&
      'code' in error &&
      error.code === 11000 &&
      status === 'submitted'
    ) {
      await collection.updateOne({ visitorId }, update);
      return true;
    }
    throw error;
  }
}

export async function recordAbandonedCheckoutOutcome(
  visitorId: string,
  outcome: AbandonedCheckoutOutcome
): Promise<boolean> {
  if (outcome === 'declined') {
    return updateAbandonedCheckoutStatus(visitorId, 'declined');
  }

  const db = await getDb();
  const now = new Date();
  const result = await db.collection<AbandonedCheckoutRecord>('abandonedCheckouts').updateOne(
    { visitorId, status: 'active' },
    {
      $set: {
        lastOutcome: outcome,
        lastContactAt: now,
        updatedAt: now,
        expiresAt: new Date(
          now.getTime() + STOREFRONT_ANALYTICS_RETENTION_DAYS * 24 * 60 * 60 * 1000
        ),
      },
    }
  );
  return result.matchedCount > 0;
}

export async function getUncontactedAbandonedCheckouts(): Promise<AbandonedCheckoutContact[]> {
  const db = await getDb();
  const records = await db
    .collection<AbandonedCheckoutRecord>('abandonedCheckouts')
    .find({ status: 'active', expiresAt: { $gt: new Date() } })
    .sort({ updatedAt: -1 })
    .limit(100)
    .project({
      _id: 0,
      visitorId: 1,
      customerName: 1,
      phone: 1,
      collectedAt: 1,
      consentedAt: 1,
      updatedAt: 1,
      lastOutcome: 1,
      lastContactAt: 1,
    })
    .toArray();

  return records.flatMap((record) => {
    if (
      typeof record.customerName !== 'string' ||
      typeof record.phone !== 'string' ||
      !((record.collectedAt ?? record.consentedAt) instanceof Date)
    ) {
      return [];
    }
    const collectedAt = record.collectedAt ?? record.consentedAt!;
    return [
      {
        visitorId: record.visitorId,
        name: record.customerName,
        phone: record.phone,
        collectedAt: collectedAt.toISOString(),
        lastUpdatedAt: record.updatedAt.toISOString(),
        ...(record.lastOutcome ? { lastOutcome: record.lastOutcome } : {}),
        ...(record.lastContactAt ? { lastContactAt: record.lastContactAt.toISOString() } : {}),
      },
    ];
  });
}
