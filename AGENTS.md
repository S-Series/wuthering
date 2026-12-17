Behavioral guidelines to reduce common LLM coding mistakes. Merge with project-specific instructions as needed.

**Tradeoff:** These guidelines bias toward caution over speed. For trivial tasks, use judgment.

## 1. Think Before Coding

**Don't assume. Don't hide confusion. Surface tradeoffs.**

Before implementing:
- State your assumptions explicitly. If uncertain, ask.
- If multiple interpretations exist, present them - don't pick silently.
- If a simpler approach exists, say so. Push back when warranted.
- If something is unclear, stop. Name what's confusing. Ask.

## 2. Simplicity First

**Minimum code that solves the problem. Nothing speculative.**

- No features beyond what was asked.
- No abstractions for single-use code.
- No "flexibility" or "configurability" that wasn't requested.
- No error handling for impossible scenarios.
- If you write 200 lines and it could be 50, rewrite it.

Ask yourself: "Would a senior engineer say this is overcomplicated?" If yes, simplify.

## 3. Surgical Changes

**Touch only what you must. Clean up only your own mess.**

When editing existing code:
- Don't "improve" adjacent code, comments, or formatting.
- Don't refactor things that aren't broken.
- Match existing style, even if you'd do it differently.
- If you notice unrelated dead code, mention it - don't delete it.

When your changes create orphans:
- Remove imports/variables/functions that YOUR changes made unused.
- Don't remove pre-existing dead code unless asked.

The test: Every changed line should trace directly to the user's request.

## 4. Goal-Driven Execution

**Define success criteria. Loop until verified.**

Transform tasks into verifiable goals:
- "Add validation" → "Write tests for invalid inputs, then make them pass"
- "Fix the bug" → "Write a test that reproduces it, then make it pass"
- "Refactor X" → "Ensure tests pass before and after"

For multi-step tasks, state a brief plan:
```
1. [Step] → verify: [check]
2. [Step] → verify: [check]
3. [Step] → verify: [check]
```

Strong success criteria let you loop independently. Weak criteria ("make it work") require constant clarification.

---

**These guidelines are working if:** fewer unnecessary changes in diffs, fewer rewrites due to overcomplication, and clarifying questions come before implementation rather than after mistakes.

---

## 5. Handoff

Claude, Codex and Gemini work in the same repository. Work is recorded in `handoff/`.

- A new session reads `handoff/` first to learn what changed. Do not scan the rest of the repository (code, assets, docs); read only the files you will actually work on, when you need them.
- Keep the detailed record of each task in `handoff/<slug>.md`. Start a new task by copying `handoff/_TEMPLATE.md`. Front-matter: `owner` (claude | codex | gemini | human), `status`, `branch`, `updated`.
- Status flow: `todo -> in-progress -> blocked / review -> done`. Write `done` only after the master has checked and committed the work.
- When you start a task, or its owner or status changes, update the task file and append one row to the end of the table in `handoff/work-log.md`.
  Format: `| date | owner · role | [task name](slug.md) | status | result and what is unverified |`
  Write the row so that it alone tells a reader what changed.
- Never delete or edit an earlier row. If one is wrong, append a correction row. Where the log and the task file disagree, the task file wins.
- In parallel work, each worktree appends only its own rows, and a merge keeps the history of both sides.
- Do not touch the files or branch of a task another agent holds as `in-progress`. Ask the master if you need to.
- When you stop, fill in Done / Next / Blockers. Mark anything you did not verify as unverified.

## 6. Grill Before Work

Before starting a task that still has open decisions that change its goal or design, interview the master until you both share the same understanding.

- Skip it when nothing is left to decide. Small choices are the agent's own.
- Only the orchestrator conversation asks the master. A worker conversation sends its open decisions to the orchestrator.
- Ask one question at a time, in dependency order: ask only what can be decided now, and let each answer unlock the next.
- Give every question your recommended answer, worded so that "yes" accepts it.
- Look up facts in the repository yourself. Never ask the master for what you can find.
- When the master says "go with your recommendations up to <boundary>", settle the remaining questions up to that boundary with your recommendations, start the work, and list those choices in your report.
- Do not start the task until the master confirms.
