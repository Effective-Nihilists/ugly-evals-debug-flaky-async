export interface CounterState {
  value: number;
}

/**
 * Increments `state.value` by 1 after a short async hop. Used by a
 * batching endpoint that fans out concurrent increments. Every call
 * returns the NEW post-increment value.
 *
 * NOTE: the await between the read and the write is a race — when N
 * calls land concurrently, they all read the same baseline, then each
 * writes baseline+1, and the final value loses N-1 increments.
 */
const queues = new WeakMap<CounterState, Promise<unknown>>();

export async function increment(state: CounterState): Promise<number> {
  const prev = queues.get(state) ?? Promise.resolve();
  const next = prev.then(async () => {
    const current = state.value;
    await new Promise((resolve) => setTimeout(resolve, 0));
    state.value = current + 1;
    return state.value;
  });
  queues.set(state, next.catch(() => {}));
  return next;
}
