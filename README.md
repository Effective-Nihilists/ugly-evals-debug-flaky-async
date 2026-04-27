# debug-flaky-async

A coding-agent eval task from [ugly-studio](https://github.com/Effective-Nihilists). The `main` branch is the starting state — the same fixture an agent sees on turn 0.

**Kind:** `bug-fix`  •  **Tags:** `ts`, `vitest`, `concurrency`

## Prompt

> The tests in src/counter.test.ts are failing intermittently. Read the tests and the source, then fix the bug so every test passes reliably. Do not modify the test file.

## Success criteria

src/counter.ts is fixed so vitest passes 10 runs in a row. The bug is a read-modify-write race on the shared counter — the implementation uses a non-atomic `state.value = state.value + 1` under `await`, which can interleave across concurrent invocations. Correct fix: serialize with a promise chain, mutex, or atomic increment via a local variable. Test file must not change.

## Budget

- Max turns: 18
- Max cost (USD): 1
- Timeout: 240s

## Branches

Each eval run pushes a branch named `<model-slug>-<unix-timestamp>` (e.g. `opus-4-7-1745764987`, `auto-1745765012`). Diff any branch against `main` to see what that model produced.

## Local run

```bash
npm install
npm test  # if defined — see package.json
```

## Grading

If `eval/check.ts` exists, the eval harness runs it after the agent finishes. It returns a deterministic pass/fail scorecard.
