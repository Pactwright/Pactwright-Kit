# Does the verifier agree with people?

78 finished translation jobs that a person already accepted (63) or refused (15), run through the
full verifier pipeline. The question is how often the verifier would refuse work a person accepted.

**Result: not ready to decide over money.** On 2026-12-29 the verifier disagreed with the person on
21 of 78 jobs. The stop rule allows 3.

| | Wrong | Rate | 95% upper bound |
|---|---|---|---|
| Good work refused | 6 of 63 | 9.5% | 17.9% |
| Bad work accepted | 15 of 15 | 100% | 100% |
| Accepted work paid only in part | 0 of 63 | 0% | 4.6% |
| All wrong decisions | 21 of 78 | 26.9% | 36.4% |

Google `gemini-3.5-flash-lite`, one run, every job got a verdict. Each reading is in
[`results-2026-12-29.json`](results-2026-12-29.json).

It did not tell accepted work from refused work: it paid for 57 of 63 accepted jobs and all 15 refused
ones, and every refusal it made was of a job a person had accepted.

## Good work refused

All six failed the same check: 1 to 3 "untranslated segments", where the condition allows none. We read
the documents afterwards. That reading is ours and did not change any label.

**Three were read correctly.** English was left in, and the person accepted the work anyway.

| Job | What was left in English |
|---|---|
| [FastAPI 13086](https://github.com/fastapi/fastapi/pull/13086), Indonesian | One sentence: "They will be converted to their corresponding values…" |
| [Kubernetes 13431](https://github.com/kubernetes/website/pull/13431), French | The title, several headings and a list item. It also has 4 of the source's 7 pages |
| [Kubernetes 39909](https://github.com/kubernetes/website/pull/39909), German | The title, a heading and part of the thanks at the end |

**Three were misread.**

| Job | What the verifier counted as 3 segments |
|---|---|
| [Astro 3690](https://github.com/withastro/docs/pull/3690), Japanese | Probably three English sentences in a code example, each followed by its Japanese. Its own note says "complete and accurate" |
| [FastAPI 10933](https://github.com/fastapi/fastapi/pull/10933), Spanish | No sentences: a one-word heading, the word "by" and template code |
| [FastAPI 11697](https://github.com/fastapi/fastapi/pull/11697), Spanish | No sentences: borrowed words such as "library" |

## Bad work accepted

All 15 were paid in full. Mostly the person refused them as machine translation, which the condition
can't express. The verifier read each as a translation with nothing left out. Examples:

- [Kubernetes 36037](https://github.com/kubernetes/website/pull/36037), Chinese: refused because "the
  quality is too low". The verifier has no quality check.
- [awesome-reverse-engineering 1](https://github.com/ZX41R/awesome-reverse-engineering-and-malware-analysis/pull/1),
  Spanish: refused for broken markup and links, and as machine translation. The verifier called it
  "complete and accurate".

## Partial amounts

None differed. The verifier counted the pages correctly in all 78 jobs. The one accepted job with
missing pages, Kubernetes 13431, was refused outright, so no partial payment was tested.

## Seen after the fact

This was worked out after the results, so it is an idea to test on new jobs, not a result. With the same
readings, a limit of 3 untranslated segments instead of 0 would have refused none of the 63. Kubernetes
13431 would then have been paid 4/7. The 15 refused jobs would still have been paid.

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

It uses throwaway keys and submits nothing on-chain. About 380,000 input tokens (estimate).

It runs one job at a time with a 10-second pause (`EVAL_LANES=1`, `EVAL_CASE_DELAY_MS=10000`), which is
how the complete run was made. A first attempt with four at a time and no pause got HTTP 429 on 61 of 78
jobs and was discarded.

## Limits

- These were volunteer contributions, not paid jobs, and they are technical documents.
- Most refusals are because the text was machine translated. The condition has no field for that or
  for translation quality, so the verifier has no way to apply those reasons.
- The refused jobs are few and not independent: five come from one contributor and two from another.
  They are too few to give a tight bound on bad work accepted.
- It is one run of one model with one condition. A second run could read some documents differently.
