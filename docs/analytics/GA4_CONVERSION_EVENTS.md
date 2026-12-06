# GA4 conversion event mapping

FinFlow Track uses the existing GA4 web stream `G-XKQYZKSJ08` on
`https://www.finflowtrack.com`. The following event names match the three
key events configured on the GA4 property as of 2026-11-24:

| GA4 key event        | FinFlow Track definition                                                                                | Emission point                                                                                                                                      |
| -------------------- | ------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| `qualify_lead`       | An authenticated user has selected a paid plan and the Polar checkout session was created successfully. | The shared checkout client, after the server returns a valid Polar checkout URL. Deduplicated locally per account.                                  |
| `close_convert_lead` | A qualified workspace has become a paying customer.                                                     | After the Polar webhook has made the subscription active and the browser can verify its first paid order with `billing_reason=subscription_create`. |
| `purchase`           | A real, positive-value Polar order was paid.                                                            | Billing Settings after the user returns from Polar, the active subscription is confirmed, and the corresponding paid order is available from Polar. |

## Supporting events

- `begin_checkout`: emitted when the Polar checkout URL has been created successfully. Includes the displayed plan value, currency, and one subscription item.
- `onboarding_completed`: emitted separately for successful free or paid workspace setup; free signups are not automatically counted as qualified sales leads.
- `auth_started` / `auth_completed`: sign-in and account creation flow.
- `invoice_created` / `expense_created`: successful creation of first-party accounting records.
- `first_value_action_completed`: the first invoice or expense recorded for a company.

## Editorial content attribution

- `article_cta_click`: emitted when a reader clicks an article link to an internal signup, authentication, pricing, or features page. It includes the article slug, target path, and visible link text.
- A recent article source is kept in the current browser tab's session storage for up to seven days. It is a non-personal article slug only; no email, name, account ID, or financial information is stored in the attribution value.
- `sign_up`: when a genuinely new email or Google account is confirmed by the existing signup checks, the event includes `content_origin_slug` if the visitor reached signup from a tracked article CTA in that tab.
- `first_value_action_completed`: remains the activation milestone emitted after the first successfully persisted invoice or expense for a company. It does not include a company identifier or financial-record details.

For reporting, an authorized GA4 administrator should register these event-scoped custom dimensions in **Admin → Custom definitions**:

| Display name        | Event parameter       |
| ------------------- | --------------------- |
| Article slug        | `article_slug`        |
| Content origin slug | `content_origin_slug` |
| Target path         | `target_path`         |

Mark `sign_up` and `first_value_action_completed` as key events if these are the agreed acquisition and activation KPIs. Keep `qualify_lead`, `close_convert_lead`, and `purchase` separate as paid-conversion milestones. These GA4 property settings require an administrator; application code cannot register custom dimensions or change key-event configuration.

## Purchase payload rules

The Polar order ID is sent as GA4's `transaction_id` for deduplication.
Order amounts are provided by Polar in cents and are converted to major currency
units. `value` is based on `net_amount` (after discounts, before tax), while
`tax` is passed separately. A purchase is rejected unless the provider marks
the order paid, the order belongs to the active subscription, it falls after
the browser's checkout marker, and the order has a valid currency and positive
net amount.

The browser-local checkout marker contains only a timestamp. Deduplication
keys are stored locally and are not sent to GA4. This prevents repeats in one
browser profile, but clearing storage or using another device can allow a
lifecycle event to fire again; GA4's purchase `transaction_id` remains the
transaction-level deduplication key. Event payloads must not include names,
email addresses, company names, account IDs, customer IDs, or financial-record
details.

## Current limitation

The purchase/lead-conversion handoff is verified on the Polar checkout return
page, with a short refresh window for the Polar webhook. If a customer closes
the browser before returning, the client may not emit that order. This
implementation also does not guarantee that every automatic renewal is sent
to GA4. Complete server-side renewal reporting would require a consent-aware
GA4 Measurement Protocol implementation with a stored GA client identifier
and a server-side API secret; neither should be added to client-side code.

## Validation

The pure Polar attribution helpers are covered by
`src/lib/polar-analytics-attribution.test.ts`. The full repository CI checks
formatting, lint, tests, production build, TypeScript, and dependency audit.
After deployment, confirm new events in GA4 DebugView or Realtime; do not use a
test payment on the live billing provider merely to generate analytics data.
