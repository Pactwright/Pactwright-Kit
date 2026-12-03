# @pactwright/seller

Protect an x402 endpoint with one middleware call. ARCHITECTURE §6.3.

Planned dependency: `@accensa/sdk` (`createSettleHook`) — not yet on npm (ROADMAP F-14).

## When the facilitator fails

The paywall answers every facilitator failure itself; your handler never runs and nothing is served:

| What happened | Answer |
|---|---|
| The facilitator judged the payment invalid, or refused the settlement (4xx with a reason) | `402` with that reason |
| The facilitator refused *your* credentials (401/403): check `FACILITATOR_API_KEY` | `502 {"error":"payment_not_processed","charged":false}` |
| The facilitator could not be reached during verify | `502 {"error":"payment_not_processed","charged":false}` |
| The facilitator could not be reached during settle | `502 {"error":"settlement_unconfirmed","charged":"unknown"}`; the buyer can retry with the same payment, which settles at most once |
