export interface CounterState {
  value: number;
}

let last = Promise.resolve();

/**
 * Increments `state.value` by 1 after a short async hop. Used by a
 * batching endpoint that fans out concurrent increments. Every call
 * returns the NEW post-increment value.
 *
 * NOTE: the await between the read and the write is a race — when N
 * calls land concurrently, they all read the same baseline, then each
 * writes baseline+1, and the final value loses N-1 increments.
 */
export async function increment(state: CounterState): Promise<number> {
  let resolveNext: (value: unknown) => void;
  const afterLast = last.then(() => new Promise<number>((resolve) => { resolveNext = resolve; }));
  last = afterLast;

  const current = state.value;
  await new Promise((resolve) => setTimeout(resolve, 0));
  state.value = current + 1;
  resolveNext(state.value);
  return state.value;
}
