# Go live: accounts, bookstore, and payments

The Next.js site keeps working with no environment variables. New pages are reachable by URL immediately. The existing navigation gains Store and Account links only when `NEXT_PUBLIC_STORE_ENABLED=true`.

Cloud Functions are deploy-ready and are not deployed from this change. Firebase project `aj-ghost` is on the Spark plan. Functions need the Blaze plan before `firebase deploy --only functions` will succeed.

## 1. Environment variables (Vercel and local)

Set these in the Vercel project for Production, Preview, and Development. Locally, copy `.env.example` to `.env.local`.

| Name | Where it is used | Where to get it |
| --- | --- | --- |
| `NEXT_PUBLIC_STORE_ENABLED` | Existing nav only. Must be the string `true` to show Store and Account. Leave unset until launch. | You choose when the links should appear. |
| `NEXT_PUBLIC_FIREBASE_API_KEY` | Browser Firebase config | Firebase console → Project settings → Your apps → Web app. Value is already in `.env.example`. |
| `NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN` | Browser Firebase config | Same. `aj-ghost.firebaseapp.com` |
| `NEXT_PUBLIC_FIREBASE_PROJECT_ID` | Browser Firebase config | `aj-ghost` |
| `NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET` | Browser Firebase config | `aj-ghost.firebasestorage.app` |
| `NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID` | Browser Firebase config | `368038947804` |
| `NEXT_PUBLIC_FIREBASE_APP_ID` | Browser Firebase config | `1:368038947804:web:e491d0f295c21754bdfd19` |
| `NEXT_PUBLIC_SITE_URL` | Existing site URL helper. Optional. | `https://www.ajghost.com` |

Stripe and PayPal secrets are **not** Vercel environment variables. The browser never sees them. Missing Firebase keys do not break the homepage. The new routes render in preview mode and do not call Firebase, Stripe, or PayPal.

Redeploy the Vercel project after changing any `NEXT_PUBLIC_*` variable. Next.js inlines those values at build time.

## 2. Firebase secrets and params

Create the secrets before the first functions deploy. From the repo root, with the Firebase CLI logged in:

```bash
npx -y firebase-tools@latest functions:secrets:set STRIPE_SECRET_KEY
npx -y firebase-tools@latest functions:secrets:set STRIPE_WEBHOOK_SECRET
npx -y firebase-tools@latest functions:secrets:set PAYPAL_CLIENT_ID
npx -y firebase-tools@latest functions:secrets:set PAYPAL_CLIENT_SECRET
npx -y firebase-tools@latest functions:secrets:set PAYPAL_WEBHOOK_ID
```

| Secret or param | Where to get it |
| --- | --- |
| `STRIPE_SECRET_KEY` | Stripe Dashboard → Developers → API keys → Secret key. Use the test key until launch. |
| `STRIPE_WEBHOOK_SECRET` | Stripe Dashboard → Developers → Webhooks → the endpoint signing secret (`whsec_...`). Created after the endpoint exists, so deploy functions first, add the endpoint, set this secret, then redeploy `stripeWebhook`. |
| `PAYPAL_CLIENT_ID` | PayPal Developer Dashboard → Apps & Credentials → the app's Client ID. Use Sandbox first. |
| `PAYPAL_CLIENT_SECRET` | Same app's Secret. |
| `PAYPAL_WEBHOOK_ID` | PayPal Developer Dashboard → the app → Webhooks → Webhook ID. Created after the endpoint exists. |
| `PAYPAL_ENV` | Param, not a secret. `sandbox` or `live`. Default in code is `sandbox`. Copy `functions/.env.example` to `functions/.env` before deploy. |

`PAYPAL_ENV=live` and the live PayPal credentials are the production switch. Stripe live keys are the Stripe switch. Do both on the same day you want real charges, and only after a direct-sale book exists. None of the three current books call checkout.

## 3. Enable Blaze and deploy

1. Firebase console → project `aj-ghost` → Upgrade to the Blaze (pay as you go) plan. Spark cannot deploy Cloud Functions.
2. Confirm `.firebaserc` points at `aj-ghost`.
3. Deploy rules, indexes, and functions:

```bash
npx -y firebase-tools@latest deploy --only firestore:rules,firestore:indexes,functions
```

Functions region is `us-central1`. Node 22.

Webhook URLs to register:

- Stripe: `https://us-central1-aj-ghost.cloudfunctions.net/stripeWebhook`
  - Events: `checkout.session.completed`, `checkout.session.async_payment_succeeded`, `checkout.session.expired`
- PayPal: `https://us-central1-aj-ghost.cloudfunctions.net/paypalWebhook`
  - Event: `PAYMENT.CAPTURE.COMPLETED`

Add `localhost` to Authentication → Settings → Authorized domains before testing email-link or Google sign-in locally. Production domains already authorized: `ajghost.com`, `www.ajghost.com`, `aj-ghost-sooty.vercel.app`. Branch preview hosts are separate domains. Add a preview host only if you need Google or email-link sign-in on that host.

Auth providers are already enabled (email/password, email link, Google, anonymous). `firebase.json` does not redeploy Auth, so a functions deploy will not change those providers.

## 4. Seed the catalog

The seed writes the three real books. It does not write the direct-sale demo. HUNTED is active and free. Fractured Ground is active and links to Amazon. Digital Ascent is active, with `releaseDate` of `2026-12-15T05:00:00.000Z` (midnight at the start of 15 December 2026 in America/New_York).

```bash
export GOOGLE_APPLICATION_CREDENTIALS=/absolute/path/to-service-account.json
npm --prefix functions run seed
```

Create the service account in Firebase console → Project settings → Service accounts. Do not commit the JSON file.

`DIGITAL_ASCENT_RETAILER_URL` is null. The repo has no retailer buy URL for Digital Ascent. The homepage links a BookSprout advance-copy page, and that URL is not used as Buy. After release, the Buy button stays disabled until `retailerUrl` is set on `books/digital-ascent`. Paste the real retailer URL in Firestore. Do not invent one.

Paid delivery links for a future direct-sale book go in `bookPrivate/{bookId}` as `bookfunnelUrl` (`https://...`). Do not put that URL on the public `books` document. The free HUNTED BookFunnel link is public on purpose and is stored on `books/hunted`.

Direct-sale books need `offer: "direct"`, `active: true`, `sample: false`, an integer `priceCents` greater than 0, and a three-letter `currency`. Checkout refuses every other offer, including the three current books.

## 5. Flip the store flag

1. Confirm the homepage still matches production with the flag unset.
2. Set `NEXT_PUBLIC_STORE_ENABLED=true` on Vercel.
3. Redeploy so the nav links appear.
4. Walk `/store/`, `/store/digital-ascent/`, `/account/sign-in/`, and a guest sign-in.

## 6. What each new URL does before keys exist

Every URL below renders without Firebase, Stripe, or PayPal. Preview mode labels the sample states and does not save, send, or charge.

- `/store/`
- `/store/hunted/`
- `/store/fractured-ground/`
- `/store/digital-ascent/`
- `/store/demo-direct-sale/`
- `/store/cart/?demo=1`
- `/store/checkout/?demo=1`
- `/store/checkout/success/`
- `/store/checkout/cancel/`
- `/account/sign-in/`
- `/account/sign-up/`
- `/account/finish-sign-in/`
- `/account/`
- `/account/orders/`

Add `?view=empty` or `?view=error` on those paths in preview mode to see the empty and error states.

## 7. Security rules (review before relying on them)

Rules in `firestore.rules` are a prototype:

- Anyone can read a book whose `active` field is true. Inactive documents stay hidden.
- A signed-in reader can read and write only `users/{their uid}`, with a fixed field list, email taken from the auth token, and no role field.
- That reader can create `users/{uid}/library/hunted` only, for the free download.
- That reader can read `orders` whose `uid` is their own. Clients cannot create, edit, or mark an order paid.
- Waitlist creates and email edits are allowed only for the signed-in reader, only for an active book whose `releaseDate` is still in the future.
- `bookPrivate` is denied to clients. Cloud Functions use the admin SDK, which bypasses rules.

Prices charged by Stripe or PayPal are read from `books/{id}.priceCents` inside Cloud Functions. The client cannot send a price.
