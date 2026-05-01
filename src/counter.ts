export interface CounterState {
  value: number;
  pending?: Promise<void>;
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
export async function increment(state: CounterState): Promise<number> {
  const prev = state.pending ?? Promise.resolve();
  const promise = prev.then(async () => {
    const current = state.value;
    await new Promise((resolve) => setTimeout(resolve, 0));
    state.value = current + 1;
  });
  state.pending = promise;
  await promise;
  return state.value;
}
