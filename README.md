This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Realtime updates on Vercel

Realtime connections use a WebSocket endpoint in the Next.js API routes, so a separate
Node.js server is not required. Enable Fluid Compute for the Vercel project, connect an Upstash
Redis database, and make sure its `REDIS_URL` environment variable is available in every
environment where the app runs. Redis Streams deliver updates between function instances.

Set `REALTIME_TOKEN_SECRET` in Vercel to a private random value of at least 32 characters.
Generate one with `openssl rand -base64 48`. Do not expose it with a `NEXT_PUBLIC_` prefix.

Admin sessions, verified order lookups, and storefront clients receive short-lived WebSocket
tokens with access restricted to their respective update channels. Connections reconnect
automatically because Vercel closes WebSockets when their function reaches its maximum
duration.

To test WebSocket upgrades locally, use `vercel dev` and configure `REDIS_URL` and
`REALTIME_TOKEN_SECRET`; plain `next dev` does not emulate Vercel's WebSocket upgrade runtime.
A Vercel preview deployment with Upstash configured is the best way to verify cross-instance
delivery.

## Anonymous storefront metrics

The admin dashboard reports visitor sessions, page views, add-to-cart actions, checkout form
starts, and checkout sessions without an order submission for the last 30 days. These metrics
use a random, tab-scoped identifier stored in `sessionStorage`; analytics records contain only
that identifier, an event type, timestamps, and a random event ID. The tracking endpoint does
not accept form values, names, phone numbers, email addresses, or page URLs. Records expire
after 30 days. “Unsubmitted” is an anonymous session count, not an identifiable abandoned-order
list, and does not include orders placed through external channels.

Google Analytics 4 is optional and is enabled with `NEXT_PUBLIC_GA_MEASUREMENT_ID`. When enabled,
the storefront sends GA4 usage events and saves the pseudonymous GA client/session IDs with a
submitted order (or its matching incomplete-checkout follow-up) so an admin-confirmed order can
send a GA4 `purchase` event. Configure the server-only `GA4_API_SECRET` as well to send that
purchase through the Measurement Protocol. The GA4 purchase payload contains order items and
value, not customer name, phone, address, or email. The GA identifiers are removed from the order
after a successful purchase send. These GA4 records are separate from the 30-day anonymous
dashboard metric records.

The checkout clearly discloses that if a customer does not submit an order, their valid name and
Bangladesh phone number may be retained to follow up about that incomplete checkout by phone or
WhatsApp. No separate checkbox is used. The follow-up record does not store the delivery address,
email, or order note. The admin dashboard lists active follow-ups; submitting an order or marking
a follow-up complete removes the name and phone from the record. Otherwise, follow-up details
expire after 30 days. The checkout notice and footer link to the bilingual `/privacy` policy.

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
