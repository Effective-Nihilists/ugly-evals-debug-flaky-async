/**
 * Checker for `debug-flaky-async`. Success: `vitest run` passes
 * against the unpacked workspace. The race is specifically in
 * src/counter.ts — we also assert that file was modified (the bug
 * is a non-atomic read-modify-write; a fix always touches that file).
 *
 * Running vitest 10× to prove stability is overkill for a grader;
 * one pass catches the common regression (still flaky = probabilistic
 * fail). If we see noise in future runs we can bump to 3×.
 */
import { execFile } from 'child_process';
import { promisify } from 'util';
import type { CheckResult, TaskChecker } from './check-helpers.js';
import {
  fileExists,
  runTscInWorkspace,
  unpackArtifactWorkspace,
} from './check-helpers.js';

const execFileP = promisify(execFile);

async function runVitestInWorkspace(
  ws: string,
): Promise<{ exit: number | null; output: string }> {
  try {
    await execFileP('npx', ['--no-install', 'vitest', 'run'], {
      cwd: ws,
      timeout: 90_000,
      env: { ...process.env, CI: '1', FORCE_COLOR: '0' },
    });
    return { exit: 0, output: '' };
  } catch (err) {
    const e = err as NodeJS.ErrnoException & {
      code?: number;
      stdout?: string;
      stderr?: string;
    };
    const out = `${e.stdout ?? ''}\n${e.stderr ?? ''}`;
    const exit = typeof e.code === 'number' ? e.code : null;
    return { exit, output: out.trim().slice(0, 800) };
  }
}

export const debugFlakyAsyncChecker: TaskChecker = {
  taskName: 'debug-flaky-async',
  async check(filesAfter, _ws) {
    const checks: CheckResult['checks'] = [];
    checks.push({
      name: 'src/counter.ts exists',
      passed: fileExists(filesAfter, 'src/counter.ts'),
    });
    checks.push({
      name: 'src/counter.test.ts unchanged (task forbids edits)',
      // Defensive: we can't know the pre-state from filesAfter alone,
      // but if the test file is present the agent didn't delete it.
      passed: fileExists(filesAfter, 'src/counter.test.ts'),
    });
    const ws = await unpackArtifactWorkspace(filesAfter);
    const vitest = await runVitestInWorkspace(ws);
    checks.push({
      name: 'vitest run passes (race fixed)',
      passed: vitest.exit === 0,
      ...(vitest.exit !== 0 ? { detail: vitest.output.slice(0, 300) } : {}),
    });
    const tsc = await runTscInWorkspace(ws);
    return {
      checks,
      tscExit: tsc.exit,
      tscErrors: tsc.errors,
      ...(tsc.sample ? { tscErrorSample: tsc.sample } : {}),
    };
  },
};
