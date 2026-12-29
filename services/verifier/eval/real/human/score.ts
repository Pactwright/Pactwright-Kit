/** Compares the verifier's verdicts with the decisions people made (ROADMAP V-79). */
import type { CaseResult } from "../run.ts";

/** Fixed before the first run: more wrong decisions than this and the verifier isn't ready to judge. */
export const MAX_WRONG = 3;

export interface Rate {
  wrong: number;
  total: number;
  rate: number;
  /** One-sided 95% upper bound (Clopper-Pearson). */
  upper95: number;
}

export interface HumanScore {
  /** Accepted by a person, denied by the verifier. */
  goodRefused: Rate;
  /** Refused by a person, paid by the verifier, in full or in part. */
  badAccepted: Rate;
  /** Accepted by a person, paid less than the full amount. */
  partialDiffers: Rate;
  /** `goodRefused` and `badAccepted` together. */
  wrongDecision: Rate;
  /** The model refused or failed, so there is no verdict. Left out of every rate above. */
  noVerdict: string[];
  ready: boolean;
}

/** Largest error rate that would still produce `k` or fewer errors in `n` with 5% probability. */
export function upper95(k: number, n: number): number {
  if (n === 0 || k >= n) return 1;
  const atMostK = (p: number) => {
    let term = (1 - p) ** n;
    let sum = term;
    for (let i = 1; i <= k; i++) {
      term *= ((n - i + 1) / i) * (p / (1 - p));
      sum += term;
    }
    return sum;
  };
  let low = k / n;
  let high = 1 - 1e-9;
  for (let i = 0; i < 60; i++) {
    const mid = (low + high) / 2;
    if (atMostK(mid) > 0.05) low = mid;
    else high = mid;
  }
  return high;
}

function rate(wrong: number, total: number): Rate {
  return { wrong, total, rate: total ? wrong / total : 0, upper95: upper95(wrong, total) };
}

export function score(results: readonly CaseResult[]): HumanScore {
  const decided = results.filter((r) => r.got.verdict === "ALLOW" || r.got.verdict === "DENY");
  const accepted = decided.filter((r) => r.expected.verdict === "ALLOW");
  const refused = decided.filter((r) => r.expected.verdict === "DENY");
  const goodRefused = accepted.filter((r) => r.got.verdict === "DENY").length;
  const badAccepted = refused.filter((r) => r.got.verdict === "ALLOW").length;
  const partial = accepted.filter((r) => r.got.verdict === "ALLOW" && r.got.amountStroops !== r.expected.amountStroops).length;
  const noVerdict = results.filter((r) => !decided.includes(r)).map((r) => r.id);
  return {
    goodRefused: rate(goodRefused, accepted.length),
    badAccepted: rate(badAccepted, refused.length),
    partialDiffers: rate(partial, accepted.length),
    wrongDecision: rate(goodRefused + badAccepted, decided.length),
    noVerdict,
    ready: noVerdict.length === 0 && goodRefused + badAccepted <= MAX_WRONG,
  };
}
