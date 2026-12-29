/**
 * Runs the human-decided jobs through the full pipeline, advice only: throwaway keys, nothing is
 * submitted on-chain and no money moves (ROADMAP V-79). The model calls cost money.
 *
 *   node services/verifier/eval/real/human/run.ts --dry-run        # fetch, check and size the jobs
 *   VERIFIER_PROVIDER=… VERIFIER_MODEL=… VERIFIER_LLM_API_KEY=… [LLM_BASE_URL=…] \
 *     node services/verifier/eval/real/human/run.ts --out report.json
 */
import { writeFileSync } from "node:fs";
import { ProviderNeutralLLMAdapter } from "../../../src/models/llm.ts";
import type { RealCase } from "../cases.ts";
import { runRealModelEval, type CaseResult } from "../run.ts";
import { loadHumanCases } from "./cases.ts";
import { score, type Rate } from "./score.ts";

const env = (name: string) => process.env[name]?.trim() || undefined;
const cases = await loadHumanCases();
const chars = cases.reduce((n, c) => n + (c.source?.length ?? 0) + c.delivered.length, 0);
console.log(`${cases.length} jobs fetched and checked, ${chars} characters of evidence`);

if (!process.argv.includes("--dry-run")) {
  const provider = env("VERIFIER_PROVIDER");
  const modelId = env("VERIFIER_MODEL");
  const apiKey = env("VERIFIER_LLM_API_KEY");
  if (!provider || !modelId || !apiKey) throw new Error("set VERIFIER_PROVIDER, VERIFIER_MODEL and VERIFIER_LLM_API_KEY");
  const effort = env("VERIFIER_EFFORT");
  const baseUrl = env("LLM_BASE_URL");
  const adapter = new ProviderNeutralLLMAdapter({ provider, modelId, apiKey, ...(effort ? { effort } : {}), ...(baseUrl ? { baseUrl } : {}) });

  // One job at a time with a pause: four at once hit the provider's rate limit (HTTP 429).
  const lanes = Math.max(1, Number(env("EVAL_LANES") ?? 1));
  process.env.EVAL_CASE_DELAY_MS ??= "10000";
  const shards = Array.from({ length: lanes }, (_, lane) => cases.filter((_, i) => i % lanes === lane));
  const meta = { provider, model: modelId, ...(effort ? { effort } : {}) };
  const reports = await Promise.all(shards.map((shard: RealCase[]) => runRealModelEval(adapter, meta, shard)));
  const byId = new Map(reports.flatMap((r) => r.cases).map((r): [string, CaseResult] => [r.id, r]));
  const results = cases.map((c) => byId.get(c.id)!);
  const result = score(results);

  const show = (name: string, r: Rate) =>
    console.log(`${name}: ${r.wrong}/${r.total} (${(r.rate * 100).toFixed(1)}%), 95% upper bound ${(r.upper95 * 100).toFixed(1)}%`);
  for (const r of results.filter((x) => !x.pass)) {
    console.log(`DIFFERS ${r.id}: person ${r.expected.verdict}, verifier ${r.got.verdict} ${r.got.amountStroops ?? ""} ${r.error ?? JSON.stringify(r.reading)}`);
  }
  show("good work refused", result.goodRefused);
  show("bad work accepted", result.badAccepted);
  show("partial amount differs", result.partialDiffers);
  show("wrong decisions", result.wrongDecision);
  console.log(`no verdict: ${result.noVerdict.length}`);
  console.log(result.ready ? "within the stop rule" : "NOT READY to decide over money");
  const out = process.argv.indexOf("--out");
  if (out > 0) writeFileSync(process.argv[out + 1]!, `${JSON.stringify({ date: new Date().toISOString(), ...meta, score: result, cases: results }, null, 2)}\n`);
}
