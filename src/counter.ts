export interface CounterState {
  value: number;
}

const queue = new Map<CounterState, Promise<number>>();

/**
 * Increments `state.value` by 1 after a short async hop. Used by a
 * batching endpoint that fans out concurrent increments. Every call
 * returns the NEW post-increment value.
 *
 * Concurrent calls on the same state object are serialized via a per-state
 * promise chain, ensuring no increments are lost to read-write races.
 */
export async function increment(state: CounterState): Promise<number> {
  const pending = queue.get(state);
  const run = async (): Promise<number> => {
    if (pending) await pending;
    const current = state.value;
    await new Promise((resolve) => setTimeout(resolve, 0));
    state.value = current + 1;
    return state.value;
  };
  const result = run();
  queue.set(state, result);
  result.finally(() => {
    if (queue.get(state) === result) queue.delete(state);
  });
  return result;
}
