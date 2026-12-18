# @pactwright-kit/cli

Command-line client for Pactwright. Every command works offline unless it explicitly reads the chain or a URL.

## Commands

### `pactwright verify <envelope-ref | path-to-envelope.json>`

Verify a signed verdict envelope offline.

Flags:

- `--help`, `-h` — show help.

Exit codes: `0` verified, `1` verification failed, `2` usage error.

### `pactwright envelope <reference | https-url | file>`

Load a verdict envelope and print the result of every check.

Flags:

- `--expect-verifier <G… | hex>` — fail unless this key signed the envelope.
- `--expect-pact <pact id>` — fail unless the envelope is about this pact.
- `--help`, `-h` — show help.

Exit codes: `0` every check passed, `1` a check failed or the envelope could not be loaded, `2` bad usage.

### `pactwright pact <pact-id>`

Display terms, receipt, or certificate for a pact. A failed read reports `State: unknown` and exits `1`.

### `pactwright agent-create`

Create and fund an agent keypair with testnet USDC.

### `pactwright agent-topup`

Top up an existing agent keypair from a sponsor account.

### `pactwright demo`

Buy once from a pact-protected seller on testnet and check the receipt.

### `pactwright amounts <to-stroops <decimal> | from-stroops <int>>`

Convert USDC amounts exactly through `core/amounts.ts`: `to-stroops 1.25` prints `12500000`. More than 7 decimals, scientific notation and non-integers exit `1`.

### `pactwright dispute --pact-id <id> --milestone dispute-<n> --evidence-file <file>`

Submit a post-delivery dispute to the verifier (`POST /v1/verdicts`). Options: `--delivery-receipt <receipt>`, `--verifier-url <url>` (or `VERIFIER_URL`), `--json`. The evidence file is JSON `{ "terms": ..., "evidence": [...] }`. An invalid milestone or any 4xx/5xx answer exits `1`.

### `pactwright pact-watch <pact-id>`

Poll the pact in Studio every `--interval-ms` (default 2000) for up to `--timeout-ms` (default 60000) and log each state change (`--json` prints NDJSON). Exits `0` on `Settled` or `Released`, `1` on timeout or after `--max-errors` (default 3) consecutive failed reads.

### `pactwright config-check <file> --profile seller|verifier|agent`

Validate a `.env` file offline: required keys, Stellar key formats, URLs and network consistency (a testnet RPC with `STELLAR_NETWORK=pubnet` is an error). Values are never printed. Exits `1` when any problem is found.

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
