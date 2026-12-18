# `@pactwright/seller` API

Generated from `packages/seller/src/index.ts` by `pnpm docs:api`. Internal modules are not included.

### `answerChallenge`

- Kind: function

Pure: what to answer a challenge body with. Shared by both frameworks and their tests.

### `AutoSettleOptions`

- Kind: interface

_No doc comment._

### `AutoSettleResult`

- Kind: interface

_No doc comment._

### `buildPaymentRequired`

- Kind: function

_No doc comment._

### `calculateRefundAmount`

- Kind: function

Calculates the refund amount in USDC (price - allowedAmount).
Returns "0" if allowedAmount >= price.

### `ChainOptions`

- Kind: interface

_No doc comment._

### `ChainSubmitError`

- Kind: class

_No doc comment._

### `ChallengeAnswer`

- Kind: interface

_No doc comment._

### `challengeHandler`

- Kind: function

Express handler for the seller's challenge endpoint. Mount it with `express.json()` on a POST route.

### `challengeHandlerHono`

- Kind: function

Hono handler for the seller's challenge endpoint.

### `clearRefundedRefs`

- Kind: function

_No doc comment._

### `clearTerminalPacts`

- Kind: function

_No doc comment._

### `CloseMeterResult`

- Kind: interface

_No doc comment._

### `createMeterHook`

- Kind: function

_No doc comment._

### `createProofOfPurchaseHook`

- Kind: function

_No doc comment._

### `createRefundSigner`

- Kind: function

_No doc comment._

### `createSettleHook`

- Kind: function

_No doc comment._

### `DEFAULT_DEADLINES`

- Kind: value

_No doc comment._

### `DEFAULT_DEADLINES_BY_KIND`

- Kind: value

Default deadline lengths per condition kind (ROADMAP V-11, Q6).
Measured from eval benchmark set (deterministic rules < 1ms, model latency p95 ~2.5s):
- verdictLedgers: 120 ledgers (~10 minutes at 5s/ledger) provides a resilient 100x cushion for model response and retry.
- settleLedgers: 720 ledgers (~1 hour at 5s/ledger) provides sufficient time for buyer settlement or dispute before auto-release.

### `defaultDeliveryLedger`

- Kind: value

The ledger `pact()` and `pactHono()` use when given none.

### `DELIVERY_HEADER`

- Kind: value

_No doc comment._

### `DeliveryLedger`

- Kind: interface

Where a seller keeps what it delivered. The default is in memory, which forgets on restart; that is
safe (a forgotten pact answers 404, not "not delivered") but means a buyer's non-delivery claim on a
forgotten pact gets no verdict. Production sellers should give `pact()` a durable ledger.

### `DeliveryRecord`

- Kind: type

_No doc comment._

### `DisputeNotification`

- Kind: interface

_No doc comment._

### `DisputeRefundResult`

- Kind: interface

_No doc comment._

### `EnvelopeSigner`

- Kind: type

Signs a transaction envelope (base64 XDR) and returns the signed envelope.

### `facilitatorFor`

- Kind: function

_No doc comment._

### `handleAutoSettle`

- Kind: function

Handles auto-settle for M2 pacts on an ALLOW verdict (ROADMAP K-07).
Submits the settle action via /pact/submit on the facilitator.

### `handleDisputeRefund`

- Kind: function

_No doc comment._

### `handleM0Refund`

- Kind: function

Handles M0 refund on DENY or partial delivery through the seller's RefundVault (ROADMAP K-07).
Uses payment_ref = pact_id so RefundVault rejects double refunds (AlreadyRefunded).

### `invokeContract`

- Kind: function

_No doc comment._

### `isPactTerminal`

- Kind: function

_No doc comment._

### `KmsSigner`

- Kind: interface

_No doc comment._

### `KmsSignerOptions`

- Kind: interface

_No doc comment._

### `LocalKeypairSigner`

- Kind: class

_No doc comment._

### `M0VerdictNotification`

- Kind: interface

_No doc comment._

### `markPactTerminal`

- Kind: function

_No doc comment._

### `MemoryDeliveryLedger`

- Kind: class

_No doc comment._

### `MeterHook`

- Kind: class

_No doc comment._

### `MeterHookOptions`

- Kind: interface

_No doc comment._

### `NONCE_HEADER`

- Kind: value

The u64 nonce the buyer used in its `pact_id`; required so the seller can derive the id.

### `onSettled`

- Kind: function

_No doc comment._

### `onVerdict`

- Kind: function

_No doc comment._

### `pact`

- Kind: function

_No doc comment._

### `pactHono`

- Kind: function

_No doc comment._

### `PactRouteOptions`

- Kind: interface

_No doc comment._

### `parseDeliveryHeader`

- Kind: function

_No doc comment._

### `PAYMENT_HEADERS`

- Kind: value

x402 v2 request header carrying the payment; `X-PAYMENT` is accepted as the v1 name.

### `PaymentRequired`

- Kind: type

_No doc comment._

### `PaywallOutcome`

- Kind: type

_No doc comment._

### `PaywallRequest`

- Kind: interface

_No doc comment._

### `processPayment`

- Kind: function

Runs the paywall for one request. `isServed` lets the caller refuse a pact that already
received its content (checked before settling, so a repeat isn't charged twice).

### `ProofOfPurchaseEntry`

- Kind: interface

_No doc comment._

### `ProofOfPurchaseHook`

- Kind: class

_No doc comment._

### `ProofOfPurchaseHookOptions`

- Kind: interface

_No doc comment._

### `recordDelivery`

- Kind: function

Records the outcome of a paid request. Never throws into the response path.

### `RefundCall`

- Kind: interface

The `RefundVault.refund` call, as sent on-chain.

### `RefundOptions`

- Kind: interface

_No doc comment._

### `RefundResult`

- Kind: interface

_No doc comment._

### `RefundSigner`

- Kind: interface

_No doc comment._

### `RemoteKmsSigner`

- Kind: class

_No doc comment._

### `resolveDeadlines`

- Kind: function

_No doc comment._

### `ResolvedSellerConfig`

- Kind: type

_No doc comment._

### `resolveKmsSigner`

- Kind: function

Resolves a KmsSigner. When KMS_KEY_ID or remote signer options are present,
the key is fetched/signed remotely with NO secret key loaded from disk.

Strict security rule: Never fall back to a local or random key when KMS is configured.

### `resolveSellerConfig`

- Kind: function

Resolves the seller's configuration from overrides and the environment. Every value that
moves money or signs something is required: there is no default payee, delivery key or
verifier, so a misconfigured seller fails at startup instead of paying a stranger or
signing receipts with a key everyone knows.

### `runStartupChecks`

- Kind: function

_No doc comment._

### `scv`

- Kind: value

_No doc comment._

### `SellerConfig`

- Kind: interface

_No doc comment._

### `SellerConfigError`

- Kind: class

_No doc comment._

### `signDelivery`

- Kind: function

Returns `sha256=<body hash>; sig=<ed25519 base64>`.

### `StartupCheckOptions`

- Kind: interface

_No doc comment._

### `StoredMeterVoucher`

- Kind: interface

_No doc comment._

### `SubmittedCall`

- Kind: interface

_No doc comment._

### `VerdictNotification`

- Kind: interface

_No doc comment._
