import { documentTranslation } from "./document-translation.ts";
import { codeReview } from "./code-review.ts";
import { apiSlaResponse } from "./api-sla-response.ts";
import { summarizationQuality } from "./summarization-quality.ts";
import type { RuleSet } from "./types.ts";

export const ruleSets: Record<string, RuleSet> = {
  [documentTranslation.kind]: documentTranslation,
  [codeReview.kind]: codeReview,
  [apiSlaResponse.kind]: apiSlaResponse,
  [summarizationQuality.kind]: summarizationQuality,
};

export function getRuleSet(kind: string): RuleSet | undefined {
  return ruleSets[kind];
}
