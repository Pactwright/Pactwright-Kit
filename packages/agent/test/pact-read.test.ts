/** K-26: the buyer's view of the contract's release rule (strict deadlines, as on-chain; XC-18). */
import { describe, expect, it } from "vitest";
import { readPact, releaseNow, type RawPact } from "../src/pact-read.ts";

const base: RawPact = {
  state: 1, buyer: "GA", seller: "GB", cap: 10_000_000n, allowedAmount: 0n, paidToSeller: 0n, returnedToBuyer: 0n,
  openedLedger: 100, verdictDeadline: 200, settleDeadline: 500, silence: 1, metered: false, verdictRecorded: false,
};

describe("releaseNow", () => {
  it.each([
    ["denied, before any deadline", { state: 3 }, 150, true],
    ["funded, silence refund, at the verdict deadline (strict)", {}, 200, false],
    ["funded, silence refund, one past the verdict deadline", {}, 201, true],
    ["funded, silence pay, past the verdict deadline", { silence: 2 }, 300, false],
    ["funded, metered, past the verdict deadline", { metered: true }, 300, false],
    ["allowed, at the settle deadline", { state: 2 }, 500, false],
    ["allowed, past the settle deadline", { state: 2 }, 501, true],
    ["funded, silence pay, past the settle deadline", { silence: 2 }, 501, true],
    ["settled", { state: 4 }, 9999, false],
    ["released", { state: 5 }, 9999, false],
  ] as const)("%s", (_name, patch, ledger, now) => {
    expect(releaseNow({ ...base, ...patch }, ledger).now).toBe(now);
  });
});

describe("readPact", () => {
  it("refuses a malformed id without reading the chain", async () => {
    const reader = { getPact: () => Promise.reject(new Error("should not be called")), latestLedger: () => Promise.reject(new Error("no")) };
    expect(await readPact(reader, "xyz")).toMatchObject({ found: false });
  });

  it("throws on a state the contract does not define, instead of guessing", async () => {
    await expect(readPact({ getPact: async () => ({ ...base, state: 9 }), latestLedger: async () => 1 }, "aa".repeat(32))).rejects.toThrow(/unknown state 9/);
  });

  it("converts amounts to decimal USDC", async () => {
    const s = await readPact({ getPact: async () => ({ ...base, state: 4, paidToSeller: 7_500_000n, returnedToBuyer: 2_500_000n }), latestLedger: async () => 600 }, "AA".repeat(32));
    expect(s).toMatchObject({ found: true, pactId: "aa".repeat(32), state: "settled", paidToSeller: "0.75", returnedToBuyer: "0.25" });
  });
});
