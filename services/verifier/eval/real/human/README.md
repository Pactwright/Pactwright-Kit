# Does the verifier agree with people?

78 finished translation jobs that a person already accepted (63) or refused (15), run through the
full verifier pipeline. The question is how often the verifier would refuse work a person accepted.

**Status: not run yet.** The jobs and conditions are frozen; there are no results.

## Why `document.translation`

- The verifier reads both the source and the delivery. For `data-extraction` it only checks that
  fields are present, so it can't tell right values from wrong ones.
- Whole documents have public accept and refuse decisions under open licences. We found none for
  paid summaries.
- It can pay in part, so amounts can be compared as well.

## The jobs

Each job is a public pull request that adds a translated document. [`jobs.json`](jobs.json) records
the link, licence, who decided and when, and both files by commit and sha256. The texts are fetched
when the eval runs and are not copied into this repository.

- **Accepted:** the pull request adds one translated file, a person other than its author approved
  that exact commit, and it was merged. From FastAPI, Astro, Starlight and Kubernetes: 219 qualified,
  and a seeded order picked at most 4 per language and project. One was dropped because its source
  file no longer resolved.
- **Refused:** a person closed the pull request and gave the translation itself as a reason. Closures
  for policy, upkeep, duplicates or inactivity alone were left out, and so were requests for small
  fixes. Where a pull request added several documents, the largest is used.
- **Licences:** MIT, Apache-2.0, CC-BY-4.0 and CC0-1.0.

## The condition

The same for every job, fixed before any model run: the target language, `minPages` equal to the
number of `##` sections in the source, and `maxUntranslatedSegments: 0`, which is the rule's default.
Page markers are added at those headings; the text is unchanged. An accepted job should be paid in
full, a refused one nothing.

## Stop rule

More than 3 wrong decisions and the verifier isn't ready to decide over money. A job with no verdict
also fails the check. Upper bounds are one-sided 95% Clopper-Pearson.

## Run it

```bash
pnpm install --frozen-lockfile && pnpm build
node services/verifier/eval/real/human/run.ts --dry-run   # free: fetches and checks the jobs
VERIFIER_PROVIDER=… VERIFIER_MODEL=… VERIFIER_LLM_API_KEY=… [LLM_BASE_URL=…] \
  node services/verifier/eval/real/human/run.ts --out report.json
```

It uses throwaway keys and submits nothing on-chain. About 380,000 input tokens.

## Limits

- These were volunteer contributions, not paid jobs, and they are technical documents.
- Most refusals are because the text was machine translated. The condition has no field for that or
  for translation quality, so the verifier has no way to apply those reasons.
- The refused jobs are few and not independent: five come from one contributor and two from another.
  They are too few to give a tight bound on bad work accepted.
- With 63 accepted jobs, even zero errors only shows a false refusal rate below 4.7%.
