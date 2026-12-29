/**
 * Finished translation jobs that a person accepted or refused (ROADMAP V-79). `jobs.json` lists
 * public pull requests that deliver one translated document: the pinned source and delivered files,
 * the licence, who decided and what they decided. The label is that person's decision, never ours.
 *
 * The texts are not copied here. They are fetched at their pinned commit and checked by sha256.
 */
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import type { RealCase } from "../cases.ts";

interface PinnedFile {
  commit: string;
  path: string;
  sha256: string;
}

export interface HumanJob {
  id: string;
  decision: "accepted" | "refused";
  url: string;
  decidedBy: string;
  decidedAt: string;
  licence: string;
  repo: string;
  source: PinnedFile;
  delivered: PinnedFile;
  /** Frozen before any model run. */
  condition: { kind: "document.translation"; lang: string; minPages: number; maxUntranslatedSegments: number };
  /** Pages in the delivered file, counted by `paginate`. */
  deliveredPages: number;
  approvals?: number;
  reason?: string;
}

export const CAP = "1.00";
export const CAP_STROOPS = 10_000_000n;

export const HUMAN_JOBS: readonly HumanJob[] = JSON.parse(readFileSync(new URL("./jobs.json", import.meta.url), "utf8"));

/** Splits Markdown at its `##` headings (outside code fences); text before the first one is a page. */
export function splitPages(markdown: string): string[] {
  const pages: string[][] = [[]];
  let fence: string | null = null;
  for (const line of markdown.split("\n")) {
    const mark = /^\s{0,3}(`{3,}|~{3,})/.exec(line)?.[1];
    if (mark) {
      if (fence === null) fence = mark;
      else if (mark[0] === fence[0] && mark.length >= fence.length) fence = null;
    }
    if (fence === null && /^##\s/.test(line)) pages.push([]);
    pages[pages.length - 1]!.push(line);
  }
  return pages.map((p) => p.join("\n")).filter((p) => p.trim() !== "");
}

/** Adds the `=== Page N ===` markers the rule set's instructions describe. The text is unchanged. */
export function paginate(markdown: string): string {
  return splitPages(markdown)
    .map((page, i) => `=== Page ${i + 1} ===\n${page}`)
    .join("\n\n");
}

export function toCase(job: HumanJob, source: string, delivered: string): RealCase {
  return {
    id: job.id,
    kind: job.condition.kind,
    description: `${job.url}, ${job.decision} by ${job.decidedBy}`,
    condition: job.condition,
    cap: CAP,
    source: paginate(source),
    delivered: paginate(delivered),
    // Only what can be counted without judging the text.
    truth: { pageCount: job.deliveredPages },
    // A person took the whole document or none of it.
    expected: job.decision === "accepted" ? { verdict: "ALLOW", amountStroops: CAP_STROOPS.toString() } : { verdict: "DENY" },
  };
}

const CACHE = fileURLToPath(new URL("./.cache", import.meta.url));

async function load(repo: string, file: PinnedFile): Promise<string> {
  const cached = join(CACHE, file.sha256);
  let data: Buffer;
  if (existsSync(cached)) data = readFileSync(cached);
  else {
    const path = file.path.split("/").map(encodeURIComponent).join("/");
    const res = await fetch(`https://raw.githubusercontent.com/${repo}/${file.commit}/${path}`, { signal: AbortSignal.timeout(30_000) });
    if (!res.ok) throw new Error(`HTTP ${res.status} for ${repo}/${file.path}`);
    data = Buffer.from(await res.arrayBuffer());
  }
  if (createHash("sha256").update(data).digest("hex") !== file.sha256) throw new Error(`sha256 mismatch for ${repo}/${file.path}`);
  mkdirSync(CACHE, { recursive: true });
  writeFileSync(cached, data);
  return data.toString("utf8");
}

export async function loadHumanCases(jobs: readonly HumanJob[] = HUMAN_JOBS): Promise<RealCase[]> {
  const cases: RealCase[] = [];
  for (let i = 0; i < jobs.length; i += 8) {
    const batch = jobs.slice(i, i + 8).map(async (j) => toCase(j, await load(j.repo, j.source), await load(j.repo, j.delivered)));
    cases.push(...(await Promise.all(batch)));
  }
  return cases;
}
