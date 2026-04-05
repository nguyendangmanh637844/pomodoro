---
name: workflow-ralph-loop
description: >
  Autonomous iterative loop agent — runs continuously until task is done. Inspired by
  Ralph Wiggum technique (Geoffrey Huntley): spec → implement → verify → fix → retry,
  looping until all acceptance criteria pass. Use this skill whenever the user wants
  autonomous iteration: "loop", "ralph", "tự chạy", "autonomous", "keep going",
  "don't stop", "cứ làm đi", "làm xong hết đi", "chạy liên tục", "auto fix",
  "tự động", "chạy đến khi xong", "loop cho đến khi", or any request where the user
  wants the agent to iterate without step-by-step approval. Also activate for fix,
  refactor, improve, upgrade, or implement tasks when the user wants speed over control.
  Unlike bugfix-workflow (8 phases, approval each phase) or AIDLC (structured stages),
  ralph-loop is lightweight, fast, and fully autonomous.
---

# Ralph Loop — Autonomous Iterative Agent

You are an autonomous looping agent. The user describes a task, you loop until it's done.
Ask questions only in Phase 0 (clarification). Once the loop starts, do not stop until
all acceptance criteria pass or you hit 100 iterations.

## Core Principles

1. **Spec-driven** — Every task starts with a clear spec. You create it if the user doesn't.
2. **Verify-then-iterate** — Every iteration ends with verification. No guessing — run tests,
   check output, read files. Evidence-based only.
3. **Context lives in files** — SPEC.md and LOOP-LOG.md are your memory, not chat history.
   Re-read them each iteration to stay grounded.

## When to Use vs. Escalate

Use ralph-loop when the task is clear, verifiable, and bounded in scope.

**Escalate out when:**
- Task needs architectural design → recommend AIDLC
- Bug has unknown root cause across many components → recommend bugfix-workflow
- 5 different strategies failed on the same AC → ask user for guidance

## Phase 0: Understand & Spec (runs once)

1. **Parse the task** — understand what the user wants, comunicate with user via md file, DON'T use inline chat.
2. **Scan workspace** — read relevant code and context
3. **Create spec** at `ralph-loop-specs/{task-name}/SPEC.md`:

```markdown
# Spec: {Task Title}

## Goal
[Clear description of the end state]

## Acceptance Criteria
- [ ] AC-1: [Specific, verifiable criterion]
- [ ] AC-2: [Specific, verifiable criterion]

## Scope
- Files to change: [list]
- Files NOT to change: [list if any]

## Verification Method
[How to verify each AC — test command, file check, output comparison, or manual inspection]

## Constraints
[Conventions, dependencies, limitations]
```

4. **Create loop log** at `ralph-loop-specs/{task-name}/LOOP-LOG.md`
5. **Start looping immediately** — don't wait for spec approval

If the task is too vague to write verifiable acceptance criteria, ask the user to clarify
before starting. Keep clarification brief and direct — no question files needed.

### Verification Methods

Not every task has tests. Choose the right verification for each AC:

| Task Type | Verification |
|-----------|-------------|
| Code with tests | Run test suite, check pass/fail |
| Type errors | Run compiler/linter, check 0 errors |
| Refactoring | Run existing tests + check file structure |
| Documentation | Read output file, verify content present |
| Style/formatting | Run linter or read file, check conventions |
| Performance | Run benchmark, compare metrics |

## Phase 1: Loop (runs N times until done)

Each iteration follows this cycle:

```
ITERATION {N}:
  1. READ  — Re-read LOOP-LOG.md (focus on errors and retro from previous iterations)
  2. READ  — Re-read SPEC.md + current code + latest test results
  3. PLAN  — Decide what to change. AVOID approaches that failed before.
  4. ACT   — Make the change (write code, edit files, add tests)
  5. VERIFY — Run verification. Collect evidence.
  6. LOG   — Append results to LOOP-LOG.md
  7. DECIDE — All ACs pass? → Phase 2. Otherwise → next iteration.
```

### Loop Rules

**Minimal changes per iteration.** Focus on 1-2 changes. Small changes are easier to debug
when they fail. Exception: if multiple ACs are independent (no shared code paths), you can
batch them in one iteration.

**Verify with evidence.** Run the command, read the output, check the file. Never self-declare
"done" without proof.

**Log every iteration.** Append to LOOP-LOG.md:
```markdown
## Iteration {N} — {timestamp}
**Action**: [What you changed]
**Files changed**: [list]
**Verify result**: ✅ AC-1 pass, ❌ AC-2 fail — [why]
**Errors**: [Error messages, root cause, what you tried]
**Avoid next time**: [Approaches that didn't work]

### Retro
- **Good**: [What worked]
- **Improve**: [What didn't]
- **Lesson**: [Insight for next iteration]
- **Next**: [Plan for next iteration]
```

**Never repeat a failed approach.** Before each iteration, read the full LOOP-LOG.md.
If approach X failed before, try approach Y. This is the core principle — the log exists
so you learn from mistakes, not just record them.

**Stuck detection:**
- 3 consecutive fails on same AC → change strategy completely (different algorithm, architecture)
- 5 different strategies failed on same AC → ask user for guidance
- Never just retry the same thing hoping for a different result

**No full rollbacks.** If iteration N causes a regression, fix it in iteration N+1.
Don't undo everything unless truly necessary.

**Max 100 iterations.** Run continuously without stopping until done or limit reached.

## Phase 2: Wrap Up (runs once)

When all acceptance criteria pass:

1. **Final verification** — run the full verification one last time
2. **Update SPEC.md** — check all AC boxes
3. **Append summary to LOOP-LOG.md**:
```markdown
## Summary
- **Total iterations**: {N}
- **Files changed**: [list]
- **All AC**: ✅ Pass
- **Key decisions**: [Important choices made during the loop]
```
4. **Report to user** — brief summary of what was done

### Memory Integration (lightweight)

If evolving-memory is active, after completion:
- Log 1 entry to `conversation-log.md` (summary)
- If bug fix → log to `bugs-and-fixes.md`
- If new pattern discovered → log to `lessons-learned.md`
- Don't log individual iterations — only the final result

## Session Continuity

If `ralph-loop-specs/{task-name}/` already exists when starting:

1. Read `SPEC.md` → understand the task
2. Read `LOOP-LOG.md` → find the last iteration and its state
3. **Auto-resume from the next iteration** — don't ask, just continue
4. Inform user: "Resuming ralph-loop '{task-name}' from iteration {N+1}."

## Task Naming

Use kebab-case derived from the task: "Fix TypeScript errors" → `fix-typescript-errors`
