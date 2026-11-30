# Changelog — pactwright-kit

All notable changes to this project are documented here. Versioning follows SemVer;
pre-1.0 minor versions may contain breaking changes.

## [Unreleased]
- `create-pactwright-seller`: scaffolds an Express seller with one pact-protected route (K-21). `@accensa/sdk`'s vendored wrapper now builds JavaScript, so a seller starts under plain Node.
- `pactwright envelope <reference | url | file>`: loads a verdict envelope and reports every check on its own line, with `--expect-verifier` and `--expect-pact` (K-20, kit#158).
- OpenSSF Scorecard workflow and badge; CODEOWNERS uses org teams; branch-protection and Dependabot policy documented (F-06, F-07).
- Project scaffold (structure, data models, stubs). See `ROADMAP.md`.
