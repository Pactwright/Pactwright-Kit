import { describe, expect, it } from "vitest";
import { runRealModelEval } from "../eval/real/run.ts";
import { HUMAN_JOBS, paginate, splitPages, toCase, type HumanJob } from "../eval/real/human/cases.ts";
import { score, upper95 } from "../eval/real/human/score.ts";
import type { ModelAdapter } from "../src/models/types.ts";

const LICENCES = ["MIT", "Apache-2.0", "CC-BY-4.0", "CC0-1.0"];
const DOC = "Intro\n\n## One\n```md\n## not a page\n```\n\n## Two\ntext\n";

const adapter = (reading: Record<string, unknown>): ModelAdapter => ({
  name: "fixed",
  read: async (schema) => ({ output: schema.parse(reading) as never, modelId: "fixed", rawSha256: "0".repeat(64) }),
});
const job = (decision: HumanJob["decision"], id: string): HumanJob => ({
  ...HUMAN_JOBS[0]!, id, decision, deliveredPages: 3,
  condition: { kind: "document.translation", lang: "es", minPages: 3, maxUntranslatedSegments: 0 },
});
const reading = { detectedLanguage: "es", pageCount: 3, isTranslationOfSource: true, untranslatedSegments: 0, notes: "" };

describe("human-decided jobs", () => {
  it("has enough jobs, each with a licence, a person and pinned files", () => {
    expect(HUMAN_JOBS.length).toBeGreaterThanOrEqual(60);
    expect(HUMAN_JOBS.filter((j) => j.decision === "refused").length).toBeGreaterThanOrEqual(10);
    expect(new Set(HUMAN_JOBS.map((j) => j.id)).size).toBe(HUMAN_JOBS.length);
    for (const j of HUMAN_JOBS) {
      expect(LICENCES).toContain(j.licence);
      expect(j.decidedBy).toBeTruthy();
      if (j.decision === "refused") expect(j.reason).toBeTruthy();
      for (const f of [j.source, j.delivered]) {
        expect(f.commit).toMatch(/^[0-9a-f]{40}$/);
        expect(f.sha256).toMatch(/^[0-9a-f]{64}$/);
      }
    }
  });

  it("splits pages at headings, not inside code, and keeps the text", () => {
    expect(splitPages(DOC)).toHaveLength(3);
    expect(splitPages(DOC).join("\n")).toBe(DOC);
    expect(paginate(DOC)).toContain("=== Page 3 ===\n## Two");
  });

  it("scores refused good work, accepted bad work and partial amounts through the pipeline", async () => {
    const run = async (r: Record<string, unknown>) =>
      score((await runRealModelEval(adapter(r), { provider: "p", model: "m" }, [toCase(job("accepted", "a"), DOC, DOC), toCase(job("refused", "b"), DOC, DOC)])).cases);
    expect(await run(reading)).toMatchObject({ goodRefused: { wrong: 0, total: 1 }, badAccepted: { wrong: 1, total: 1 }, partialDiffers: { wrong: 0 } });
    expect(await run({ ...reading, untranslatedSegments: 1 })).toMatchObject({ goodRefused: { wrong: 1 }, badAccepted: { wrong: 0 } });
    expect(await run({ ...reading, pageCount: 2 })).toMatchObject({ goodRefused: { wrong: 0 }, partialDiffers: { wrong: 1 } });
  });

  it("is not ready when a job has no verdict", async () => {
    const refusing: ModelAdapter = { name: "refusing", read: async () => "refusal" };
    const r = await runRealModelEval(refusing, { provider: "p", model: "m" }, [toCase(job("accepted", "a"), DOC, DOC)]);
    expect(score(r.cases)).toMatchObject({ noVerdict: ["a"], ready: false, goodRefused: { total: 0 } });
  });

  it("computes the exact upper bound", () => {
    expect(upper95(0, 60)).toBeCloseTo(1 - 0.05 ** (1 / 60), 6);
    expect(upper95(3, 60)).toBeCloseTo(0.1242, 3);
    expect(upper95(5, 5)).toBe(1);
  });
});
