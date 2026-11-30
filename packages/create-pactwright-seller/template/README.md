# {{name}}

A seller endpoint protected by a [Pactwright](https://github.com/Pactwright) pact: `GET {{route}}` for
{{price}} USDC, in {{mode}} mode, on Stellar testnet.

{{installNote}}

## Run it

```bash
{{install}}
cp .env.example .env        # then fill in SELLER_ADDRESS and SELLER_DELIVERY_KEY
node --env-file=.env src/index.ts
```

Check it is up, then see the terms a buyer gets:

```bash
curl http://localhost:4000/health
curl -i "http://localhost:4000{{route}}?to=pt"     # 402 Payment Required, with the pact terms
```

## What to change

- `src/settings.ts`: the route, the price and the mode.
- `condition()` in `src/index.ts`: what "delivered correctly" means. It is frozen into the pact before the
  buyer pays, and the verifier judges your delivery against it.
- `deliver()` in `src/index.ts`: what you actually sell.

## Before you take a payment

- `SELLER_ADDRESS` needs a USDC trustline, or payments to it fail.
- `SELLER_DELIVERY_KEY` signs your delivery receipts. Generate one and never commit it:
  `node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"`
- {{modeNote}}
- This is testnet. The contract is not audited; do not point it at real funds.
