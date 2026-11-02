# Comment Polish Plan (scope B)

**Goal:** Polish comments across `src/`, `test/`, `scripts/`, and root `.ts`/`.js` files so every comment conforms to the house style in `05-impl-style.md` `## Comments` (why-not-what, JSDoc `why:` intent, no redundant/noisy comments, TODO format with owner, public-API docstrings, no process artifacts or commented-out code).

**Style policy:** `STYLE_POLICY.md` records `policy: upgrade-house-style`. Touched lines are upgraded to house style; untouched code is left as-is. No per-file override.

**Scope B file inventory (~67 files):**
- `src/` (36 `.ts`): `index.ts`, `ai/` (4), `export/` (2), `exporters/` (2), `repl/` (3), `scraper/` (8), `search/` (4), `utils/` + `utils/logging/` (8)
- `test/` (27 `.ts`): `unit/` (12), `integration/` (6), `e2e/` (1), `helpers/` (3), `setup.ts`, `ollama-available.ts`
- `scripts/` (2): `benchmark.ts`, `update-toc.js`
- root (2): `vitest.config.ts`, `commitlint.config.js`

**Conventions to apply (from `05-impl-style.md` `## Comments`):**
- Comments explain *why*, never restate *what* the next line does (delete `// increment counter` style).
- JSDoc blocks carry a `why:` intent line answering "what would the next reader re-derive without this comment?"
- Public-API docstrings required for functions/classes/modules crossing a package/service boundary; private/internal code relies on naming.
- `TODO(<owner>): <what> -- <why deferred>` format; TODO without owner disallowed unless user-approved in plan.
- Delete: redundant, misleading, noisy/formatting-abuse, process-artifact, dead/commented-out, structural-violation comments.
- `simplify:` marker allowed for deliberate corners with a known ceiling.

**Verification (evidence chain required; no assumed passes):**
1. `pnpm type-check` (`tsc --noEmit`) — must exit 0, real output recorded.
2. `pnpm test:unit` and `pnpm test:integration` (`vitest run`) — must exit 0, real output recorded.
3. Per-edit lint gate: `npx oxlint --fix` + `npx oxfmt` on each touched file, then re-run until no auto-fixable issues; exact command + real result recorded per step.
4. Markdown files: repo `.markdownlint.json` config if any `.md` is touched (none planned in scope B).

**Ordered task list:**
1. Audit every file in scope B; classify each as: (a) comment-conformant (skip), (b) needs rewording to why-not-what, (c) missing public-API JSDoc (add), (d) contains deletable redundant/noisy/process-artifact/commented-out code (remove), (e) needs a TODO with owner (add with owner).
2. Execute edits file-by-file (one logical edit step per file), applying house style only to touched lines; never reformat untouched code.
3. After each file edit: run `npx oxlint --fix` + `npx oxfmt` on that file, record exact command + real output, fix reported issues, re-run until clean.
4. After all edits: run `pnpm type-check`, `pnpm test:unit`, `pnpm test:integration`; record real output.
5. Inspect final diff; confirm no unrelated changes bundled (one problem only).
6. Hand off to implementation-capable agent (baba-dev) with this plan + rewrite contract; no source edits performed by this planning session.

**Open questions (none blocking):** none.

**Rollout/rollback:** no runtime behavior change; rollback = revert the commit. Commit/push gate (T-15) applies when the implementation agent writes files; plan-actual gate (T-16) runs each task's verify command.
