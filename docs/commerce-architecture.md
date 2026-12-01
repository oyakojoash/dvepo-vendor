# Commerce architecture notes

## Merchant subscriptions

The authenticated `/subscription` page and `/api/merchant/subscription` service
are the merchant plan source of truth. The legacy `/monetization` route redirects
there. Subscription initiation does not confirm payment or activate a paid plan;
the backend's verified-payment flow remains authoritative.

## Orders and commission accounting

The vendor portal currently reads orders from `/api/merchant/orders`. This
frontend checkout does not have access to the backend order model, checkout
service, or a verified response fixture. Do not infer merchant-group selection,
order totals, refunds, or affiliate attribution from UI mock data. Before
changing the order mapper, agree the API response contract with the backend and
preserve its order-time financial values for display.

Subscription commission belongs in backend checkout/order accounting. The
backend must use the applicable subscription rate at the defined order-time
event, persist that rate and resulting merchant commission on the order, and
leave historical order records unchanged when a plan changes. The vendor UI
must display those persisted values rather than calculate a substitute rate.
Affiliate commissions and payouts remain a separate accounting flow; do not
deduct affiliate commission again as merchant subscription commission.

The current backend audit reports that subscription commission rates are stored
but not applied to checkout orders, and the vendor API does not provide verified
financial summaries, commission breakdowns, or affiliate payout reporting.
Until those contracts exist, the portal must not present calculated sales,
earnings, or commission figures as authoritative.

## Stories and Trending discovery

Stories are intended to grow into social-commerce discovery: merchant product
stories, product links, feeds, and later sponsored stories and performance
reporting. The existing merchant Story flow remains separate from billing.

Trending is intended to become product and content discovery, with engagement
signals, product links, and later sponsored placements and campaign reporting.
This checkout has no standalone Trending route or service; the old monetization
demo's placement selector was not a production discovery feature.

Future Stories or Trending advertising needs its own campaign records, pricing,
billing, and reporting architecture. Keep those systems independent from
merchant subscription fees and commission rates. No advertising purchases or
charges are implemented here.
