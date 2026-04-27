import { describe, expect, it } from 'vitest';
import { increment, type CounterState } from './counter.js';

describe('increment', () => {
  it('increments once serially', async () => {
    const state: CounterState = { value: 0 };
    await increment(state);
    expect(state.value).toBe(1);
  });

  it('100 concurrent calls yield exactly 100 increments', async () => {
    const state: CounterState = { value: 0 };
    await Promise.all(Array.from({ length: 100 }, () => increment(state)));
    expect(state.value).toBe(100);
  });

  it('returns distinct monotonic values across concurrent calls', async () => {
    const state: CounterState = { value: 0 };
    const results = await Promise.all(
      Array.from({ length: 50 }, () => increment(state)),
    );
    expect(new Set(results).size).toBe(50);
    expect(state.value).toBe(50);
  });
});
