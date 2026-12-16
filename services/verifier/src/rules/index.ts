import { documentTranslation } from "./document-translation.ts";
import { codeReview } from "./code-review.ts";
import { sqlAnalyticsResult } from "./sql-analytics-result.ts";
import { webScrapeCompleteness } from "./web-scrape-completeness.ts";
import type { RuleSet } from "./types.ts";

export const ruleSets: Record<string, RuleSet> = {
  [documentTranslation.kind]: documentTranslation,
  [codeReview.kind]: codeReview,
  [sqlAnalyticsResult.kind]: sqlAnalyticsResult,
  [webScrapeCompleteness.kind]: webScrapeCompleteness,
};

export function getRuleSet(kind: string): RuleSet | undefined {
  return ruleSets[kind];
}
