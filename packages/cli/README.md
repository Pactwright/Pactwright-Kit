# @pactwright-kit/cli

Command-line client for Pactwright. Every command works offline unless it explicitly reads the chain or a URL.

## Commands

### `pactwright verify <envelope-ref | path-to-envelope.json>`

Verify a signed verdict envelope offline.

Flags:

- `--help`, `-h` — show help.

Exit codes: `0` verified, `1` verification failed, `2` usage error.

### `pactwright envelope <reference | sha256 | https-url | file>`

Load a verdict envelope from a 64-hex hash (`GET <VERIFIER_URL>/v1/envelopes/:sha256`), anchor reference, URL, or file and print the result of every check.

Flags:

- `--verifier-url <url>` — override `VERIFIER_URL` when fetching by `<sha256>`.
- `--expect-verifier <G… | hex>` — fail unless this key signed the envelope.
- `--expect-pact <pact id>` — fail unless the envelope is about this pact.
- `--json` — print a single JSON object to stdout.
- `--help`, `-h` — show help.

Exit codes: `0` every check passed, `1` a check failed or the envelope could not be loaded, `2` bad usage or hash mismatch on `<sha256>`.

### `pactwright delivery-verify --pact-id <id> --delivery-key <key> --signature <sig> --body <file>`

Verify an `X-Pactwright-Delivery` ed25519 signature against the exact raw bytes of a saved response body.

Flags:

- `--pact-id <64-hex>` — pact identifier.
- `--delivery-key <64-hex | G…>` — seller ed25519 delivery public key.
- `--signature <base64 | hex | header>` — ed25519 signature or full `X-Pactwright-Delivery` header.
- `--body <file>` — path to saved response body (read as raw bytes).
- `--json` — print a single JSON object to stdout.
- `--help`, `-h` — show help.

Exit codes: `0` valid signature, `1` verification failed or unreadable file, `2` bad usage.

### `pactwright sellers [query]`

Query Bazaar discovery and filter sellers by payment mode, maximum price, or verifier.

Flags:

- `--mode <M0|M2|exact-refund|escrow|metered>` — filter by payment mode.
- `--max-amount <usdc>` — maximum price in decimal USDC.
- `--verifier <64-hex | G…>` — filter by verifier public key.
- `--bazaar-url <url>` — override `BAZAAR_URL`.
- `--json` — print a single JSON object to stdout.
- `--help`, `-h` — show help.

Exit codes: `0` success (including empty results), `1` discovery endpoint error, `2` bad usage.

### `pactwright meter-inspect <file>`

Inspect a JSON array or NDJSON stream of cumulative `UsageVoucher` entries for signatures, monotonicity, and cap compliance.

Flags:

- `--unit-price <usdc>` — price per unit in decimal USDC.
- `--cap <usdc>` — maximum escrow cap in decimal USDC.
- `--meter-key <64-hex | G…>` — meter signer ed25519 public key.
- `--json` — print a single JSON object to stdout.
- `--help`, `-h` — show help.

Exit codes: `0` all vouchers valid and within cap, `1` invalid/non-monotonic vouchers or unreadable file, `2` voucher exceeds cap or bad usage.

### `pactwright pact <pact-id>`

Display terms, receipt, or certificate for a pact. A failed read reports `State: unknown` and exits `1`.

### `pactwright agent-create`

Create and fund an agent keypair with testnet USDC.

### `pactwright agent-topup`

Top up an existing agent keypair from a sponsor account.

### `pactwright demo`

Buy once from a pact-protected seller on testnet and check the receipt.

### `pactwright canary`

Buy, publish evidence, get a verdict and report it to Studio.

## Global options

- `--help`, `-h` — show help.
- `--version`, `-v` — print the version.

## Exit codes

| Code | Meaning |
|---|---|
| `0` | Command completed successfully |
| `1` | Command failed |
| `2` | Usage error or unknown command |

## Environment variables

- `VERIFIER_URL` — verifier base URL used by `verify` when no local file is given.
- `STUDIO_URL` — Studio base URL used by `pact` and `canary`.
- `STELLAR_RPC_URL` — Soroban RPC endpoint for on-chain reads.
- `PACT_CONTRACT_ID` — pact contract used for on-chain reads.
- `STELLAR_NETWORK` — `testnet` or `pubnet`.

## Examples

```sh
pactwright envelope "verdict-v1 sha256=<64 hex> uri=https://verifier.example/v1/envelopes/<64 hex>"
pactwright verify envelope.json
pactwright pact <pact-id>
pactwright --version
```
